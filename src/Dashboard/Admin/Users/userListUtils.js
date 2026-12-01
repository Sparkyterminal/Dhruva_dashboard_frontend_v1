import axiosClient from "@/api/axiosClient";

export const NO_DEPARTMENT = "No department";
const PAGE_SIZE = 100;

export const userName = (u) => `${u?.first_name || ""} ${u?.last_name || ""}`.trim();

export const departmentNames = (u) => (u?.department_details || []).map((d) => d?.name).filter(Boolean);

/** Every user, so search, filters and sorting work across the whole list, not one server page. */
export const fetchAllUsers = async (config) => {
  const users = [];
  for (let page = 1; ; page += 1) {
    const res = await axiosClient.get(`user?page=${page}&limit=${PAGE_SIZE}`, config);
    const items = res.data?.items || [];
    users.push(...items);
    if (!items.length || users.length >= (res.data?.totalItems || 0)) return users;
  }
};

/** A to Z ignoring case; blank values go last in both directions. */
export const compareText = (a, b, direction = 1) => {
  if (!a || !b) return a ? -1 : b ? 1 : 0;
  return direction * String(a).localeCompare(String(b), undefined, { sensitivity: "base" });
};

const firstDepartment = (u) => departmentNames(u).sort((a, b) => compareText(a, b))[0] || "";

const byName = (a, b) => compareText(userName(a), userName(b));

const SORTS = {
  "name-asc": byName,
  "name-desc": (a, b) => compareText(userName(a), userName(b), -1),
  department: (a, b) => compareText(firstDepartment(a), firstDepartment(b)) || byName(a, b),
  role: (a, b) => compareText(a.role, b.role) || byName(a, b),
};

const matches = (u, query) =>
  [userName(u), u.email_data?.email_id, u.phone_data?.phone_number, u.designation].some((value) =>
    String(value || "").toLowerCase().includes(query),
  );

export const filterAndSortUsers = (users, { search = "", role, department, sort = "name-asc" } = {}) => {
  const query = search.trim().toLowerCase();
  return (users || [])
    .filter(
      (u) =>
        (!query || matches(u, query)) &&
        (!role || u.role === role) &&
        (!department || departmentNames(u).includes(department)),
    )
    .sort(SORTS[sort] || byName);
};

/** [{ department, users }] A to Z, "No department" last. Someone in two departments appears in both. */
export const groupByDepartment = (users) => {
  const groups = new Map();
  (users || []).forEach((u) => {
    const names = departmentNames(u);
    (names.length ? names : [NO_DEPARTMENT]).forEach((name) => {
      if (!groups.has(name)) groups.set(name, []);
      groups.get(name).push(u);
    });
  });
  const rank = (name) => (name === NO_DEPARTMENT ? "" : name);
  return [...groups.keys()]
    .sort((a, b) => compareText(rank(a), rank(b)))
    .map((department) => ({ department, users: groups.get(department) }));
};
