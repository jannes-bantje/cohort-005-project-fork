import { noteDraftStatus as status, type NoteDraftStatus } from "./lib/draft";

export type { NoteDraftStatus };

/**
 * What the note editor shows about the Student's draft: how long it is
 * against the limit, whether it differs from the saved Note, and whether
 * Save would be accepted. The save action's schema rejects an empty or
 * over-long Note, so the editor disables Save for both rather than let the
 * Student find out after a round trip.
 */
export function noteDraftStatus(
  draft: string,
  savedBody: string | null
): NoteDraftStatus {
  return status(draft, savedBody);
}
