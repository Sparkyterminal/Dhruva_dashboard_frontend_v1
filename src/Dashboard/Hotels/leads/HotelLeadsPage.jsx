import React, { useCallback, useState } from "react";
import { useNavigate } from "react-router-dom";
import { BadgeCheck, Eye, FileSpreadsheet, Pencil, Percent, Plus, Target, Trash2, TrendingUp, Users } from "lucide-react";
import { ConfirmDialog, DataTable } from "@/Components/AdminKit";
import { toast } from "@/Components/AdminKit/toast";
import ExcelDownloadButton from "@/Components/ExcelDownloadButton";
import { DateField, SelectField } from "@/Components/FormKit";
import LeadsCalendar from "@/Components/LeadsCalendar";
import { EmptyState, Segmented, StatCard, StatRow } from "@/Components/PageKit";
import { HotelShell, LoadError } from "../HotelShell";
import { dayKeyIST, formatDay, monthOptions } from "../calendar/calendarDates";
import { deleteHotelLead, fetchHotelLeads, fetchHotels, fetchMembers } from "../hotelApi";
import { errorMessage } from "../hotelRules";
import { useAuthConfig } from "../useAuthConfig";
import { useLoad, useOptions } from "../useLoad";
import HotelLeadDrawer from "./HotelLeadDrawer";
import HotelLeadView from "./HotelLeadView";
import { downloadHotelLeadsExcel } from "./hotelLeadsExcel";
import { STATUS_OPTIONS, formatINR, leadTotals, statusTone } from "./leadRules";

const NONE = [];
const NO_LEADS = { data: [], summary: null };
const NO_FILTERS = { status: "", hotelId: "", assignedTo: "", month: "", startDate: "", endDate: "" };

const HotelLeadsPage = () => {
  const navigate = useNavigate();
  const { config } = useAuthConfig();
  const [filters, setFilters] = useState(NO_FILTERS);
  const [view, setView] = useState("list");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [viewing, setViewing] = useState(null);
  const [editing, setEditing] = useState(null); // {} for a new lead
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const hotelLoader = useCallback(() => fetchHotels(config), [config]);
  const hotels = useOptions(hotelLoader, "Failed to load hotels.");
  const memberLoader = useCallback(() => fetchMembers(config), [config]);
  const members = useOptions(memberLoader, "Failed to load members.");
  const loader = useCallback(() => fetchHotelLeads(filters, config), [filters, config]);
  const { data, loading, error, reload } = useLoad(loader, "Failed to load leads.", NO_LEADS);

  const leads = data.data || NONE;
  const totals = data.summary || leadTotals(leads);
  const totalCount = totals.estimatedLeadsCount + totals.convertedLeadsCount;
  const conversion = totalCount ? Math.round((totals.convertedLeadsCount / totalCount) * 100) : 0;
  const currentPage = Math.min(page, Math.max(1, Math.ceil(leads.length / pageSize)));
  const rows = leads.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  const hasFilter = Object.values(filters).some(Boolean);

  // A month and a date range replace each other.
  const setFilter = (key) => (value) => {
    setFilters((prev) => ({
      ...prev,
      [key]: value,
      ...(key === "month" && value ? { startDate: "", endDate: "" } : {}),
      ...((key === "startDate" || key === "endDate") && value ? { month: "" } : {}),
    }));
    setPage(1);
  };

  const handleDownload = async () => {
    if (!leads.length) {
      toast.info("No leads to download");
      return;
    }
    const nameOf = (list, key, value) => list.find((item) => item[key] === value)?.name;
    const parts = [
      filters.status && `Status: ${filters.status}`,
      filters.hotelId && `Hotel: ${nameOf(hotels, "_id", filters.hotelId)}`,
      filters.assignedTo && `Assigned to: ${nameOf(members, "userId", filters.assignedTo)}`,
      filters.month && `Month: ${filters.month}`,
      filters.startDate && `From: ${formatDay(filters.startDate)}`,
      filters.endDate && `To: ${formatDay(filters.endDate)}`,
    ].filter(Boolean);
    await downloadHotelLeadsExcel(leads, { filterLines: parts.length ? [parts.join("   |   ")] : [] });
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteHotelLead(toDelete._id, config);
      toast.success("Lead deleted");
      setToDelete(null);
      reload();
    } catch (err) {
      toast.error(errorMessage(err, "Failed to delete the lead."));
    } finally {
      setDeleting(false);
    }
  };

  const columns = [
    {
      key: "client",
      title: "Client",
      render: (l) => (
        <div className="ht-item-main">
          <strong>{String(l.clientDetails || "—").split("\n")[0]}</strong>
          <span>{l.hotel?.name || "—"}</span>
        </div>
      ),
    },
    {
      key: "status",
      title: "Status",
      render: (l) => (
        <div className="pk-pills">
          <span className={`pk-pill ${statusTone(l.status)}`}>{l.status}</span>
          {l.converted ? <span className="pk-pill is-blue">Converted</span> : null}
        </div>
      ),
    },
    { key: "budget", title: "Estimated budget", align: "right", render: (l) => <span className="pk-money">{formatINR(l.estimatedBudget)}</span> },
    {
      key: "dates",
      title: "Dates",
      render: (l) => (l.startDate || l.endDate ? `${formatDay(l.startDate) || "—"} to ${formatDay(l.endDate) || "—"}` : "—"),
    },
    { key: "assignedTo", title: "Assigned to", render: (l) => l.assignedTo?.name || "Unassigned" },
    {
      key: "actions",
      title: "",
      align: "right",
      width: 230,
      render: (l) => (
        <div className="pk-actions">
          <button type="button" className="pk-btn" onClick={() => setViewing(l)}>
            <Eye size={14} aria-hidden="true" /> View
          </button>
          <button type="button" className="pk-btn is-solid" onClick={() => setEditing(l)}>
            <Pencil size={13} aria-hidden="true" /> Edit
          </button>
          <button type="button" className="pk-btn is-danger is-icon" aria-label="Delete lead" onClick={() => setToDelete(l)}>
            <Trash2 size={14} aria-hidden="true" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <HotelShell
      title="Hotel Leads"
      subtitle="Every hotel enquiry from first contact to confirmed booking."
      actions={
        <>
          <button type="button" className="pk-cta is-ghost" onClick={() => navigate("/user/hotel-leads/excel")}>
            <FileSpreadsheet size={16} aria-hidden="true" /> Excel
          </button>
          <button type="button" className="pk-cta" onClick={() => setEditing({})}>
            <Plus size={18} strokeWidth={2.4} aria-hidden="true" /> Add leads
          </button>
        </>
      }
    >
      <StatRow>
        <StatCard tone="gold" icon={<TrendingUp size={21} aria-hidden="true" />} label={`Pipeline budget · ${totals.estimatedLeadsCount} leads`} value={formatINR(totals.totalEstimatedBudget)} />
        <StatCard icon={<BadgeCheck size={21} aria-hidden="true" />} label={`Converted budget · ${totals.convertedLeadsCount} leads`} value={formatINR(totals.totalConvertedBudget)} />
        <StatCard tone="blue" icon={<Users size={21} aria-hidden="true" />} label="Leads shown" value={leads.length} />
        <StatCard icon={<Percent size={21} aria-hidden="true" />} label="Conversion rate" value={`${conversion}%`} />
      </StatRow>

      <section className="pk-panel has-menus">
        <div className="pk-toolbar">
          <div className="pk-toolbar-left">
            <Segmented label="Status" options={[{ value: "", label: "All" }, ...STATUS_OPTIONS]} value={filters.status} onChange={setFilter("status")} />
          </div>
          <div className="pk-toolbar-right">
            <Segmented
              label="View"
              value={view}
              onChange={setView}
              options={[
                { value: "list", label: "List", count: leads.length },
                { value: "calendar", label: "Calendar" },
              ]}
            />
            <ExcelDownloadButton onDownload={handleDownload} />
          </div>
        </div>

        <div className="ht-filters">
          <SelectField label="Hotel" value={filters.hotelId} onChange={setFilter("hotelId")} options={[{ value: "", label: "All hotels" }, ...hotels.map((h) => ({ value: h._id, label: h.name }))]} />
          <SelectField label="Assigned to" value={filters.assignedTo} onChange={setFilter("assignedTo")} options={[{ value: "", label: "Everyone" }, ...members.map((m) => ({ value: m.userId, label: m.name }))]} />
          <SelectField
            label="Month (by start date)"
            value={filters.month}
            onChange={setFilter("month")}
            options={[{ value: "", label: "All months" }, ...monthOptions(dayKeyIST(new Date().toISOString()))]}
          />
          <DateField label="Start date from" value={filters.startDate} onChange={setFilter("startDate")} />
          <DateField label="Start date to" value={filters.endDate} min={filters.startDate} onChange={setFilter("endDate")} />
        </div>
        {hasFilter ? (
          <div className="ht-bar" style={{ padding: "0 16px" }}>
            <button
              type="button"
              className="pk-btn"
              onClick={() => {
                setFilters(NO_FILTERS);
                setPage(1);
              }}
            >
              Clear filters
            </button>
          </div>
        ) : null}

        {error ? (
          <LoadError message={error} onRetry={reload} />
        ) : view === "list" ? (
          <DataTable
            columns={columns}
            rows={rows}
            rowKey="_id"
            loading={loading}
            pagination={{ page: currentPage, pageSize, total: leads.length }}
            onPageChange={setPage}
            onPageSizeChange={(n) => {
              setPageSize(n);
              setPage(1);
            }}
            empty={<EmptyState icon={<Target size={26} aria-hidden="true" />} title={hasFilter ? "No leads match these filters" : "No leads yet"} />}
          />
        ) : (
          <LeadsCalendar
            title="Hotel Leads Calendar"
            loading={loading}
            leads={leads.map((l) => ({ ...l, clientDetails: `${l.hotel?.name || "Hotel"}\n${l.clientDetails || ""}` }))}
          />
        )}
      </section>

      {viewing ? <HotelLeadView lead={viewing} onClose={() => setViewing(null)} /> : null}
      {editing ? (
        <HotelLeadDrawer
          lead={editing._id ? editing : null}
          hotels={hotels}
          members={members}
          config={config}
          onClose={() => setEditing(null)}
          onSaved={reload}
        />
      ) : null}
      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Delete lead"
        message="Delete this lead? This cannot be undone."
        busy={deleting}
        onConfirm={handleDelete}
        onCancel={() => setToDelete(null)}
      />
    </HotelShell>
  );
};

export default HotelLeadsPage;
