import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { Hotel, Search, UserCheck, Users } from "lucide-react";
import { DataTable, PersonCell } from "@/Components/AdminKit";
import { toast } from "@/Components/AdminKit/toast";
import { Dialog, FormActions, SelectField } from "@/Components/FormKit";
import { EmptyState, PageHero, SearchBox, Segmented, StatCard, StatRow } from "@/Components/PageKit";
import { fetchHotelAccess, filterAccessUsers, saveHotelAccess } from "./hotelAccessApi";
import "../adminLists.css";

const STATUS_OPTIONS = [
  { value: "", label: "Everyone" },
  { value: "with", label: "With access" },
  { value: "without", label: "Without access" },
];

/** Admin switches the Hotels section on or off for existing users. */
const HotelAccessPage = () => {
  const token = useSelector((s) => s.user.value?.access_token);
  const config = useMemo(() => ({ headers: { Authorization: token } }), [token]);

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [department, setDepartment] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [selected, setSelected] = useState([]);
  const [pending, setPending] = useState(null); // bulk change waiting for confirmation
  const [saving, setSaving] = useState([]); // user ids being saved

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setUsers(await fetchHotelAccess(config));
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load users.");
    } finally {
      setLoading(false);
    }
  }, [config]);

  useEffect(() => {
    load();
  }, [load]);

  const staff = filterAccessUsers(users);
  const departments = [...new Set(staff.flatMap((u) => u.departments || []))].sort();
  const visible = filterAccessUsers(users, { search, department, status });
  const currentPage = Math.min(page, Math.max(1, Math.ceil(visible.length / pageSize)));
  const rows = visible.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  const allOnPage = rows.length > 0 && rows.every((u) => selected.includes(u.userId));

  const resetPaging = (setter) => (value) => {
    setter(value);
    setPage(1);
    setSelected([]);
  };

  // The switch only moves once the server has saved, so a failure leaves it as it was.
  const apply = async (userIds, access) => {
    setSaving((prev) => [...prev, ...userIds]);
    try {
      await saveHotelAccess({ userIds, access }, config);
      setUsers((prev) => prev.map((u) => (userIds.includes(u.userId) ? { ...u, hotelAccess: access } : u)));
      setSelected((prev) => prev.filter((id) => !userIds.includes(id)));
      toast.success(access ? "Hotel access given" : "Hotel access removed");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to change access");
    } finally {
      setSaving((prev) => prev.filter((id) => !userIds.includes(id)));
      setPending(null);
    }
  };

  const toggleOne = (id) =>
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  const togglePage = () =>
    setSelected((prev) =>
      allOnPage
        ? prev.filter((id) => !rows.some((u) => u.userId === id))
        : [...new Set([...prev, ...rows.map((u) => u.userId)])],
    );

  const columns = [
    {
      key: "select",
      title: <input type="checkbox" aria-label="Select everyone on this page" checked={allOnPage} onChange={togglePage} />,
      width: 44,
      render: (u) => (
        <input
          type="checkbox"
          aria-label={`Select ${u.name || u.email}`}
          checked={selected.includes(u.userId)}
          onChange={() => toggleOne(u.userId)}
        />
      ),
    },
    { key: "name", title: "User", render: (u) => <PersonCell name={u.name} sub={u.email} /> },
    { key: "departments", title: "Department", render: (u) => (u.departments || []).join(", ") || "-" },
    { key: "role", title: "Role", render: (u) => u.role || "-" },
    {
      key: "access",
      title: "Hotel access",
      align: "right",
      width: 150,
      render: (u) => (
        <button
          type="button"
          role="switch"
          aria-checked={Boolean(u.hotelAccess)}
          aria-label={`Hotel access for ${u.name || u.email}`}
          className="adm-switch"
          disabled={saving.includes(u.userId)}
          onClick={() => apply([u.userId], !u.hotelAccess)}
        >
          <span aria-hidden="true" />
        </button>
      ),
    },
  ];

  return (
    <div className="pk-wrap" style={{ maxWidth: 1000 }}>
      <PageHero
        eyebrow="Admin"
        title="Hotel access"
        subtitle="Choose who can see and manage the Hotels section. The Owner can always view it."
      />

      <StatRow>
        <StatCard icon={<Hotel size={21} aria-hidden="true" />} label="With access" value={staff.filter((u) => u.hotelAccess).length} />
        <StatCard icon={<Users size={21} aria-hidden="true" />} label="Staff" value={staff.length} />
      </StatRow>

      <section className="pk-panel has-menus">
        <div className="pk-toolbar">
          <div className="pk-toolbar-left">
            <SearchBox
              icon={<Search size={16} aria-hidden="true" />}
              value={search}
              onChange={resetPaging(setSearch)}
              placeholder="Search name or e-mail"
              label="Search users"
            />
          </div>
          <div className="pk-toolbar-right">
            <Segmented label="Access" options={STATUS_OPTIONS} value={status} onChange={resetPaging(setStatus)} />
          </div>
        </div>
        <div className="adm-filters">
          <SelectField
            label="Department"
            value={department}
            onChange={resetPaging(setDepartment)}
            options={[{ value: "", label: "All departments" }, ...departments.map((d) => ({ value: d, label: d }))]}
          />
        </div>

        {selected.length ? (
          <div className="adm-bulk" role="status">
            <strong>{selected.length} selected</strong>
            <button type="button" className="pk-btn is-solid" onClick={() => setPending(true)}>
              <UserCheck size={14} aria-hidden="true" /> Give access
            </button>
            <button type="button" className="pk-btn is-danger" onClick={() => setPending(false)}>
              Remove access
            </button>
            <button type="button" className="pk-btn" onClick={() => setSelected([])}>
              Clear
            </button>
          </div>
        ) : null}

        {error ? (
          <div className="adm-error" role="alert">
            <p>{error}</p>
            <button type="button" className="pk-btn" onClick={load}>
              Try again
            </button>
          </div>
        ) : (
          <DataTable
            columns={columns}
            rows={rows}
            rowKey="userId"
            loading={loading}
            pagination={{ page: currentPage, pageSize, total: visible.length }}
            onPageChange={setPage}
            onPageSizeChange={(n) => {
              setPageSize(n);
              setPage(1);
            }}
            empty={<EmptyState icon={<Users size={26} aria-hidden="true" />} title="No users match" />}
          />
        )}
      </section>

      <Dialog
        open={pending !== null}
        onClose={() => setPending(null)}
        title={pending ? "Give hotel access" : "Remove hotel access"}
        width={420}
      >
        <p className="ak-confirm-text">
          {pending ? "Give" : "Remove"} hotel access {pending ? "to" : "from"} {selected.length}{" "}
          {selected.length === 1 ? "person" : "people"}?
        </p>
        <FormActions
          onCancel={() => setPending(null)}
          onSubmit={() => apply(selected, pending)}
          submitLabel={pending ? "Give access" : "Remove access"}
          busy={selected.some((id) => saving.includes(id))}
        />
      </Dialog>
    </div>
  );
};

export default HotelAccessPage;
