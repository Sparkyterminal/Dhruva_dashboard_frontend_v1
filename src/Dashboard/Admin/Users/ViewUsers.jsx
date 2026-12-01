import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { useMatch, useNavigate } from "react-router-dom";
import { KeyRound, Pencil, Plus, Trash2, Users } from "lucide-react";
import axiosClient from "@/api/axiosClient";
import { ConfirmDialog, DataTable, PersonCell } from "@/Components/AdminKit";
import { toast } from "@/Components/AdminKit/toast";
import { EmptyState, PageHero, StatCard, StatRow } from "@/Components/PageKit";
import UserDrawer from "./UserDrawer";
import UsersToolbar from "./UsersToolbar";
import ResetPasswordDialog from "./ResetPasswordDialog";
import {
  departmentNames,
  fetchAllUsers,
  filterAndSortUsers,
  groupByDepartment,
  userName,
} from "./userListUtils";
import { fetchHotelAccess } from "../HotelAccess/hotelAccessApi";
import "../adminLists.css";

const ROLE_TONE = { OWNER: "is-gold", APPROVER: "is-blue", CA: "is-blue", ADMIN: "is-red", DEPARTMENT: "" };

const ViewUsers = () => {
  const user = useSelector((state) => state.user.value);
  const config = { headers: { Authorization: user?.access_token } };
  const navigate = useNavigate();
  // The add / edit drawer is driven by the URL, so links like /dashboard/adduser still work.
  const addMatch = useMatch("/dashboard/adduser");
  const editMatch = useMatch("/dashboard/edituser/:id");
  const drawerOpen = Boolean(addMatch || editMatch);
  const editId = editMatch?.params?.id;

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ search: "", role: "", department: "", sort: "name-asc" });
  const [view, setView] = useState("list");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [toDelete, setToDelete] = useState(null);
  const [toReset, setToReset] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [hotelUserIds, setHotelUserIds] = useState([]);

  const loadUsers = async () => {
    setLoading(true);
    try {
      setUsers(await fetchAllUsers(config));
    } catch {
      toast.error("Failed to fetch user details.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
    // Only adds the “Hotels” tag, so the list still works if this call fails.
    fetchHotelAccess(config)
      .then((list) => setHotelUserIds(list.filter((u) => u.hotelAccess).map((u) => String(u.userId))))
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleDelete = async () => {
    if (!toDelete) return;
    setDeleting(true);
    try {
      await axiosClient.delete(`user/${toDelete.id}`, config);
      toast.success("User deleted successfully");
      setToDelete(null);
      loadUsers();
    } catch {
      toast.error("Failed to delete user");
    } finally {
      setDeleting(false);
    }
  };

  const roles = [...new Set(users.map((u) => u.role).filter(Boolean))].sort();
  const departments = [...new Set(users.flatMap(departmentNames))].sort();
  const visible = filterAndSortUsers(users, filters);
  const currentPage = Math.min(page, Math.max(1, Math.ceil(visible.length / pageSize)));
  const pageRows = visible.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const changeFilters = (next) => {
    setFilters(next);
    setPage(1);
  };

  const columns = [
    {
      key: "name",
      title: "User",
      render: (r) => (
        <div className="adm-user-cell">
          <PersonCell name={userName(r)} sub={r.email_data?.email_id} />
          {hotelUserIds.includes(String(r._id)) ? <span className="pk-pill is-gold">Hotels</span> : null}
        </div>
      ),
    },
    { key: "phone", title: "Mobile", render: (r) => r.phone_data?.phone_number || "-" },
    {
      key: "role",
      title: "Role",
      render: (r) => <span className={`pk-pill ${ROLE_TONE[r.role] ?? "is-grey"}`}>{r.role || "-"}</span>,
    },
    { key: "designation", title: "Designation", render: (r) => r.designation || "-" },
    { key: "department", title: "Department", render: (r) => departmentNames(r).join(", ") || "-" },
    {
      key: "actions",
      title: "",
      align: "right",
      width: 300,
      render: (r) => (
        <div className="pk-actions">
          <button type="button" className="pk-btn is-solid" onClick={() => navigate(`/dashboard/edituser/${r._id}`)}>
            <Pencil size={13} aria-hidden="true" /> Edit
          </button>
          <button type="button" className="pk-btn" onClick={() => setToReset(r)}>
            <KeyRound size={13} aria-hidden="true" /> Reset password
          </button>
          <button
            type="button"
            className="pk-btn is-danger is-icon"
            aria-label={`Delete ${r.first_name || "user"}`}
            onClick={() => setToDelete(r)}
          >
            <Trash2 size={14} aria-hidden="true" />
          </button>
        </div>
      ),
    },
  ];

  const empty = (
    <EmptyState
      icon={<Users size={26} aria-hidden="true" />}
      title={users.length ? "No users match" : "No users yet"}
      hint={users.length ? "Try a different search or filter." : "Use “Add user” to create the first one."}
    />
  );

  return (
    <div className="pk-wrap" style={{ maxWidth: 1180 }}>
      <PageHero
        eyebrow="Admin"
        title="Users"
        subtitle="Everyone who can sign in, with their role and department."
      >
        <button type="button" className="pk-cta" onClick={() => navigate("/dashboard/adduser")}>
          <Plus size={18} strokeWidth={2.4} aria-hidden="true" /> Add user
        </button>
      </PageHero>

      <StatRow>
        <StatCard icon={<Users size={21} aria-hidden="true" />} label="Total users" value={users.length} />
      </StatRow>

      <section className="pk-panel has-menus">
        <UsersToolbar
          filters={filters}
          onChange={changeFilters}
          roles={roles}
          departments={departments}
          view={view}
          onViewChange={setView}
        />
        {view === "list" || loading || !visible.length ? (
          <DataTable
            columns={columns}
            rows={pageRows}
            rowKey="_id"
            loading={loading}
            pagination={{ page: currentPage, pageSize, total: visible.length }}
            onPageChange={setPage}
            onPageSizeChange={(n) => {
              setPageSize(n);
              setPage(1);
            }}
            empty={empty}
          />
        ) : (
          groupByDepartment(visible)
            .filter((g) => !filters.department || g.department === filters.department)
            .map((g) => (
              <div key={g.department} className="adm-group-block">
                <h2 className="adm-group-title">
                  {g.department} <span>{g.users.length}</span>
                </h2>
                <DataTable columns={columns} rows={g.users} rowKey="_id" />
              </div>
            ))
        )}
      </section>

      <UserDrawer
        open={drawerOpen}
        userId={editId}
        onClose={() => navigate("/dashboard/viewuser")}
        onSaved={loadUsers}
      />

      {toReset ? <ResetPasswordDialog target={toReset} onClose={() => setToReset(null)} /> : null}

      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Delete user"
        message={`Are you sure you want to delete ${userName(toDelete) || "this user"}? This cannot be undone.`}
        busy={deleting}
        onConfirm={handleDelete}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
};

export default ViewUsers;
