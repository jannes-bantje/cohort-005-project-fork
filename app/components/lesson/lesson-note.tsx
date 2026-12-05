import { useState } from "react";
import { useFetcher } from "react-router";
import { Button } from "~/components/ui/button";
import { Card, CardContent } from "~/components/ui/card";
import { Textarea } from "~/components/ui/textarea";
import { Lock, NotebookPen } from "lucide-react";
import { cn, formatRelativeTime } from "~/lib/utils";
import { noteDraftStatus, type NoteDraftStatus } from "~/modules/lesson-notes";
import type { LessonPageData } from "~/lib/lesson-page.server";

type SavedNote = Extract<LessonPageData, { view: "full" }>["note"];

export function LessonNote({ note }: { note: SavedNote }) {
  const fetcher = useFetcher<{ ok: boolean; error?: string }>();
  const [draft, setDraft] = useState(note?.body ?? "");
  // A save error is about the draft that was sent; once the Student edits
  // it, the error no longer describes what is in the editor.
  const [submittedDraft, setSubmittedDraft] = useState<string | null>(null);
  const isSaving = fetcher.state !== "idle";
  const status = noteDraftStatus(draft, note?.body ?? null);

  return (
    <Card className="mb-8">
      <CardContent className="p-6">
        <NoteHeader />

        <fetcher.Form
          method="post"
          className="space-y-2"
          onSubmit={() => setSubmittedDraft(draft)}
        >
          <input type="hidden" name="intent" value="save-note" />
          <Textarea
            name="body"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="Jot down what you want to remember from this lesson..."
            aria-label="Your notes"
            className="min-h-32 resize-y"
          />
          <div className="flex items-center gap-3">
            <Button
              type="submit"
              size="sm"
              disabled={isSaving || !status.canSave}
            >
              {isSaving ? "Saving..." : "Save note"}
            </Button>
            <NoteSaveState
              error={draft === submittedDraft ? fetcher.data?.error : undefined}
              status={status}
              note={note}
            />
            <NoteLength status={status} />
          </div>
        </fetcher.Form>
      </CardContent>
    </Card>
  );
}

function NoteLength({ status }: { status: NoteDraftStatus }) {
  return (
    <span
      className={cn(
        "ml-auto text-xs",
        status.tooLong ? "text-destructive" : "text-muted-foreground"
      )}
    >
      {status.length} / {status.limit}
    </span>
  );
}

function NoteSaveState({
  error,
  status,
  note,
}: {
  error: string | undefined;
  status: NoteDraftStatus;
  note: SavedNote;
}) {
  if (error) return <span className="text-sm text-destructive">{error}</span>;
  if (status.unsaved) {
    return (
      <span className="text-xs text-muted-foreground">Unsaved changes</span>
    );
  }
  if (!note) return null;
  return (
    <span suppressHydrationWarning className="text-xs text-muted-foreground">
      Saved · last edited {formatRelativeTime(note.updatedAt)}
    </span>
  );
}

function NoteHeader() {
  return (
    <div className="mb-4 flex items-center gap-2">
      <NotebookPen className="size-5 text-primary" />
      <h2 className="text-xl font-semibold">Your notes</h2>
      <span className="ml-auto flex items-center gap-1 text-xs text-muted-foreground">
        <Lock className="size-3" />
        Only you can see these
      </span>
    </div>
  );
}
