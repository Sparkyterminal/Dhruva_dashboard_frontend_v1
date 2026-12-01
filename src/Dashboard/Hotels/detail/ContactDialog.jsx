import React, { useState } from "react";
import { Dialog, FormActions, TextField } from "@/Components/FormKit";
import { toast } from "@/Components/AdminKit/toast";
import { saveContact } from "../hotelApi";
import { errorMessage } from "../hotelRules";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Add or edit one contact of a hotel. Mounted only while open. */
const ContactDialog = ({ hotelId, contact, config, onClose, onSaved }) => {
  const [values, setValues] = useState({
    name: contact?.name || "",
    designation: contact?.designation || "",
    phone: contact?.phone || "",
    email: contact?.email || "",
  });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const set = (key) => (v) => setValues((p) => ({ ...p, [key]: v }));

  const onSubmit = async (e) => {
    e.preventDefault();
    const body = Object.fromEntries(Object.entries(values).map(([k, v]) => [k, v.trim()]));
    const next = {};
    if (!body.name) next.name = "Enter the name";
    if (!body.phone && !body.email) next.phone = "Enter a phone number or an e-mail";
    if (body.email && !EMAIL_RE.test(body.email)) next.email = "Please enter a valid e-mail";
    setErrors(next);
    if (Object.keys(next).length) return;

    setBusy(true);
    try {
      await saveContact(hotelId, contact?._id, body, config);
      toast.success(contact ? "Contact updated" : "Contact added");
      onSaved();
      onClose();
    } catch (err) {
      toast.error(errorMessage(err, "Failed to save the contact."));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open dismissable={false} onClose={onClose} title={contact ? "Edit contact" : "Add contact"} width={480}>
      <form onSubmit={onSubmit} noValidate>
        <TextField label="Name" required autoFocus value={values.name} onChange={set("name")} error={errors.name} />
        <TextField label="Designation" value={values.designation} onChange={set("designation")} placeholder="Banquet Manager, Sales Manager…" />
        <TextField label="Phone" type="tel" maxLength={20} value={values.phone} onChange={set("phone")} error={errors.phone} />
        <TextField label="E-mail" type="email" value={values.email} onChange={set("email")} error={errors.email} />
        <FormActions onCancel={onClose} submitLabel={contact ? "Save changes" : "Add contact"} busy={busy} />
      </form>
    </Dialog>
  );
};

export default ContactDialog;
