import React, { useState } from "react";
import { Dialog, FormActions, TextAreaField } from "@/Components/FormKit";
import { toast } from "@/Components/AdminKit/toast";
import { formatDateTime } from "../calendar/calendarDates";
import { saveNote } from "../hotelApi";
import { errorMessage } from "../hotelRules";
import { validateNote } from "./noteRules";

/** Add or edit one note. Mounted only while open. The server stamps the time when it saves. */
const NoteDialog = ({ hotelId, note, config, onClose, onSaved }) => {
  const [text, setText] = useState(note?.text || "");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  // For a new note this is "now" (when the form was opened); for an old one, when it was added.
  const [openedAt] = useState(() => note?.createdAt || new Date().toISOString());

  const onSubmit = async (e) => {
    e.preventDefault();
    const problem = validateNote(text);
    setError(problem);
    if (problem) return;

    setBusy(true);
    try {
      await saveNote(hotelId, note?._id, { text: text.trim() }, config);
      toast.success(note ? "Note updated" : "Note added");
      onSaved();
      onClose();
    } catch (err) {
      toast.error(errorMessage(err, "Failed to save the note."));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open dismissable={false} onClose={onClose} title={note ? "Edit note" : "Add note"} width={620}>
      <form onSubmit={onSubmit} noValidate>
        <span className="ht-note-when">
          {note ? "Added" : "Date and time"}: {formatDateTime(openedAt)}
          {note ? "" : " (recorded when you save)"}
        </span>
        <TextAreaField label="Note" required rows={10} value={text} onChange={setText} error={error} />
        <FormActions onCancel={onClose} submitLabel={note ? "Save changes" : "Add note"} busy={busy} />
      </form>
    </Dialog>
  );
};

export default NoteDialog;
