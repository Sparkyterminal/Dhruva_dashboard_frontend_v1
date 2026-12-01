import React, { useCallback, useState } from "react";
import { FileText } from "lucide-react";
import { ConfirmDialog } from "@/Components/AdminKit";
import { toast } from "@/Components/AdminKit/toast";
import { EmptyState } from "@/Components/PageKit";
import { isCreator } from "@/utils/hotelAccess";
import { LoadError, Loading } from "../HotelShell";
import FileList from "../files/FileList";
import FileUploader from "../files/FileUploader";
import { addDocuments, deleteDocument, fetchDocuments } from "../hotelApi";
import { errorMessage } from "../hotelRules";
import { useLoad } from "../useLoad";

const NONE = [];

/** The hotel's own uploads plus every file attached to its meetings. */
const DocumentsTab = ({ hotelId, canEdit, user, config }) => {
  const loader = useCallback(() => fetchDocuments(hotelId, config), [hotelId, config]);
  const { data: documents, loading, error, reload } = useLoad(loader, "Failed to load documents.", NONE);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const onUploaded = async (meta) => {
    await addDocuments(hotelId, [meta], config);
    toast.success(`${meta.name} added`);
    await reload();
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteDocument(toDelete.fileId, config);
      toast.success("Document deleted");
      setToDelete(null);
      reload();
    } catch (err) {
      toast.error(errorMessage(err, "Failed to delete the document."));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="ht-body">
      {canEdit ? (
        <div className="ht-bar">
          <FileUploader kind="DOCUMENT" label="Upload documents" config={config} onUploaded={onUploaded} />
        </div>
      ) : null}

      {error ? (
        <LoadError message={error} onRetry={reload} />
      ) : loading && !documents.length ? (
        <Loading />
      ) : !documents.length ? (
        <EmptyState icon={<FileText size={26} aria-hidden="true" />} title="No documents yet" />
      ) : (
        <FileList
          files={documents}
          config={config}
          note={(f) => (f.source === "MEETING" ? `From meeting: ${f.meetingTitle}` : null)}
          canRemove={(f) => canEdit && f.source !== "MEETING" && isCreator({ createdBy: f.uploadedBy }, user)}
          onRemove={setToDelete}
        />
      )}

      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Delete document"
        message={`Delete ${toDelete?.name || "this document"}? This cannot be undone.`}
        busy={deleting}
        onConfirm={handleDelete}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
};

export default DocumentsTab;
