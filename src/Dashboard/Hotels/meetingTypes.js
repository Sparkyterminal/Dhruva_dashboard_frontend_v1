// The two kinds of meeting, shared by Meetings and the Shared Calendar.
// Records added before this existed have no `meetingType`; they stay visible until someone sets it.
// Contract: docs/api/hotel/MEETING_TYPE_BACKEND.md

export const MEETING_TYPES = [
  { value: "CLIENT", label: "Client meeting" },
  { value: "HOTEL", label: "Hotel meeting" },
];

export const TYPE_FILTER_OPTIONS = [{ value: "", label: "All meetings" }, ...MEETING_TYPES];

export const isMeetingType = (value) => MEETING_TYPES.some((t) => t.value === value);

export const meetingTypeLabel = (value) => MEETING_TYPES.find((t) => t.value === value)?.label || "Type not set";

export const meetingTypeTone = (value) => (value === "CLIENT" ? "is-gold" : value === "HOTEL" ? "" : "is-grey");

/** "" keeps everything, including records with no type yet. */
export const filterByMeetingType = (records, type) =>
  type ? records.filter((r) => r.meetingType === type) : records;
