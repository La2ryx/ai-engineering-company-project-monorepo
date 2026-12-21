"""Per-record validation against HealthCore BRIEFING rules.

Two validators:
1. ``validate_record`` — for the Incident Analyzer (CSV → metrics)
2. ``validate_incident`` — for the Centralized Incident Manager (CRUD)

Every function returns a list of string error messages.
An empty list means the record is valid.
"""

from __future__ import annotations

import re

from packages.shared.models import (
    DESCRIPTION_MIN_LENGTH,
    SCORE_MAX,
    SCORE_MIN,
    VALID_CATEGORIES,
    VALID_CLINICS,
    VALID_STATUSES,
    _DATE_RE,
    IncidentRecord,
    InvalidReason,
    # Centralized Incident Manager models
    VALID_INCIDENT_CATEGORIES,
    VALID_INCIDENT_STATUSES,
    VALID_ORIGINS,
    VALID_BRANCHES,
    IncidentCreate,
    IncidentStatusUpdate,
)

_PATIENT_ID_RE = re.compile(r"^PAT-\d{6}$")

# ── Valid lifecycle transitions ─────────────────────────────

INCIDENT_LIFECYCLE: dict[str, frozenset[str]] = {
    "open": frozenset({"in_progress", "discarded"}),
    "in_progress": frozenset({"resolved", "discarded"}),
    "resolved": frozenset(),   # final
    "discarded": frozenset(),  # final
}


def validate_incident_create(payload: IncidentCreate) -> list[str]:
    """Validate a new incident creation payload.

    Returns a list of error messages (empty = valid).
    """
    errors: list[str] = []

    if not payload.title.strip():
        errors.append("Title is required.")

    if not payload.description.strip():
        errors.append("Description is required.")

    if payload.category not in VALID_INCIDENT_CATEGORIES:
        valid = ", ".join(sorted(VALID_INCIDENT_CATEGORIES))
        errors.append(f"Invalid category. Must be one of: {valid}")

    if payload.origin not in VALID_ORIGINS:
        valid = ", ".join(sorted(VALID_ORIGINS))
        errors.append(f"Invalid origin. Must be one of: {valid}")

    if payload.branch not in VALID_BRANCHES:
        valid = ", ".join(sorted(VALID_BRANCHES))
        errors.append(f"Invalid branch. Must be one of: {valid}")

    return errors


def validate_status_transition(current_status: str, new_status: str) -> str | None:
    """Validate a status transition.

    Returns an error message string if invalid, or None if allowed.
    """
    normalized_current = current_status.lower().strip()
    normalized_new = new_status.lower().strip()

    allowed = INCIDENT_LIFECYCLE.get(normalized_current)
    if allowed is None:
        return f"Unknown current status: {current_status}."

    if normalized_new not in allowed:
        if normalized_current == normalized_new:
            return f"Incident is already {current_status}."
        return f"Cannot move from {current_status} to {new_status}."

    return None


def validate_record(record: IncidentRecord) -> list[InvalidReason]:
    """Validate a single incident record against all BRIEFING rules.

    Returns a list of ``InvalidReason`` values (empty = valid).
    """
    errors: list[InvalidReason] = []

    # 1. Missing or invalid clinic_id
    if not record.clinic_id or record.clinic_id not in VALID_CLINICS:
        errors.append(InvalidReason.INVALID_CLINIC)

    # 2. Country/clinic mismatch
    if record.clinic_id and record.clinic_id in VALID_CLINICS:
        expected_country = VALID_CLINICS[record.clinic_id]
        if record.country != expected_country:
            errors.append(InvalidReason.COUNTRY_MISMATCH)

    # 3. Missing or invalid category
    if not record.category or record.category not in VALID_CATEGORIES:
        errors.append(InvalidReason.INVALID_CATEGORY)

    # 4. Invalid date
    if not record.date or not _DATE_RE.match(record.date):
        errors.append(InvalidReason.INVALID_DATE)

    # 5. Empty description
    desc = record.description or ""
    if len(desc.strip()) < DESCRIPTION_MIN_LENGTH:
        errors.append(InvalidReason.EMPTY_DESCRIPTION)

    # 6. Missing patient_id
    if not record.patient_id or not _PATIENT_ID_RE.match(record.patient_id):
        errors.append(InvalidReason.MISSING_PATIENT_ID)

    # 7. Closed case without satisfaction score
    status_upper = record.status.upper() if record.status else ""
    if status_upper == "CLOSED":
        score_raw = (record.satisfaction_score or "").strip()
        if not score_raw:
            errors.append(InvalidReason.CLOSED_NO_SCORE)
        else:
            try:
                score = int(score_raw)
                if score < SCORE_MIN or score > SCORE_MAX:
                    errors.append(InvalidReason.SCORE_OUT_OF_RANGE)
            except (ValueError, TypeError):
                errors.append(InvalidReason.SCORE_OUT_OF_RANGE)

    # Also check score out of range regardless of status (if value present)
    score_raw = (record.satisfaction_score or "").strip()
    if score_raw and InvalidReason.CLOSED_NO_SCORE not in errors:
        try:
            score = int(score_raw)
            if score < SCORE_MIN or score > SCORE_MAX:
                if InvalidReason.SCORE_OUT_OF_RANGE not in errors:
                    errors.append(InvalidReason.SCORE_OUT_OF_RANGE)
        except (ValueError, TypeError):
            if InvalidReason.SCORE_OUT_OF_RANGE not in errors:
                errors.append(InvalidReason.SCORE_OUT_OF_RANGE)

    return errors
