import React, { useState } from "react";
import {
  ChoiceField,
  DateField,
  Dialog,
  FormActions,
  SelectField,
  TextAreaField,
  TextField,
} from "@/Components/FormKit";
import { toast } from "@/Components/AdminKit/toast";
import { saveCalendarEntry } from "../hotelApi";
import { errorMessage } from "../hotelRules";
import { MEETING_TYPES, isMeetingType } from "../meetingTypes";
import { dayKeyIST, timeKeyIST, toStartAt } from "./calendarDates";

/** Add or edit a calendar entry. Mounted only while open. `day` pre-fills the date of a new one. */
const CalendarEntryDialog = ({ entry, day, hotels, config, onClose, onSaved }) => {
  const [hotelId, setHotelId] = useState(entry?.hotelId || "");
  const [meetingType, setMeetingType] = useState(entry?.meetingType || "");
  const [title, setTitle] = useState(entry?.title || "");
  const [description, setDescription] = useState(entry?.description || "");
  const [date, setDate] = useState(entry ? dayKeyIST(entry.startAt) : day);
  const [time, setTime] = useState(timeKeyIST(entry?.startAt));
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    const next = {};
    if (!isMeetingType(meetingType)) next.meetingType = "Choose client meeting or hotel meeting";
    if (!hotelId) next.hotelId = "Choose the hotel";
    if (!title.trim()) next.title = "Say what meeting this is";
    if (!date) next.date = "Choose the date";
    if (!time) next.time = "Choose the time";
    setErrors(next);
    if (Object.keys(next).length) return;

    setBusy(true);
    try {
      await saveCalendarEntry(
        entry?._id,
        { meetingType, hotelId, title: title.trim(), description: description.trim(), startAt: toStartAt(date, time) },
        config,
      );
      toast.success(entry ? "Entry updated" : "Added to the calendar");
      onSaved(date);
      onClose();
    } catch (err) {
      toast.error(errorMessage(err, "Failed to save the entry."));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open dismissable={false} onClose={onClose} title={entry ? "Edit entry" : "Add to calendar"} width={500}>
      <form onSubmit={onSubmit} noValidate>
        <ChoiceField label="Meeting type" required options={MEETING_TYPES} value={meetingType} onChange={setMeetingType} error={errors.meetingType} />
        <SelectField
          label="Hotel"
          required
          value={hotelId}
          onChange={setHotelId}
          options={hotels.map((h) => ({ value: h._id, label: h.name }))}
          placeholder="Select hotel"
          emptyText="No hotels yet"
          error={errors.hotelId}
        />
        <TextField label="What meeting" required maxLength={150} value={title} onChange={setTitle} error={errors.title} />
        <TextAreaField label="Short description (optional)" rows={3} maxLength={500} value={description} onChange={setDescription} />
        <div className="ht-two">
          <DateField label="Date" required value={date} onChange={setDate} error={errors.date} />
          <TextField label="Time" required type="time" value={time} onChange={setTime} error={errors.time} />
        </div>
        <FormActions onCancel={onClose} submitLabel={entry ? "Save changes" : "Add"} busy={busy} />
      </form>
    </Dialog>
  );
};

export default CalendarEntryDialog;
