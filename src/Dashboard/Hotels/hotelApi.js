import axiosClient from "@/api/axiosClient";

// Contract: docs/api/hotel/HOTEL_BACKEND.md. `config` is { headers: { Authorization } }.

const clean = (params) =>
  Object.fromEntries(Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== ""));

const get = async (url, config, params = {}) => (await axiosClient.get(url, { ...config, params: clean(params) })).data;

/** POST when there is no id, otherwise PUT to `<url>/<id>`. */
const save = async (url, id, body, config) =>
  (id ? await axiosClient.put(`${url}/${id}`, body, config) : await axiosClient.post(url, body, config)).data;

const remove = async (url, config) => (await axiosClient.delete(url, config)).data;

export const fetchHotels = async (config) => (await get("hotel/hotels", config)).hotels || [];
export const fetchHotel = async (id, config) => (await get(`hotel/hotels/${id}`, config)).hotel;
export const saveHotel = (id, body, config) => save("hotel/hotels", id, body, config);
export const deleteHotel = (id, config) => remove(`hotel/hotels/${id}`, config);

export const saveContact = async (hotelId, contactId, body, config) =>
  contactId
    ? (await axiosClient.put(`hotel/contacts/${contactId}`, body, config)).data
    : (await axiosClient.post(`hotel/hotels/${hotelId}/contacts`, body, config)).data;
export const deleteContact = (contactId, config) => remove(`hotel/contacts/${contactId}`, config);

export const fetchDocuments = async (hotelId, config) =>
  (await get(`hotel/hotels/${hotelId}/documents`, config)).documents || [];
export const addDocuments = async (hotelId, files, config) =>
  (await axiosClient.post(`hotel/hotels/${hotelId}/documents`, { files }, config)).data;
export const deleteDocument = (fileId, config) => remove(`hotel/documents/${fileId}`, config);

export const fetchMeetings = (params, config) => get("hotel/meetings", config, params);
export const fetchMeeting = async (id, config) => (await get(`hotel/meetings/${id}`, config)).meeting;
export const saveMeeting = (id, body, config) => save("hotel/meetings", id, body, config);
export const deleteMeeting = (id, config) => remove(`hotel/meetings/${id}`, config);

export const fetchCalendar = async (params, config) => (await get("hotel/calendar", config, params)).entries || [];
export const saveCalendarEntry = (id, body, config) => save("hotel/calendar", id, body, config);
export const deleteCalendarEntry = (id, config) => remove(`hotel/calendar/${id}`, config);

export const fetchMembers = async (config) => (await get("hotel/members", config)).members || [];
export const fetchHotelLeads = (params, config) => get("hotel/leads", config, params);
export const saveHotelLead = (id, body, config) => save("hotel/leads", id, body, config);
export const deleteHotelLead = (id, config) => remove(`hotel/leads/${id}`, config);

export const fetchNotes = async (hotelId, config) => (await get(`hotel/hotels/${hotelId}/notes`, config)).notes || [];
export const saveNote = async (hotelId, noteId, body, config) =>
  noteId
    ? (await axiosClient.put(`hotel/notes/${noteId}`, body, config)).data
    : (await axiosClient.post(`hotel/hotels/${hotelId}/notes`, body, config)).data;
export const deleteNote = (noteId, config) => remove(`hotel/notes/${noteId}`, config);
