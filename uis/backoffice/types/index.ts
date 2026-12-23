/**
 * Backoffice type re-exports.
 *
 * Talent Tracker types are defined locally (talent-tracker.ts) so that the
 * Docker build (context = ./uis) does not need to reach outside the uis/ dir.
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
