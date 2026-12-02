import { dayKeyIST } from "../calendar/calendarDates";

export const NOTE_SORT_OPTIONS = [
  { value: "NEWEST", label: "Newest first" },
  { value: "OLDEST", label: "Oldest first" },
];

const time = (note) => {
  const t = new Date(note?.createdAt || "").getTime();
  return Number.isNaN(t) ? null : t;
};

/** A new list ordered by when each note was added. Newest first unless `order` is "OLDEST". */
export const sortNotes = (notes, order = "NEWEST") => {
  const sign = order === "OLDEST" ? 1 : -1;
  return [...(notes || [])].sort((a, b) => {
    const ta = time(a);
    const tb = time(b);
    if (ta === tb) return 0;
    if (ta === null) return 1; // a note with no time always goes last
    if (tb === null) return -1;
    return sign * (ta - tb);
  });
};

/** Notes added from `from` to `to` (inclusive, "YYYY-MM-DD", India days); an empty end is open. */
export const filterNotesByDay = (notes, from, to) =>
  (notes || []).filter((note) => {
    if (!from && !to) return true;
    const day = dayKeyIST(note.createdAt);
    if (!day) return false;
    return (!from || day >= from) && (!to || day <= to);
  });

export const visibleNotes = (notes, { from = "", to = "", order = "NEWEST" } = {}) =>
  sortNotes(filterNotesByDay(notes, from, to), order);

/** There is deliberately no length limit. */
export const validateNote = (text) => (String(text || "").trim() ? "" : "Write the note");

/** True when the note was changed after it was added (a second of slack for the save itself). */
export const wasEdited = (note) => {
  const created = time(note);
  const updated = new Date(note?.updatedAt || "").getTime();
  return created !== null && !Number.isNaN(updated) && updated - created > 1000;
};
