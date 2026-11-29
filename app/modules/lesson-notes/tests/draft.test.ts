import { describe, it, expect } from "vitest";
import { noteDraftStatus } from "../index";
import { MAX_NOTE_LENGTH } from "~/lib/notes";

describe("noteDraftStatus", () => {
  it("reports an untouched empty editor as empty, saved, and not savable", () => {
    expect(noteDraftStatus("", null)).toEqual({
      length: 0,
      limit: MAX_NOTE_LENGTH,
      tooLong: false,
      empty: true,
      unsaved: false,
      canSave: false,
    });
  });

  it("lets the Student save a new draft", () => {
    const status = noteDraftStatus("Generics are type parameters", null);
    expect(status.length).toBe(28);
    expect(status.unsaved).toBe(true);
    expect(status.empty).toBe(false);
    expect(status.canSave).toBe(true);
  });

  it("does not offer Save when the draft matches the saved Note", () => {
    const status = noteDraftStatus("same", "same");
    expect(status.unsaved).toBe(false);
    expect(status.canSave).toBe(false);
  });

  it("marks an edited Note as unsaved", () => {
    const status = noteDraftStatus("same, but more", "same");
    expect(status.unsaved).toBe(true);
    expect(status.canSave).toBe(true);
  });

  it("treats a whitespace-only draft as empty", () => {
    const status = noteDraftStatus("   \n ", null);
    expect(status.empty).toBe(true);
    expect(status.canSave).toBe(false);
  });

  it("refuses a clearing edit, since an empty Note cannot be saved", () => {
    const status = noteDraftStatus("", "old note");
    expect(status.unsaved).toBe(true);
    expect(status.canSave).toBe(false);
  });

  it("accepts a draft exactly at the limit", () => {
    const status = noteDraftStatus("a".repeat(MAX_NOTE_LENGTH), null);
    expect(status.tooLong).toBe(false);
    expect(status.canSave).toBe(true);
  });

  it("refuses a draft one character over the limit", () => {
    const status = noteDraftStatus("a".repeat(MAX_NOTE_LENGTH + 1), null);
    expect(status.tooLong).toBe(true);
    expect(status.canSave).toBe(false);
  });
});
