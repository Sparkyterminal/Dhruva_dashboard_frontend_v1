import React, { useState } from "react";
import { Mail, Pencil, Phone, Plus, Trash2, Users } from "lucide-react";
import { ConfirmDialog } from "@/Components/AdminKit";
import { toast } from "@/Components/AdminKit/toast";
import { EmptyState } from "@/Components/PageKit";
import { isCreator } from "@/utils/hotelAccess";
import { deleteContact } from "../hotelApi";
import { errorMessage } from "../hotelRules";
import ContactDialog from "./ContactDialog";

/** Any member adds and edits; only the person who added a contact can delete it. */
const ContactsTab = ({ hotel, canEdit, user, config, onChanged }) => {
  const contacts = hotel.contacts || [];
  const [editing, setEditing] = useState(null); // {} for a new contact
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteContact(toDelete._id, config);
      toast.success("Contact deleted");
      setToDelete(null);
      onChanged();
    } catch (err) {
      toast.error(errorMessage(err, "Failed to delete the contact."));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="ht-body">
      {canEdit ? (
        <div className="ht-bar">
          <button type="button" className="pk-btn is-solid" onClick={() => setEditing({})}>
            <Plus size={14} aria-hidden="true" /> Add contact
          </button>
        </div>
      ) : null}

      {!contacts.length ? (
        <EmptyState icon={<Users size={26} aria-hidden="true" />} title="No contacts yet" />
      ) : (
        <ul className="ht-list">
          {contacts.map((c) => (
            <li key={c._id} className="ht-item">
              <div className="ht-item-main">
                <strong>{c.name}</strong>
                {c.designation ? <span>{c.designation}</span> : null}
                {c.phone ? (
                  <a className="ht-link" href={`tel:${c.phone}`}>
                    <Phone size={13} aria-hidden="true" /> {c.phone}
                  </a>
                ) : null}
                {c.email ? (
                  <a className="ht-link" href={`mailto:${c.email}`}>
                    <Mail size={13} aria-hidden="true" /> {c.email}
                  </a>
                ) : null}
                {c.createdBy?.name ? <span>Added by {c.createdBy.name}</span> : null}
              </div>
              {canEdit ? (
                <div className="pk-actions">
                  <button type="button" className="pk-btn" onClick={() => setEditing(c)}>
                    <Pencil size={13} aria-hidden="true" /> Edit
                  </button>
                  {isCreator(c, user) ? (
                    <button
                      type="button"
                      className="pk-btn is-danger is-icon"
                      aria-label={`Delete ${c.name}`}
                      onClick={() => setToDelete(c)}
                    >
                      <Trash2 size={14} aria-hidden="true" />
                    </button>
                  ) : null}
                </div>
              ) : null}
            </li>
          ))}
        </ul>
      )}

      {editing ? (
        <ContactDialog
          hotelId={hotel._id}
          contact={editing._id ? editing : null}
          config={config}
          onClose={() => setEditing(null)}
          onSaved={onChanged}
        />
      ) : null}
      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Delete contact"
        message={`Delete ${toDelete?.name || "this contact"}? This cannot be undone.`}
        busy={deleting}
        onConfirm={handleDelete}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
};

export default ContactsTab;
