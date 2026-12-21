"""Pydantic models for incident records, analysis results, and incident management."""

from __future__ import annotations

import enum
import re

from pydantic import BaseModel, Field


# ═══════════════════════════════════════════════════════════════
# Centralized Incident Manager — Constants
# ═══════════════════════════════════════════════════════════════

# Incident categories derived from HealthCore BRIEFING (operational domains)
VALID_INCIDENT_CATEGORIES = frozenset({
    "APPOINTMENT",
    "BILLING",
    "CLINICAL_CARE",
    "ACCESSIBILITY",
    "ADMINISTRATIVE",
    "IT_SYSTEMS",
    "COMPLIANCE",
    "WORKFORCE",
})

INCIDENT_CATEGORY_LABELS: dict[str, str] = {
    "APPOINTMENT": "Appointment",
    "BILLING": "Billing",
    "CLINICAL_CARE": "Clinical Care",
    "ACCESSIBILITY": "Accessibility",
    "ADMINISTRATIVE": "Administrative",
    "IT_SYSTEMS": "IT Systems",
    "COMPLIANCE": "Compliance",
    "WORKFORCE": "Workforce",
}

VALID_INCIDENT_STATUSES = frozenset({"open", "in_progress", "resolved", "discarded"})

INCIDENT_STATUS_LABELS: dict[str, str] = {
    "open": "Open",
    "in_progress": "In Progress",
    "resolved": "Resolved",
    "discarded": "Discarded",
}

VALID_ORIGINS = frozenset({"customer", "branch", "internal"})

ORIGIN_LABELS: dict[str, str] = {
    "customer": "Customer",
    "branch": "Branch",
    "internal": "Internal",
}

# Branches derived from HealthCore clinic locations + central
VALID_BRANCHES = frozenset({
    "us-tx-austin-central",
    "us-tx-austin-north",
    "us-tx-houston",
    "us-fl-miami",
    "us-fl-orlando",
    "us-fl-tampa",
    "us-ga-atlanta-midtown",
    "us-ga-atlanta-buckhead",
    "us-ga-savannah",
    "uk-lon-canary-wharf",
    "uk-lon-kensington",
    "uk-man-manchester",
    "central",
})

BRANCH_LABELS: dict[str, str] = {
    "us-tx-austin-central": "Austin Central (TX)",
    "us-tx-austin-north": "Austin North (TX)",
    "us-tx-houston": "Houston (TX)",
    "us-fl-miami": "Miami (FL)",
    "us-fl-orlando": "Orlando (FL)",
    "us-fl-tampa": "Tampa (FL)",
    "us-ga-atlanta-midtown": "Atlanta Midtown (GA)",
    "us-ga-atlanta-buckhead": "Atlanta Buckhead (GA)",
    "us-ga-savannah": "Savannah (GA)",
    "uk-lon-canary-wharf": "London Canary Wharf",
    "uk-lon-kensington": "London Kensington",
    "uk-man-manchester": "Manchester",
    "central": "Central Office",
}

# CSV → Incident model field mapping (from the analyzer CSV to the manager model)
CSV_TO_MODEL_MAP: dict[str, str] = {
    "incident_id": "id",
    "description": "title",       # description becomes title
    "category": "category",
    "status": "status",
    "date": "created_at",         # date becomes created_at
    "clinic_id": "branch",        # clinic_id becomes branch (mapped via CLINIC_TO_BRANCH)
}

# Map analyzer clinic codes to branch slugs
CLINIC_TO_BRANCH: dict[str, str] = {
    "US-TX-01": "us-tx-austin-central",
    "US-TX-02": "us-tx-austin-north",
    "US-TX-03": "us-tx-houston",
    "US-FL-01": "us-fl-miami",
    "US-FL-02": "us-fl-orlando",
    "US-FL-03": "us-fl-tampa",
    "US-GA-01": "us-ga-atlanta-midtown",
    "US-GA-02": "us-ga-atlanta-buckhead",
    "US-GA-03": "us-ga-savannah",
    "UK-LON-01": "uk-lon-canary-wharf",
    "UK-LON-02": "uk-lon-kensington",
    "UK-MAN-01": "uk-man-manchester",
}

# Map analyzer statuses to manager statuses
STATUS_MAP: dict[str, str] = {
    "OPEN": "open",
    "CLOSED": "resolved",
    "DISCARDED": "discarded",
}

# Map analyzer categories to manager categories (same set, plus extras for new registrations)
CATEGORY_MAP: dict[str, str] = {
    "APPOINTMENT": "APPOINTMENT",
    "BILLING": "BILLING",
    "CLINICAL_CARE": "CLINICAL_CARE",
    "ACCESSIBILITY": "ACCESSIBILITY",
    "ADMINISTRATIVE": "ADMINISTRATIVE",
}


# ═══════════════════════════════════════════════════════════════
# Incident Analyzer — Constants (existing)
# ═══════════════════════════════════════════════════════════════

VALID_CLINICS: dict[str, str] = {
    "US-TX-01": "US",
    "US-TX-02": "US",
    "US-TX-03": "US",
    "US-FL-01": "US",
    "US-FL-02": "US",
    "US-FL-03": "US",
    "US-GA-01": "US",
    "US-GA-02": "US",
    "US-GA-03": "US",
    "UK-LON-01": "UK",
    "UK-LON-02": "UK",
    "UK-MAN-01": "UK",
}

VALID_CATEGORIES = frozenset({
    "APPOINTMENT",
    "BILLING",
    "CLINICAL_CARE",
    "ACCESSIBILITY",
    "ADMINISTRATIVE",
})

VALID_STATUSES = frozenset({"OPEN", "CLOSED", "DISCARDED"})

SCORE_MIN = 1
SCORE_MAX = 5
DESCRIPTION_MIN_LENGTH = 5

SCORE_LABELS = {
    1: "Very dissatisfied",
    2: "Dissatisfied",
    3: "Neutral",
    4: "Satisfied",
    5: "Very satisfied",
}

# Date format (YYYY-MM-DD)
_DATE_RE = re.compile(r"^\d{4}-\d{2}-\d{2}$")


# ═══════════════════════════════════════════════════════════════
# Centralized Incident Manager — Incident Model
# ═══════════════════════════════════════════════════════════════


class Incident(BaseModel):
    """A managed incident in the Centralized Incident Manager."""

    id: str
    title: str
    description: str
    category: str
    status: str = "open"
    origin: str
    branch: str
    created_at: str
    updated_at: str

    model_config = {"extra": "forbid"}


class IncidentCreate(BaseModel):
    """Payload for creating a new incident."""

    title: str = Field(..., min_length=1, description="Title of the incident")
    description: str = Field(..., min_length=1, description="Detailed description")
    category: str = Field(..., description=f"Must be one of: {', '.join(sorted(VALID_INCIDENT_CATEGORIES))}")
    origin: str = Field(..., description=f"Must be one of: {', '.join(sorted(VALID_ORIGINS))}")
    branch: str = Field(..., description=f"Must be one of: {', '.join(sorted(VALID_BRANCHES))}")

    model_config = {"extra": "forbid"}


class IncidentStatusUpdate(BaseModel):
    """Payload for updating incident status (lifecycle transitions only)."""

    status: str = Field(..., description=f"New status. Lifecycle: open → in_progress|discarded; in_progress → resolved|discarded")


class SummaryResponse(BaseModel):
    """Aggregated incident summary."""

    by_status: dict[str, int] = Field(default_factory=lambda: {"open": 0, "in_progress": 0, "resolved": 0, "discarded": 0})
    by_category: dict[str, int] = Field(default_factory=dict)
    by_origin: dict[str, int] = Field(default_factory=lambda: {"customer": 0, "branch": 0, "internal": 0})
    by_branch: dict[str, int] = Field(default_factory=dict)


class IncidentError(BaseModel):
    """Validation error response body."""

    field: str
    message: str


# ═══════════════════════════════════════════════════════════════
# Incident Analyzer — Validation error types (existing)
# ═══════════════════════════════════════════════════════════════


class InvalidReason(str, enum.Enum):
    INVALID_CLINIC = "Invalid or missing clinic_id"
    COUNTRY_MISMATCH = "Country/clinic mismatch"
    INVALID_CATEGORY = "Invalid or missing category"
    EMPTY_DESCRIPTION = "Empty description"
    MISSING_PATIENT_ID = "Missing patient_id"
    INVALID_DATE = "Invalid date format"
    CLOSED_NO_SCORE = "Closed case, no score"
    SCORE_OUT_OF_RANGE = "Satisfaction score out of range"


# ── Models ──────────────────────────────────────────────────


class IncidentRecord(BaseModel):
    """A single incident record from the CSV."""

    incident_id: str
    date: str
    clinic_id: str
    country: str
    category: str
    description: str
    status: str
    patient_id: str
    satisfaction_score: str | None = None

    model_config = {"extra": "ignore"}


class ValidationError(BaseModel):
    """A single validation error for a record."""

    incident_id: str
    reason: InvalidReason


class AnalysisMetrics(BaseModel):
    """Aggregated metrics computed on valid records."""

    total_processed: int = 0
    valid_count: int = 0
    invalid_count: int = 0
    invalid_breakdown: dict[str, int] = Field(default_factory=dict)
    category_breakdown: dict[str, int] = Field(default_factory=dict)
    status_breakdown: dict[str, int] = Field(default_factory=dict)
    country_breakdown: dict[str, int] = Field(default_factory=dict)
    satisfaction: SatisfactionMetrics | None = None


class SatisfactionMetrics(BaseModel):
    """Satisfaction score metrics for closed cases."""

    scored_count: int = 0
    total_closed: int = 0
    average_score: float = 0.0
    score_distribution: dict[int, int] = Field(default_factory=dict)
