"""
Centralized Incident Manager — CRUD router.

Endpoints
---------
POST   /api/incidents             Create a new incident
GET    /api/incidents             List incidents (with filters)
GET    /api/incidents/{id}        Get a single incident
PATCH  /api/incidents/{id}/status  Update incident status (lifecycle)
GET    /api/incidents/summary     Aggregated totals
"""

from __future__ import annotations

import logging
import sys
import uuid
from datetime import datetime, timezone
from pathlib import Path

from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import JSONResponse

# ---------------------------------------------------------------------------
# Ensure the monorepo root is on sys.path so that ``packages.shared`` is
# importable regardless of how the service is launched.
# ---------------------------------------------------------------------------
_REPO_ROOT = Path(__file__).resolve().parents[4]
if str(_REPO_ROOT) not in sys.path:
    sys.path.insert(0, str(_REPO_ROOT))

from packages.shared.models import (
    INCIDENT_CATEGORY_LABELS,
    Incident,
    IncidentCreate,
    IncidentError,
    IncidentStatusUpdate,
    SummaryResponse,
    VALID_INCIDENT_CATEGORIES,
    VALID_INCIDENT_STATUSES,
    VALID_ORIGINS,
    VALID_BRANCHES,
)
from packages.shared.validator import (
    validate_incident_create,
    validate_status_transition,
)

logger = logging.getLogger(__name__)

# ---------------------------------------------------------------------------
# Router
# ---------------------------------------------------------------------------

router = APIRouter(prefix="/api/incidents", tags=["incidents-manager"])





# ── In-memory store (shared across requests) ────────────────

_store: dict[str, Incident] = {}


# ── Helpers ──────────────────────────────────────────────────

def _now() -> str:
    return datetime.now(timezone.utc).isoformat(timespec="seconds")


def _serialize(incident: Incident) -> dict:
    """Convert an Incident model to a serialisable dict."""
    return incident.model_dump()


def _error_response(field: str, message: str) -> JSONResponse:
    return JSONResponse(
        status_code=400,
        content={"field": field, "message": message},
    )


# ── Endpoints ────────────────────────────────────────────────


@router.post(
    "",
    response_model=Incident,
    status_code=201,
    responses={400: {"model": IncidentError}},
    summary="Create a new incident",
)
async def create_incident(payload: IncidentCreate) -> Incident:
    """Create a new incident report.

    Validates all required fields and returns the created incident.
    """
    validation_errors = validate_incident_create(payload)
    if validation_errors:
        return _error_response("payload", "; ".join(validation_errors))

    now = _now()
    incident_id = str(uuid.uuid4())

    incident = Incident(
        id=incident_id,
        title=payload.title.strip(),
        description=payload.description.strip(),
        category=payload.category,
        status="open",
        origin=payload.origin,
        branch=payload.branch,
        created_at=now,
        updated_at=now,
    )

    _store[incident_id] = incident
    return incident


@router.get(
    "",
    response_model=list[Incident],
    summary="List incidents (with optional filters)",
)
async def list_incidents(
    status: str | None = None,
    origin: str | None = None,
    branch: str | None = None,
    category: str | None = None,
) -> list[Incident]:
    """Return all incidents, optionally filtered by status, origin, branch, or category."""
    results = list(_store.values())

    if status:
        results = [i for i in results if i.status == status]
    if origin:
        results = [i for i in results if i.origin == origin]
    if branch:
        results = [i for i in results if i.branch == branch]
    if category:
        results = [i for i in results if i.category == category]

    return results


@router.get(
    "/summary",
    response_model=SummaryResponse,
    summary="Get aggregated incident summary",
)
async def get_summary() -> SummaryResponse:
    """Return totals grouped by status, category, origin, and branch.

    Returns zeros for empty groups when there are no incidents.
    """
    incidents = list(_store.values())

    by_status: dict[str, int] = {s: 0 for s in VALID_INCIDENT_STATUSES}
    by_category: dict[str, int] = {c: 0 for c in sorted(VALID_INCIDENT_CATEGORIES)}
    by_origin: dict[str, int] = {o: 0 for o in sorted(VALID_ORIGINS)}
    by_branch: dict[str, int] = {b: 0 for b in sorted(VALID_BRANCHES)}

    for inc in incidents:
        if inc.status in by_status:
            by_status[inc.status] += 1
        if inc.category in by_category:
            by_category[inc.category] += 1
        if inc.origin in by_origin:
            by_origin[inc.origin] += 1
        if inc.branch in by_branch:
            by_branch[inc.branch] += 1

    return SummaryResponse(
        by_status=by_status,
        by_category=by_category,
        by_origin=by_origin,
        by_branch=by_branch,
    )


@router.get(
    "/{incident_id}",
    response_model=Incident,
    responses={404: {"description": "Incident not found"}},
    summary="Get a single incident by ID",
)
async def get_incident(incident_id: str) -> Incident:
    """Return a single incident by its UUID."""
    incident = _store.get(incident_id)
    if incident is None:
        raise HTTPException(status_code=404, detail="Incident not found")
    return incident


@router.patch(
    "/{incident_id}/status",
    response_model=Incident,
    responses={
        400: {"model": IncidentError},
        404: {"description": "Incident not found"},
    },
    summary="Update incident status (lifecycle only)",
)
async def update_incident_status(incident_id: str, payload: IncidentStatusUpdate) -> Incident:
    """Update the status of an incident following the lifecycle.

    Lifecycle:
        open → in_progress | discarded
        in_progress → resolved | discarded
        resolved → (final)
        discarded → (final)
    """
    incident = _store.get(incident_id)
    if incident is None:
        raise HTTPException(status_code=404, detail="Incident not found")

    error = validate_status_transition(incident.status, payload.status)
    if error:
        return _error_response("status", error)

    incident.status = payload.status
    incident.updated_at = _now()
    _store[incident_id] = incident
    return incident