import React, { useState } from "react";
import { Dialog, FormActions, TextAreaField, TextField } from "@/Components/FormKit";
import { toast } from "@/Components/AdminKit/toast";
import { saveHotel } from "../hotelApi";
import { errorMessage, isWebLink, normaliseHotelName } from "../hotelRules";

const DUPLICATE = "A hotel with this name already exists.";

/** Add or edit a hotel. Mounted only while open. `hotels` are the known ones, to catch duplicates early. */
const HotelDialog = ({ hotel, hotels = [], config, onClose, onSaved }) => {
  const [name, setName] = useState(hotel?.name || "");
  const [address, setAddress] = useState(hotel?.address || "");
  const [locationUrl, setLocationUrl] = useState(hotel?.locationUrl || "");
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    const next = {};
    const key = normaliseHotelName(name);
    if (key.length < 2) next.name = "Enter the hotel name";
    else if (hotels.some((h) => h._id !== hotel?._id && normaliseHotelName(h.name) === key)) next.name = DUPLICATE;
    if (!address.trim()) next.address = "Enter the address";
    if (locationUrl.trim() && !isWebLink(locationUrl)) next.locationUrl = "Paste a link that starts with http or https";
    setErrors(next);
    if (Object.keys(next).length) return;

    setBusy(true);
    try {
      await saveHotel(
        hotel?._id,
        { name: name.trim().replace(/\s+/g, " "), address: address.trim(), locationUrl: locationUrl.trim() },
        config,
      );
      toast.success(hotel ? "Hotel updated" : "Hotel added");
      onSaved();
      onClose();
    } catch (err) {
      if (err.response?.data?.code === "DUPLICATE") setErrors({ name: DUPLICATE });
      else toast.error(errorMessage(err, "Failed to save the hotel."));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open dismissable={false} onClose={onClose} title={hotel ? "Edit hotel" : "Add hotel"} width={520}>
      <form onSubmit={onSubmit} noValidate>
        <TextField label="Hotel name" required autoFocus maxLength={120} value={name} onChange={setName} error={errors.name} />
        <TextAreaField label="Address" required maxLength={500} value={address} onChange={setAddress} error={errors.address} />
        <TextField
          label="Location link"
          type="url"
          value={locationUrl}
          onChange={setLocationUrl}
          placeholder="https://maps.app.goo.gl/…"
          error={errors.locationUrl}
        />
        <FormActions onCancel={onClose} submitLabel={hotel ? "Save changes" : "Add hotel"} busy={busy} />
      </form>
    </Dialog>
  );
};

export default HotelDialog;
