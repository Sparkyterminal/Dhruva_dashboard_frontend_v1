import React, { useState } from "react";
import {
  AmountField,
  ChoiceField,
  DateField,
  Drawer,
  FormActions,
  SelectField,
  TextAreaField,
} from "@/Components/FormKit";
import { toast } from "@/Components/AdminKit/toast";
import { saveHotelLead } from "../hotelApi";
import { errorMessage } from "../hotelRules";
import { STATUS_OPTIONS, leadBody, validateLead } from "./leadRules";

const YES_NO = [
  { value: false, label: "No" },
  { value: true, label: "Yes", tone: "green" },
];

const initialValues = (lead) => ({
  hotelId: lead?.hotelId || "",
  status: lead?.status || "Inprogress",
  assignedTo: lead?.assignedTo?.userId || "",
  startDate: lead?.startDate?.slice(0, 10) || "",
  endDate: lead?.endDate?.slice(0, 10) || "",
  estimatedBudget: lead?.estimatedBudget != null ? String(lead.estimatedBudget) : "",
  converted: Boolean(lead?.converted),
  clientDetails: lead?.clientDetails || "",
  eventTypeDetails: lead?.eventTypeDetails || "",
  notes: lead?.notes || "",
});

/** Add or edit a hotel lead. Mounted only while open. */
const HotelLeadDrawer = ({ lead, hotels, members, config, onClose, onSaved }) => {
  const [values, setValues] = useState(() => initialValues(lead));
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const set = (key) => (v) => setValues((p) => ({ ...p, [key]: v }));

  const onSubmit = async (e) => {
    e.preventDefault();
    const next = validateLead(values);
    setErrors(next);
    if (Object.keys(next).length) return;

    setBusy(true);
    try {
      await saveHotelLead(lead?._id, leadBody(values), config);
      toast.success(lead ? "Lead updated" : "Lead added");
      onSaved();
      onClose();
    } catch (err) {
      toast.error(errorMessage(err, "Failed to save the lead."));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Drawer open onClose={onClose} title={lead ? "Edit lead" : "Add lead"} width={520}>
      <form onSubmit={onSubmit} noValidate>
        <SelectField
          label="Hotel"
          required
          value={values.hotelId}
          onChange={set("hotelId")}
          options={hotels.map((h) => ({ value: h._id, label: h.name }))}
          placeholder="Select hotel"
          emptyText="No hotels yet"
          error={errors.hotelId}
        />
        <SelectField label="Status" required value={values.status} onChange={set("status")} options={STATUS_OPTIONS} error={errors.status} />
        <SelectField
          label="Assign to"
          value={values.assignedTo}
          onChange={set("assignedTo")}
          options={[{ value: "", label: "Unassigned" }, ...members.map((m) => ({ value: m.userId, label: m.name }))]}
        />
        <div className="ht-two">
          <DateField label="Start date" value={values.startDate} onChange={set("startDate")} />
          <DateField label="End date" value={values.endDate} min={values.startDate} onChange={set("endDate")} error={errors.endDate} />
        </div>
        <AmountField label="Estimated budget" required value={values.estimatedBudget} onChange={set("estimatedBudget")} placeholder="5,00,000" error={errors.estimatedBudget} />
        <ChoiceField label="Lead successfully converted" value={values.converted} onChange={set("converted")} options={YES_NO} />
        <TextAreaField label="Client details" required rows={4} value={values.clientDetails} onChange={set("clientDetails")} error={errors.clientDetails} />
        <TextAreaField label="Event type details" required value={values.eventTypeDetails} onChange={set("eventTypeDetails")} error={errors.eventTypeDetails} />
        <TextAreaField label="Notes" rows={5} value={values.notes} onChange={set("notes")} />
        <FormActions onCancel={onClose} submitLabel={lead ? "Update lead" : "Add lead"} busy={busy} />
      </form>
    </Drawer>
  );
};

export default HotelLeadDrawer;
