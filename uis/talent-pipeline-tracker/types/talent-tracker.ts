/**
 * Core entity types matching the Talent Tracker API schema exactly.
 *
 * These are a local copy of the shared types from packages/shared/types/talent-tracker.ts
 * kept here so the Docker build doesn't need to reach outside the uis/ dir.
 *
 * API docs: https://playground.4geeks.com/tracker/api/v1/docs
 * OpenAPI:  /tracker/api/v1/openapi.json
 */

// ---------------------------------------------------------------------------
// Candidate (record)
// ---------------------------------------------------------------------------

export type CandidateStatus = string;
export type CandidateStage = string;

export interface Candidate {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  position: string;
  linkedin_url: string | null;
  cv_url: string | null;
  status: CandidateStatus;
  stage: CandidateStage;
  experience_years: number;
  notes_count: number;
  applied_at: string;
  updated_at: string;
}

export interface CreateCandidatePayload {
  full_name: string;
  email: string;
  phone: string;
  position: string;
  linkedin_url?: string | null;
  cv_url?: string | null;
  experience_years: number;
}

export interface PatchCandidatePayload {
  status?: string | null;
  stage?: string | null;
}

// ---------------------------------------------------------------------------
// Notes
// ---------------------------------------------------------------------------

export interface Note {
  id: string;
  content: string;
  created_at?: string;
}

export interface CreateNotePayload {
  content: string;
}

// ---------------------------------------------------------------------------
// List responses
// ---------------------------------------------------------------------------

export interface ListCandidatesResponse {
  data: Candidate[];
  total: number;
  page: number;
  limit: number;
}

export interface PaginationParams {
  status?: string;
  stage?: string;
  search?: string;
  page?: number;
  limit?: number;
}

export interface ListNotesResponse {
  data: Note[];
  meta: { total: number };
}
