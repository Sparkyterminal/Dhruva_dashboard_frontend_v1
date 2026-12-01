import dayjs from "dayjs";
import { downloadExcel } from "@/lib/excel/downloadExcel";
import { buildLeadsSheet } from "@/Dashboard/Marketting/ClientLeadsTrack/leadsExcel";

const HOTEL_AT = 2; // after S.No and Status

/** The Track Leads sheet with a Hotel column. */
export const buildHotelLeadsSheet = (leads, ctx = {}) => {
  const sheet = buildLeadsSheet(
    leads.map((l) => ({ ...l, convertedByMarketing: l.converted })),
    ctx,
  );
  const insert = (list, value) => [...list.slice(0, HOTEL_AT), value, ...list.slice(HOTEL_AT)];
  const columns = sheet.columns.map((c) =>
    c.header === "Converted By Marketing" ? { ...c, header: "Converted" } : c,
  );
  return {
    ...sheet,
    name: "Hotel Leads",
    title: "Hotel Leads",
    columns: insert(columns, { header: "Hotel", wrap: true, width: 28 }),
    rows: sheet.rows.map((row, i) => insert(row, leads[i].hotel?.name || null)),
    totals: sheet.totals ? insert(sheet.totals, null) : undefined,
    freezeColumns: 4,
  };
};

export const downloadHotelLeadsExcel = async (leads, ctx = {}) => {
  const generatedAt = new Date();
  await downloadExcel({
    fileName: `Hotel_Leads_${dayjs(generatedAt).format("YYYY-MM-DD")}`,
    sheets: [buildHotelLeadsSheet(leads, { ...ctx, generatedAt })],
  });
};
