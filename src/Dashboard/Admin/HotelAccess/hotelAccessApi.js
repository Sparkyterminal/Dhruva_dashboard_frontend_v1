import axiosClient from "@/api/axiosClient";
import { ROLES } from "@/config/config";
import { compareText } from "../Users/userListUtils";

// Contract: docs/api/hotel/HOTEL_BACKEND.md, section 2.

export const fetchHotelAccess = async (config) => (await axiosClient.get("hotel/access", config)).data?.users || [];

export const saveHotelAccess = async ({ userIds, access }, config) =>
  (await axiosClient.put("hotel/access", { userIds, access }, config)).data;

/** Staff who can be switched on (never Admin or Owner), filtered and A to Z. */
export const filterAccessUsers = (users, { search = "", department, status } = {}) => {
  const query = search.trim().toLowerCase();
  return (users || [])
    .filter(
      (u) =>
        u.role !== ROLES.ADMIN &&
        u.role !== ROLES.OWNER &&
        (!query || [u.name, u.email].some((v) => String(v || "").toLowerCase().includes(query))) &&
        (!department || (u.departments || []).includes(department)) &&
        (!status || (status === "with") === Boolean(u.hotelAccess)),
    )
    .sort((a, b) => compareText(a.name, b.name));
};
