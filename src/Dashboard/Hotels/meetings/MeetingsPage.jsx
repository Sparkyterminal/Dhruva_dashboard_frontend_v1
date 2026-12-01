import React, { useCallback, useEffect, useState } from "react";
import { Eye, Handshake, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { ConfirmDialog, DataTable } from "@/Components/AdminKit";
import { toast } from "@/Components/AdminKit/toast";
import { DateField, SelectField } from "@/Components/FormKit";
import { EmptyState, SearchBox } from "@/Components/PageKit";
import { isCreator } from "@/utils/hotelAccess";
import { HotelShell, LoadError } from "../HotelShell";
import { formatDateTime } from "../calendar/calendarDates";
import { deleteMeeting, fetchHotels, fetchMeeting, fetchMeetings } from "../hotelApi";
import { errorMessage } from "../hotelRules";
import { TYPE_FILTER_OPTIONS, meetingTypeLabel, meetingTypeTone } from "../meetingTypes";
import { useAuthConfig } from "../useAuthConfig";
import { useHotelAccess } from "../useHotelAccess";
import { useLoad, useOptions } from "../useLoad";
import MeetingDialog from "./MeetingDialog";
import MeetingDrawer from "./MeetingDrawer";

const EMPTY_PAGE = { items: [], totalItems: 0 };

const MeetingsPage = () => {
  const { user, config } = useAuthConfig();
  const canEdit = useHotelAccess() === "MEMBER";

  const [filters, setFilters] = useState({ meetingType: "", hotelId: "", from: "", to: "", search: "" });
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);

  // Search is sent a moment after typing stops.
  useEffect(() => {
    const timer = setTimeout(() => {
      setFilters((prev) => (prev.search === search.trim() ? prev : { ...prev, search: search.trim() }));
      setPage(1);
    }, 350);
    return () => clearTimeout(timer);
  }, [search]);

  const hotelLoader = useCallback(() => fetchHotels(config), [config]);
  const hotels = useOptions(hotelLoader, "Failed to load hotels.");
  const loader = useCallback(
    () => fetchMeetings({ ...filters, page, limit: pageSize }, config),
    [filters, page, pageSize, config],
  );
  const { data, loading, error, reload } = useLoad(loader, "Failed to load meetings.", EMPTY_PAGE);

  // Deleting the last meeting of a page must not leave an empty page.
  useEffect(() => {
    if (!loading && page > 1 && !data.items?.length) setPage(page - 1);
  }, [loading, page, data]);

  const [viewing, setViewing] = useState(null);
  const [editing, setEditing] = useState(null); // {} for a new meeting
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const setFilter = (key) => (value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setPage(1);
  };

  // The list may not carry the long texts, so load the whole meeting before showing or editing it.
  const open = async (row, setter) => {
    try {
      setter(await fetchMeeting(row._id, config));
    } catch (err) {
      toast.error(errorMessage(err, "Failed to load the meeting."));
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteMeeting(toDelete._id, config);
      toast.success("Meeting deleted");
      setToDelete(null);
      reload();
    } catch (err) {
      toast.error(errorMessage(err, "Failed to delete the meeting."));
    } finally {
      setDeleting(false);
    }
  };

  const columns = [
    {
      key: "title",
      title: "Meeting",
      render: (m) => (
        <div className="ht-item-main">
          <strong>{m.title}</strong>
          <span>{m.hotel?.name || "—"}</span>
        </div>
      ),
    },
    {
      key: "meetingType",
      title: "Type",
      render: (m) => <span className={`pk-pill ${meetingTypeTone(m.meetingType)}`}>{meetingTypeLabel(m.meetingType)}</span>,
    },
    { key: "meetingAt", title: "Date and time", render: (m) => formatDateTime(m.meetingAt) },
    { key: "createdBy", title: "Added by", render: (m) => m.createdBy?.name || "—" },
    {
      key: "actions",
      title: "",
      align: "right",
      width: 230,
      render: (m) => (
        <div className="pk-actions">
          <button type="button" className="pk-btn" onClick={() => open(m, setViewing)}>
            <Eye size={14} aria-hidden="true" /> View
          </button>
          {canEdit ? (
            <button type="button" className="pk-btn is-solid" onClick={() => open(m, setEditing)}>
              <Pencil size={13} aria-hidden="true" /> Edit
            </button>
          ) : null}
          {canEdit && isCreator(m, user) ? (
            <button
              type="button"
              className="pk-btn is-danger is-icon"
              aria-label={`Delete ${m.title}`}
              onClick={() => setToDelete(m)}
            >
              <Trash2 size={14} aria-hidden="true" />
            </button>
          ) : null}
        </div>
      ),
    },
  ];

  const filtered = Object.values(filters).some(Boolean);

  return (
    <HotelShell
      title="Meetings"
      subtitle="What was discussed with each hotel."
      actions={
        canEdit ? (
          <button type="button" className="pk-cta" onClick={() => setEditing({})}>
            <Plus size={18} strokeWidth={2.4} aria-hidden="true" /> Add meeting
          </button>
        ) : null
      }
    >
      <section className="pk-panel has-menus">
        <div className="pk-toolbar">
          <div className="pk-toolbar-left">
            <SearchBox
              icon={<Search size={16} aria-hidden="true" />}
              value={search}
              onChange={setSearch}
              placeholder="Search meetings"
              label="Search meetings"
            />
          </div>
        </div>
        <div className="ht-filters">
          <SelectField
            label="Meeting type"
            value={filters.meetingType}
            onChange={setFilter("meetingType")}
            options={TYPE_FILTER_OPTIONS}
          />
          <SelectField
            label="Hotel"
            value={filters.hotelId}
            onChange={setFilter("hotelId")}
            options={[{ value: "", label: "All hotels" }, ...hotels.map((h) => ({ value: h._id, label: h.name }))]}
          />
          <DateField label="From" value={filters.from} onChange={setFilter("from")} />
          <DateField label="To" value={filters.to} min={filters.from} onChange={setFilter("to")} />
        </div>

        {error ? (
          <LoadError message={error} onRetry={reload} />
        ) : (
          <DataTable
            columns={columns}
            rows={data.items || []}
            rowKey="_id"
            loading={loading}
            pagination={{ page, pageSize, total: data.totalItems || 0 }}
            onPageChange={setPage}
            onPageSizeChange={(n) => {
              setPageSize(n);
              setPage(1);
            }}
            empty={
              <EmptyState
                icon={<Handshake size={26} aria-hidden="true" />}
                title={filtered ? "No meetings match these filters" : "No meetings yet"}
              />
            }
          />
        )}
      </section>

      {viewing ? <MeetingDrawer meeting={viewing} config={config} onClose={() => setViewing(null)} /> : null}
      {editing ? (
        <MeetingDialog
          meeting={editing._id ? editing : null}
          hotels={hotels}
          user={user}
          config={config}
          onClose={() => setEditing(null)}
          onSaved={reload}
        />
      ) : null}
      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Delete meeting"
        message={`Delete “${toDelete?.title}” and its files? This cannot be undone.`}
        busy={deleting}
        onConfirm={handleDelete}
        onCancel={() => setToDelete(null)}
      />
    </HotelShell>
  );
};

export default MeetingsPage;
