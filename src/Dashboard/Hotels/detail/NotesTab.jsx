import React, { useCallback, useMemo, useState } from "react";
import { NotebookPen, Pencil, Plus, Trash2 } from "lucide-react";
import { ConfirmDialog } from "@/Components/AdminKit";
import { toast } from "@/Components/AdminKit/toast";
import { DateField, SelectField } from "@/Components/FormKit";
import { EmptyState } from "@/Components/PageKit";
import { isCreator } from "@/utils/hotelAccess";
import { LoadError, Loading } from "../HotelShell";
import { formatDateTime } from "../calendar/calendarDates";
import { deleteNote, fetchNotes } from "../hotelApi";
import { errorMessage } from "../hotelRules";
import { useLoad } from "../useLoad";
import NoteDialog from "./NoteDialog";
import { NOTE_SORT_OPTIONS, visibleNotes, wasEdited } from "./noteRules";

const NONE = [];

/** Any member adds and edits notes; only the person who wrote a note can delete it. */
const NotesTab = ({ hotelId, canEdit, user, config }) => {
  const loader = useCallback(() => fetchNotes(hotelId, config), [hotelId, config]);
  const { data: notes, loading, error, reload } = useLoad(loader, "Failed to load notes.", NONE);
  const [filters, setFilters] = useState({ from: "", to: "", order: "NEWEST" });
  const [editing, setEditing] = useState(null); // {} for a new note
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const setFilter = (key) => (value) => setFilters((f) => ({ ...f, [key]: value }));

  const shown = useMemo(() => visibleNotes(notes, filters), [notes, filters]);
  const filtered = Boolean(filters.from || filters.to);

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteNote(toDelete._id, config);
      toast.success("Note deleted");
      setToDelete(null);
      reload();
    } catch (err) {
      toast.error(errorMessage(err, "Failed to delete the note."));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="ht-body">
      {canEdit ? (
        <div className="ht-bar">
          <button type="button" className="pk-btn is-solid" onClick={() => setEditing({})}>
            <Plus size={14} aria-hidden="true" /> Add note
          </button>
        </div>
      ) : null}

      <div className="ht-filters" style={{ padding: "0 0 8px" }}>
        <DateField label="From" value={filters.from} onChange={setFilter("from")} />
        <DateField label="To" value={filters.to} onChange={setFilter("to")} />
        <SelectField label="Order" value={filters.order} onChange={setFilter("order")} options={NOTE_SORT_OPTIONS} />
        {filtered ? (
          <div>
            <button
              type="button"
              className="pk-btn"
              onClick={() => setFilters((f) => ({ ...f, from: "", to: "" }))}
            >
              Clear dates
            </button>
          </div>
        ) : null}
      </div>

      {error ? (
        <LoadError message={error} onRetry={reload} />
      ) : loading && !notes.length ? (
        <Loading />
      ) : !notes.length ? (
        <EmptyState icon={<NotebookPen size={26} aria-hidden="true" />} title="No notes yet" />
      ) : !shown.length ? (
        <EmptyState
          icon={<NotebookPen size={26} aria-hidden="true" />}
          title="No notes in these dates"
          hint={filters.from && filters.to && filters.from > filters.to ? "“From” is after “To”." : undefined}
        />
      ) : (
        <ul className="ht-list">
          {shown.map((note) => (
            <li key={note._id} className="ht-note">
              <div className="ht-note-head">
                <div className="ht-note-meta">
                  <strong>{formatDateTime(note.createdAt)}</strong>
                  <span>
                    {note.createdBy?.name ? `Added by ${note.createdBy.name}` : "Added by —"}
                    {wasEdited(note)
                      ? ` · Edited${note.updatedBy?.name ? ` by ${note.updatedBy.name}` : ""}, ${formatDateTime(note.updatedAt)}`
                      : ""}
                  </span>
                </div>
                {canEdit ? (
                  <div className="pk-actions">
                    <button type="button" className="pk-btn" onClick={() => setEditing(note)}>
                      <Pencil size={13} aria-hidden="true" /> Edit
                    </button>
                    {isCreator(note, user) ? (
                      <button
                        type="button"
                        className="pk-btn is-danger is-icon"
                        aria-label={`Delete note from ${formatDateTime(note.createdAt)}`}
                        onClick={() => setToDelete(note)}
                      >
                        <Trash2 size={14} aria-hidden="true" />
                      </button>
                    ) : null}
                  </div>
                ) : null}
              </div>
              <p className="ht-text">{note.text}</p>
            </li>
          ))}
        </ul>
      )}

      {editing ? (
        <NoteDialog
          hotelId={hotelId}
          note={editing._id ? editing : null}
          config={config}
          onClose={() => setEditing(null)}
          onSaved={reload}
        />
      ) : null}
      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Delete note"
        message="Delete this note? This cannot be undone."
        busy={deleting}
        onConfirm={handleDelete}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
};

export default NotesTab;
