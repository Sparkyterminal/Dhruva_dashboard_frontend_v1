import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { useMatch, useNavigate } from "react-router-dom";
import { Building2, Pencil, Plus, Search, Trash2 } from "lucide-react";
import axiosClient from "@/api/axiosClient";
import { ConfirmDialog, DataTable, PersonCell } from "@/Components/AdminKit";
import { toast } from "@/Components/AdminKit/toast";
import { EmptyState, PageHero, SearchBox, StatCard, StatRow } from "@/Components/PageKit";
import { compareText } from "../Users/userListUtils";
import DepartmentDrawer from "./DepartmentDrawer";

const ViewDepartment = () => {
  const user = useSelector((state) => state.user.value);
  const navigate = useNavigate();
  // The add / edit drawer is driven by the URL, so links like /dashboard/adddepartment still work.
  const addMatch = useMatch("/dashboard/adddepartment");
  const editMatch = useMatch("/dashboard/editdepartment/:id");
  const drawerOpen = Boolean(addMatch || editMatch);
  const editId = editMatch?.params?.id;
  const config = { headers: { Authorization: user?.access_token } };

  const [departments, setDepartments] = useState([]);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [loading, setLoading] = useState(false);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadDepartments = async () => {
    setLoading(true);
    try {
      const res = await axiosClient.get(`department/all`, config);
      setDepartments(res.data.departments || []);
    } catch {
      toast.error("Failed to fetch departments");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDepartments();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const query = search.trim().toLowerCase();
  const visible = departments
    .filter((d) => !query || String(d.name || "").toLowerCase().includes(query))
    .sort((a, b) => compareText(a.name, b.name));
  const currentPage = Math.min(page, Math.max(1, Math.ceil(visible.length / pageSize)));
  const rows = visible.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const handleDelete = async () => {
    if (!toDelete) return;
    setDeleting(true);
    try {
      await axiosClient.delete(`department/${toDelete.id}`, config);
      toast.success("Department deleted successfully");
      setToDelete(null);
      loadDepartments();
    } catch {
      toast.error("Failed to delete department");
    } finally {
      setDeleting(false);
    }
  };

  const columns = [
    { key: "slno", title: "#", width: 70, render: (_, index) => index + 1 },
    { key: "name", title: "Department", render: (r) => <PersonCell name={r.name} /> },
    {
      key: "actions",
      title: "",
      align: "right",
      width: 190,
      render: (r) => (
        <div className="pk-actions">
          <button type="button" className="pk-btn is-solid" onClick={() => navigate(`/dashboard/editdepartment/${r.id}`)}>
            <Pencil size={13} aria-hidden="true" /> Edit
          </button>
          <button
            type="button"
            className="pk-btn is-danger is-icon"
            aria-label={`Delete ${r.name}`}
            onClick={() => setToDelete(r)}
          >
            <Trash2 size={14} aria-hidden="true" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="pk-wrap" style={{ maxWidth: 900 }}>
      <PageHero eyebrow="Admin" title="Departments" subtitle="The departments requests and users belong to.">
        <button type="button" className="pk-cta" onClick={() => navigate("/dashboard/adddepartment")}>
          <Plus size={18} strokeWidth={2.4} aria-hidden="true" /> Add department
        </button>
      </PageHero>

      <StatRow>
        <StatCard icon={<Building2 size={21} aria-hidden="true" />} label="Total departments" value={departments.length} />
      </StatRow>

      <section className="pk-panel">
        <div className="pk-toolbar">
          <div className="pk-toolbar-left">
            <SearchBox
              icon={<Search size={16} aria-hidden="true" />}
              value={search}
              onChange={(v) => {
                setSearch(v);
                setPage(1);
              }}
              placeholder="Search departments"
              label="Search departments"
            />
          </div>
        </div>
        <DataTable
          columns={columns}
          rows={rows}
          rowKey="id"
          loading={loading}
          pagination={{ page: currentPage, pageSize, total: visible.length }}
          onPageChange={setPage}
          onPageSizeChange={(n) => {
            setPageSize(n);
            setPage(1);
          }}
          empty={
            <EmptyState
              icon={<Building2 size={26} aria-hidden="true" />}
              title={search ? "No departments match your search" : "No departments yet"}
              hint={search ? undefined : "Use “Add department” to create the first one."}
            />
          }
        />
      </section>

      <DepartmentDrawer
        open={drawerOpen}
        departmentId={editId}
        onClose={() => navigate("/dashboard/viewdepartment")}
        onSaved={loadDepartments}
      />

      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Delete department"
        message={`Are you sure you want to delete ${toDelete?.name || "this department"}? This cannot be undone.`}
        busy={deleting}
        onConfirm={handleDelete}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
};

export default ViewDepartment;
