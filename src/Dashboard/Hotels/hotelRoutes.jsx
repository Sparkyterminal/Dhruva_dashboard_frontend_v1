import React from "react";
import { Route } from "react-router-dom";
import HotelAccessGate from "./HotelAccessGate";
import HotelCalendarPage from "./calendar/HotelCalendarPage";
import HotelDetailPage from "./detail/HotelDetailPage";
import HotelLeadsPage from "./leads/HotelLeadsPage";
import HotelLeadsSheetPage from "./leads/HotelLeadsSheetPage";
import HotelListPage from "./list/HotelListPage";
import MeetingsPage from "./meetings/MeetingsPage";

const gated = (page, need) => <HotelAccessGate need={need}>{page}</HotelAccessGate>;

/** Hotels routes, rendered inside every non-admin role tree in App.jsx. */
const hotelRoutes = (
  <>
    <Route path="/user/hotels" element={gated(<HotelListPage />)} />
    <Route path="/user/hotels/:id" element={gated(<HotelDetailPage />)} />
    <Route path="/user/hotel-meetings" element={gated(<MeetingsPage />)} />
    <Route path="/user/hotel-calendar" element={gated(<HotelCalendarPage />)} />
    <Route path="/user/hotel-leads" element={gated(<HotelLeadsPage />, "member")} />
    <Route path="/user/hotel-leads/excel" element={gated(<HotelLeadsSheetPage />, "member")} />
  </>
);

export default hotelRoutes;
