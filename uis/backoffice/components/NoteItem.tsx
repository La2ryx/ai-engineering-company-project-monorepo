import type { Note } from "@/types";

interface NoteItemProps {
  note: Note;
  onDelete: (noteId: string) => void;
  /** Label override for delete, e.g. from BRIEFING */
  deleteLabel?: string;
}

export function NoteItem({ note, onDelete, deleteLabel }: NoteItemProps) {
  return (
    <div className="card flex justify-between items-start gap-3 mb-2">
      <div className="flex-1">
        <p className="text-sm whitespace-pre-wrap">
          {note.content}
        </p>
        {note.created_at && (
          <p className="text-xs text-slate-400 mt-1">
            {new Date(note.created_at).toLocaleString()}
          </p>
        )}
      </div>
      <div>
        <button
          className="btn btn-danger px-3 py-1.5 text-xs"
          onClick={() => onDelete(note.id)}
        >
          {deleteLabel || "Delete"}
        </button>
      </div>
    </div>
  );
}
