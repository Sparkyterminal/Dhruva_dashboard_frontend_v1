import React, { useCallback, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ExternalLink, Pencil, Trash2 } from "lucide-react";
import { ConfirmDialog } from "@/Components/AdminKit";
import { toast } from "@/Components/AdminKit/toast";
import { ScrollTabs } from "@/Components/PageKit";
import { isCreator } from "@/utils/hotelAccess";
import { HotelShell, LoadError, Loading } from "../HotelShell";
import { deleteHotel, fetchHotel } from "../hotelApi";
import { errorMessage, isWebLink } from "../hotelRules";
import HotelDialog from "../list/HotelDialog";
import { useAuthConfig } from "../useAuthConfig";
import { useHotelAccess } from "../useHotelAccess";
import { useLoad } from "../useLoad";
import ContactsTab from "./ContactsTab";
import DocumentsTab from "./DocumentsTab";
import NotesTab from "./NotesTab";

const HotelDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, config } = useAuthConfig();
  const canEdit = useHotelAccess() === "MEMBER";
  const loader = useCallback(() => fetchHotel(id, config), [id, config]);
  const { data: hotel, error, reload } = useLoad(loader, "Failed to load the hotel.", null);
  const [tab, setTab] = useState("contacts");
  const [editing, setEditing] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteHotel(id, config);
      navigate("/user/hotels", { replace: true });
    } catch (err) {
      toast.error(errorMessage(err, "Failed to delete the hotel."));
      setConfirming(false);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <HotelShell
      title={hotel?.name || "Hotel"}
      subtitle={hotel?.address}
      backTo="/user/hotels"
      backLabel="Back to hotels"
      actions={
        hotel ? (
          <>
            {isWebLink(hotel.locationUrl) ? (
              <a className="pk-cta is-ghost" href={hotel.locationUrl} target="_blank" rel="noreferrer">
                <ExternalLink size={16} aria-hidden="true" /> Location
              </a>
            ) : null}
            {canEdit ? (
              <button type="button" className="pk-cta" onClick={() => setEditing(true)}>
                <Pencil size={16} aria-hidden="true" /> Edit
              </button>
            ) : null}
            {canEdit && isCreator(hotel, user) ? (
              <button type="button" className="pk-cta is-ghost" onClick={() => setConfirming(true)}>
                <Trash2 size={16} aria-hidden="true" /> Delete
              </button>
            ) : null}
          </>
        ) : null
      }
    >
      <section className="pk-panel">
        {error ? (
          <LoadError message={error} onRetry={reload} />
        ) : !hotel ? (
          <Loading />
        ) : (
          <ScrollTabs
            activeKey={tab}
            onChange={setTab}
            ariaLabel="Hotel sections"
            items={[
              {
                key: "contacts",
                label: "Contacts",
                children: (
                  <ContactsTab hotel={hotel} canEdit={canEdit} user={user} config={config} onChanged={reload} />
                ),
              },
              {
                key: "documents",
                label: "Documents",
                children: <DocumentsTab hotelId={id} canEdit={canEdit} user={user} config={config} />,
              },
              {
                key: "notes",
                label: "Notes",
                children: <NotesTab hotelId={id} canEdit={canEdit} user={user} config={config} />,
              },
            ]}
          />
        )}
      </section>

      {editing ? (
        <HotelDialog hotel={hotel} config={config} onClose={() => setEditing(false)} onSaved={reload} />
      ) : null}
      <ConfirmDialog
        open={confirming}
        title="Delete hotel"
        message={`Delete ${hotel?.name}? Its contacts, documents and notes go with it.`}
        busy={deleting}
        onConfirm={handleDelete}
        onCancel={() => setConfirming(false)}
      />
    </HotelShell>
  );
};

export default HotelDetailPage;
