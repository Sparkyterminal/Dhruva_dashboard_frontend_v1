import React, { useState } from "react";
import {
  ChoiceField,
  DateField,
  Drawer,
  FormActions,
  SelectField,
  TextAreaField,
  TextField,
} from "@/Components/FormKit";
import { toast } from "@/Components/AdminKit/toast";
import { canRemoveFile } from "@/utils/hotelAccess";
import { dayKeyIST, timeKeyIST, toStartAt } from "../calendar/calendarDates";
import FileList from "../files/FileList";
import FileUploader from "../files/FileUploader";
import { saveMeeting } from "../hotelApi";
import { errorMessage } from "../hotelRules";
import { MEETING_TYPES, isMeetingType } from "../meetingTypes";

const MAX_FILES = 10;

const UPLOADS = [
  { kind: "AUDIO", label: "Add audio" },
  { kind: "TRANSCRIPT", label: "Add transcription file" },
  { kind: "DOCUMENT", label: "Add documents" },
];

/** What the server keeps for each file; who uploaded it is set there. */
const filePayload = ({ fileId, key, name, size, contentType, kind }) => ({
  ...(fileId ? { fileId } : {}),
  key,
  name,
  size,
  contentType,
  kind,
});

/** Add or edit a meeting. Mounted only while open. */
const MeetingDialog = ({ meeting, hotels, user, config, onClose, onSaved }) => {
  const [hotelId, setHotelId] = useState(meeting?.hotelId || "");
  const [meetingType, setMeetingType] = useState(meeting?.meetingType || "");
  const [title, setTitle] = useState(meeting?.title || "");
  const [date, setDate] = useState(dayKeyIST(meeting?.meetingAt));
  const [time, setTime] = useState(timeKeyIST(meeting?.meetingAt));
  const [summary, setSummary] = useState(meeting?.summary || "");
  const [transcript, setTranscript] = useState(meeting?.transcript || "");
  const [files, setFiles] = useState(meeting?.files || []);
  const [uploading, setUploading] = useState({});
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const isUploading = Object.values(uploading).some(Boolean);

  const addFile = (meta) => setFiles((prev) => [...prev, meta]);

  const onSubmit = async (e) => {
    e.preventDefault();
    const next = {};
    if (!isMeetingType(meetingType)) next.meetingType = "Choose client meeting or hotel meeting";
    if (!hotelId) next.hotelId = "Choose the hotel";
    if (!title.trim()) next.title = "Say which meeting this was";
    if (!date) next.date = "Choose the date";
    if (!time) next.time = "Choose the time";
    if (files.length > MAX_FILES) next.files = `Up to ${MAX_FILES} files per meeting`;
    setErrors(next);
    if (Object.keys(next).length) return;

    setBusy(true);
    try {
      await saveMeeting(
        meeting?._id,
        {
          meetingType,
          hotelId,
          title: title.trim(),
          meetingAt: toStartAt(date, time),
          summary: summary.trim(),
          transcript: transcript.trim(),
          files: files.map(filePayload),
        },
        config,
      );
      toast.success(meeting ? "Meeting updated" : "Meeting added");
      onSaved();
      onClose();
    } catch (err) {
      toast.error(errorMessage(err, "Failed to save the meeting."));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Drawer open dismissable={false} onClose={onClose} title={meeting ? "Edit meeting" : "Add meeting"} width={560}>
      <form onSubmit={onSubmit} noValidate>
        <ChoiceField label="Meeting type" required options={MEETING_TYPES} value={meetingType} onChange={setMeetingType} error={errors.meetingType} />
        <SelectField
          label="Hotel"
          required
          value={hotelId}
          onChange={setHotelId}
          options={hotels.map((h) => ({ value: h._id, label: h.name }))}
          placeholder="Select hotel"
          error={errors.hotelId}
        />
        <TextField label="What meeting" required maxLength={150} value={title} onChange={setTitle} placeholder="e.g. Rate discussion" error={errors.title} />
        <div className="ht-two">
          <DateField label="Date" required value={date} onChange={setDate} error={errors.date} />
          <TextField label="Time" required type="time" value={time} onChange={setTime} error={errors.time} />
        </div>
        <TextAreaField label="Meeting summary" rows={5} maxLength={10000} value={summary} onChange={setSummary} />
        <TextAreaField label="Transcription text" rows={5} maxLength={200000} value={transcript} onChange={setTranscript} />

        <h3 className="ht-section-title">Files</h3>
        <div className="ht-uploads">
          {UPLOADS.map(({ kind, label }) => (
            <FileUploader
              key={kind}
              kind={kind}
              label={label}
              config={config}
              onUploaded={addFile}
              onBusyChange={(value) => setUploading((prev) => ({ ...prev, [kind]: value }))}
              disabled={files.length >= MAX_FILES}
            />
          ))}
        </div>
        {errors.files ? (
          <p className="fk-error" role="alert">
            {errors.files}
          </p>
        ) : null}
        <FileList
          files={files}
          config={config}
          canRemove={(f) => canRemoveFile(f, user)}
          onRemove={(f) => setFiles((prev) => prev.filter((x) => x.key !== f.key))}
        />

        <FormActions
          onCancel={onClose}
          submitLabel={isUploading ? "Uploading…" : meeting ? "Save changes" : "Add meeting"}
          busy={busy}
          disabled={isUploading}
        />
      </form>
    </Drawer>
  );
};

export default MeetingDialog;
