import { MAX_NOTE_LENGTH } from "~/lib/notes";

export type NoteDraftStatus = {
  length: number;
  limit: number;
  tooLong: boolean;
  empty: boolean;
  unsaved: boolean;
  canSave: boolean;
};

export function noteDraftStatus(
  draft: string,
  savedBody: string | null
): NoteDraftStatus {
  // The save action trims the body before checking and storing it, so judge
  // the draft as it will be saved, not as typed.
  const body = draft.trim();
  const tooLong = body.length > MAX_NOTE_LENGTH;
  const empty = body.length === 0;
  const unsaved = body !== (savedBody ?? "");
  return {
    length: body.length,
    limit: MAX_NOTE_LENGTH,
    tooLong,
    empty,
    unsaved,
    canSave: unsaved && !empty && !tooLong,
  };
}
