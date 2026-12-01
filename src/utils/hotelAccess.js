import { ROLES } from "@/config/config";

/**
 * Who may use the Hotels section: "MEMBER" (switched on by Admin: view and manage), "VIEWER"
 * (the Owner: view only) or "NONE". The server enforces the same rule
 * (docs/api/hotel/HOTEL_BACKEND.md); this only decides what the screen and menu show.
 */
export const getHotelAccess = (user) => {
  if (user?.role === ROLES.OWNER) return "VIEWER";
  if (!user?.role || user.role === ROLES.ADMIN) return "NONE";
  return user.hotelAccess === "MEMBER" ? "MEMBER" : "NONE";
};

/** True when this user created the record (some actions are limited to the creator). */
export const isCreator = (record, user) => {
  const creator = record?.createdBy?.userId;
  return Boolean(creator) && String(creator) === String(user?.id);
};

/** A file not yet saved can be dropped; a saved one only by the person who uploaded it. */
export const canRemoveFile = (file, user) => !file?.fileId || isCreator({ createdBy: file.uploadedBy }, user);
