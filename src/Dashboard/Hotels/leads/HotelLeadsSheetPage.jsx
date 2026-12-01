import React from "react";
import { SPREADSHEET_MODULE_HOTEL_LEADS } from "@/Components/UniverSheets/spreadsheetWorkbooksApi";
import LeadsTrackerExcel from "@/Dashboard/Marketting/ClientLeadsTrack/LeadsTrackerExcel";

/** The Track Leads spreadsheet screen on its own workbook. */
const HotelLeadsSheetPage = () => (
  <LeadsTrackerExcel module={SPREADSHEET_MODULE_HOTEL_LEADS} title="Hotel Leads Excel" />
);

export default HotelLeadsSheetPage;
