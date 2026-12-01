import React from "react";
import { Search } from "lucide-react";
import { SelectField } from "@/Components/FormKit";
import { SearchBox, Segmented } from "@/Components/PageKit";

const SORT_OPTIONS = [
  { value: "name-asc", label: "Name A to Z" },
  { value: "name-desc", label: "Name Z to A" },
  { value: "department", label: "Department" },
  { value: "role", label: "Role" },
];

const VIEW_OPTIONS = [
  { value: "list", label: "List" },
  { value: "grouped", label: "By department" },
];

const toOptions = (values, allLabel) => [
  { value: "", label: allLabel },
  ...values.map((v) => ({ value: v, label: v })),
];

/** Search, filters, sorting and the list / by-department switch for the users page. */
const UsersToolbar = ({ filters, onChange, roles, departments, view, onViewChange }) => {
  const set = (key) => (value) => onChange({ ...filters, [key]: value });
  return (
    <>
      <div className="pk-toolbar">
        <div className="pk-toolbar-left">
          <SearchBox
            icon={<Search size={16} aria-hidden="true" />}
            value={filters.search}
            onChange={set("search")}
            placeholder="Search name, e-mail, mobile or designation"
            label="Search users"
          />
        </div>
        <div className="pk-toolbar-right">
          <Segmented label="Layout" options={VIEW_OPTIONS} value={view} onChange={onViewChange} />
        </div>
      </div>
      <div className="adm-filters">
        <SelectField label="Role" value={filters.role} onChange={set("role")} options={toOptions(roles, "All roles")} />
        <SelectField
          label="Department"
          value={filters.department}
          onChange={set("department")}
          options={toOptions(departments, "All departments")}
        />
        <SelectField label="Sort by" value={filters.sort} onChange={set("sort")} options={SORT_OPTIONS} />
      </div>
    </>
  );
};

export default UsersToolbar;
