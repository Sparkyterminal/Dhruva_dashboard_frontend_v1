import React from "react";
import { Drawer } from "@/Components/FormKit";
import { formatDateTime } from "../calendar/calendarDates";
import FileList from "../files/FileList";
import { meetingTypeLabel } from "../meetingTypes";

/** Read-only view of one meeting. */
const MeetingDrawer = ({ meeting, config, onClose }) => (
  <Drawer
    open
    onClose={onClose}
    title={meeting.title}
    subtitle={`${meeting.hotel?.name || "Hotel"} · ${formatDateTime(meeting.meetingAt)}`}
    width={560}
  >
    <p className="pk-muted">
      {meetingTypeLabel(meeting.meetingType)} · Added by {meeting.createdBy?.name || "—"}
    </p>

    <h3 className="ht-section-title">Meeting summary</h3>
    <p className="ht-text">{meeting.summary || "—"}</p>

    <h3 className="ht-section-title">Transcription text</h3>
    <p className="ht-text">{meeting.transcript || "—"}</p>

    <h3 className="ht-section-title">Files</h3>
    {meeting.files?.length ? <FileList files={meeting.files} config={config} /> : <p className="ht-text">—</p>}
  </Drawer>
);

export default MeetingDrawer;
