import React, { useState } from "react";
import { useSelector } from "react-redux";
import axiosClient from "@/api/axiosClient";
import { Dialog, FormActions, PasswordField } from "@/Components/FormKit";
import { toast } from "@/Components/AdminKit/toast";
import { userName } from "./userListUtils";

const MIN_LENGTH = 6;

/** Mounted only while open, so the fields always start empty. */
const ResetPasswordDialog = ({ target, onClose }) => {
  const token = useSelector((s) => s.user.value?.access_token);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const name = userName(target) || target.email_data?.email_id || "this user";

  const onSubmit = async (e) => {
    e.preventDefault();
    const next = {};
    if (password.length < MIN_LENGTH) next.password = `Use at least ${MIN_LENGTH} characters`;
    if (confirm !== password) next.confirm = "The two passwords do not match";
    setErrors(next);
    if (Object.keys(next).length) return;

    setBusy(true);
    try {
      await axiosClient.patch(`user/${target._id}`, { password }, { headers: { Authorization: token } });
      toast.success(`Password reset for ${name}`);
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to reset the password");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open onClose={onClose} title="Reset password" width={440}>
      <form onSubmit={onSubmit} noValidate>
        <p className="ak-confirm-text">Set a new password for {name} and share it with them.</p>
        <PasswordField label="New password" required value={password} onChange={setPassword} error={errors.password} />
        <PasswordField label="Confirm password" required value={confirm} onChange={setConfirm} error={errors.confirm} />
        <FormActions onCancel={onClose} submitLabel="Reset password" busy={busy} />
      </form>
    </Dialog>
  );
};

export default ResetPasswordDialog;
