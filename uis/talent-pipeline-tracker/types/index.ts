/**
 * Talent Tracker type re-exports.
 *
 * Types are defined locally (talent-tracker.ts) so that the Docker build
 * does not need to reach outside the uis/ directory.
 *
 * NOTE: We use explicit named re-exports (not `export type * from`) because
 * the `export type *` syntax can silently produce `export {}` when transpiled
 * with isolatedModules in certain environments (e.g. Docker with node:22).
 */
export type {
  Candidate,
  CandidateStatus,
  CandidateStage,
  CreateCandidatePayload,
  PatchCandidatePayload,
  Note,
  CreateNotePayload,
  ListCandidatesResponse,
  PaginationParams,
  ListNotesResponse,
} from "./talent-tracker";
