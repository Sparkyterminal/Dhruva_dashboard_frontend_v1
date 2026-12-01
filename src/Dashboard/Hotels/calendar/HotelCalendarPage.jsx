import React, { useCallback, useRef, useState } from "react";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import interactionPlugin from "@fullcalendar/interaction";
import dayjs from "dayjs";
import { CalendarDays, Pencil, Plus, Trash2 } from "lucide-react";
import { ConfirmDialog } from "@/Components/AdminKit";
import { toast } from "@/Components/AdminKit/toast";
import { SelectField } from "@/Components/FormKit";
import { EmptyState } from "@/Components/PageKit";
import { isCreator } from "@/utils/hotelAccess";
import { HotelShell, LoadError, Loading } from "../HotelShell";
import { deleteCalendarEntry, fetchCalendar, fetchHotels } from "../hotelApi";
import { errorMessage } from "../hotelRules";
import { TYPE_FILTER_OPTIONS, filterByMeetingType, meetingTypeLabel, meetingTypeTone } from "../meetingTypes";
import { useAuthConfig } from "../useAuthConfig";
import { useHotelAccess } from "../useHotelAccess";
import { useLoad, useOptions } from "../useLoad";
import CalendarEntryDialog from "./CalendarEntryDialog";
import { dayKeyIST, dayToShow, formatDay, formatTime } from "./calendarDates";

const NONE = [];
const todayIST = () => dayKeyIST(new Date().toISOString());

/** The first and last day a month grid shows, before the calendar reports its own range. */
const monthRange = () => ({
  from: dayjs().startOf("month").startOf("week").format("YYYY-MM-DD"),
  to: dayjs().endOf("month").endOf("week").format("YYYY-MM-DD"),
});

/** Everyone with access sees every entry; only the person who added one can change or delete it. */
const HotelCalendarPage = () => {
  const { user, config } = useAuthConfig();
  const canEdit = useHotelAccess() === "MEMBER";
  const [range, setRange] = useState(monthRange);
  const [hotelId, setHotelId] = useState("");
  const [meetingType, setMeetingType] = useState("");
  const [day, setDay] = useState(todayIST);
  const calendarRef = useRef(null);
  const [editing, setEditing] = useState(null); // {} for a new entry
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const hotelLoader = useCallback(() => fetchHotels(config), [config]);
  const hotels = useOptions(hotelLoader, "Failed to load hotels.");
  const loader = useCallback(() => fetchCalendar({ ...range, hotelId }, config), [range, hotelId, config]);
  const { data: entries, loading, error, reload } = useLoad(loader, "Failed to load the calendar.", NONE);

  const onDatesSet = ({ start, end, view }) => {
    const monthStart = dayjs(view.currentStart).format("YYYY-MM-DD");
    setDay((prev) => dayToShow(prev, monthStart, todayIST()));
    const from = dayjs(start).format("YYYY-MM-DD");
    const to = dayjs(end).subtract(1, "day").format("YYYY-MM-DD");
    setRange((prev) => (prev.from === from && prev.to === to ? prev : { from, to }));
  };

  const ordered = [...filterByMeetingType(entries, meetingType)].sort((a, b) => String(a.startAt).localeCompare(String(b.startAt)));
  const events = ordered.map((e) => ({
    id: e._id,
    title: `${formatTime(e.startAt)} ${e.hotel?.name || e.title}`,
    date: dayKeyIST(e.startAt),
  }));
  const dayEntries = ordered.filter((e) => dayKeyIST(e.startAt) === day);

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteCalendarEntry(toDelete._id, config);
      toast.success("Entry deleted");
      setToDelete(null);
      reload();
    } catch (err) {
      toast.error(errorMessage(err, "Failed to delete the entry."));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <HotelShell
      title="Shared Calendar"
      subtitle="Hotel meetings planned by the whole team."
      actions={
        canEdit ? (
          <button type="button" className="pk-cta" onClick={() => setEditing({})}>
            <Plus size={18} strokeWidth={2.4} aria-hidden="true" /> Add to calendar
          </button>
        ) : null
      }
    >
      <section className="pk-panel has-menus">
        <div className="ht-calendar">
          <div className="ht-filters" style={{ padding: "0 0 8px" }}>
            <SelectField label="Meeting type" value={meetingType} onChange={setMeetingType} options={TYPE_FILTER_OPTIONS} />
            <SelectField
              label="Hotel"
              value={hotelId}
              onChange={setHotelId}
              options={[{ value: "", label: "All hotels" }, ...hotels.map((h) => ({ value: h._id, label: h.name }))]}
            />
          </div>
          <FullCalendar
            ref={calendarRef}
            plugins={[dayGridPlugin, interactionPlugin]}
            initialView="dayGridMonth"
            headerToolbar={{ left: "prev,next today", center: "title", right: "" }}
            height="auto"
            firstDay={0}
            dayMaxEvents={2}
            displayEventTime={false}
            events={events}
            datesSet={onDatesSet}
            dateClick={(info) => setDay(info.dateStr)}
            eventClick={(info) => setDay(info.event.startStr.slice(0, 10))}
            dayCellClassNames={(info) => (dayjs(info.date).format("YYYY-MM-DD") === day ? ["ht-day-selected"] : [])}
          />
        </div>

        <div className="ht-body">
          <h2 className="ht-section-title">{formatDay(day)}</h2>
          {error ? (
            <LoadError message={error} onRetry={reload} />
          ) : loading && !entries.length ? (
            <Loading />
          ) : !dayEntries.length ? (
            <EmptyState
              icon={<CalendarDays size={26} aria-hidden="true" />}
              title="Nothing planned on this day"
              hint={canEdit ? "Tap a day, then “Add to calendar”." : undefined}
            />
          ) : (
            <ul className="ht-list">
              {dayEntries.map((e) => (
                <li key={e._id} className="ht-item">
                  <div className="ht-item-main">
                    <strong>
                      {formatTime(e.startAt)} · {e.title}
                    </strong>
                    <span>{e.hotel?.name || "—"}</span>
                    <div className="pk-pills">
                      <span className={`pk-pill ${meetingTypeTone(e.meetingType)}`}>{meetingTypeLabel(e.meetingType)}</span>
                    </div>
                    {e.description ? <span className="ht-text">{e.description}</span> : null}
                    <span>Added by {e.createdBy?.name || "—"}</span>
                  </div>
                  {canEdit && isCreator(e, user) ? (
                    <div className="pk-actions">
                      <button type="button" className="pk-btn" onClick={() => setEditing(e)}>
                        <Pencil size={13} aria-hidden="true" /> Edit
                      </button>
                      <button
                        type="button"
                        className="pk-btn is-danger is-icon"
                        aria-label={`Delete ${e.title}`}
                        onClick={() => setToDelete(e)}
                      >
                        <Trash2 size={14} aria-hidden="true" />
                      </button>
                    </div>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {editing ? (
        <CalendarEntryDialog
          entry={editing._id ? editing : null}
          day={day}
          hotels={hotels}
          config={config}
          onClose={() => setEditing(null)}
          onSaved={(savedDay) => {
            calendarRef.current?.getApi().gotoDate(savedDay);
            setDay(savedDay);
            reload();
          }}
        />
      ) : null}
      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Delete entry"
        message={`Delete “${toDelete?.title}” from the calendar?`}
        busy={deleting}
        onConfirm={handleDelete}
        onCancel={() => setToDelete(null)}
      />
    </HotelShell>
  );
};

export default HotelCalendarPage;
