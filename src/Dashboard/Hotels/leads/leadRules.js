// Mirrors docs/api/hotel/HOTEL_BACKEND.md, section 3.7.

export const STATUS_OPTIONS = [
  { value: "Inprogress", label: "Inprogress" },
  { value: "Confirmed", label: "Confirmed" },
  { value: "Cancelled", label: "Cancelled" },
];

/** Card totals; used when the server sends no summary. */
export const leadTotals = (leads) => {
  const totals = { totalEstimatedBudget: 0, totalConvertedBudget: 0, estimatedLeadsCount: 0, convertedLeadsCount: 0 };
  (leads || []).forEach((lead) => {
    const budget = Number(lead.estimatedBudget) || 0;
    if (lead.converted) {
      totals.totalConvertedBudget += budget;
      totals.convertedLeadsCount += 1;
    } else {
      totals.totalEstimatedBudget += budget;
      totals.estimatedLeadsCount += 1;
    }
  });
  return totals;
};

export const validateLead = (v) => {
  const errors = {};
  if (!v.hotelId) errors.hotelId = "Choose the hotel";
  if (!v.status) errors.status = "Select status";
  if (v.startDate && v.endDate && v.endDate < v.startDate) errors.endDate = "End date is before the start date";
  if (v.estimatedBudget === "" || !(Number(v.estimatedBudget) >= 0)) errors.estimatedBudget = "Enter estimated budget";
  if (!v.clientDetails.trim()) errors.clientDetails = "Enter client details";
  if (!v.eventTypeDetails.trim()) errors.eventTypeDetails = "Enter event type details";
  return errors;
};

export const leadBody = (v) => ({
  hotelId: v.hotelId,
  status: v.status,
  assignedTo: v.assignedTo || null,
  startDate: v.startDate || null,
  endDate: v.endDate || null,
  estimatedBudget: Number(v.estimatedBudget),
  converted: v.converted,
  clientDetails: v.clientDetails.trim(),
  eventTypeDetails: v.eventTypeDetails.trim(),
  notes: v.notes.trim(),
});

export const formatINR = (value) => `₹${(Number(value) || 0).toLocaleString("en-IN")}`;

export const statusTone = (status) => (status === "Confirmed" ? "" : status === "Cancelled" ? "is-red" : "is-gold");
