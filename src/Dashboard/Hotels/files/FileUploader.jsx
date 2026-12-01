import React, { useState } from "react";
import { Upload } from "lucide-react";
import { toast } from "@/Components/AdminKit/toast";
import { acceptFor, checkFile, errorMessage } from "../hotelRules";
import { uploadHotelFile } from "./uploadHotelFile";

/**
 * Pick and upload files one by one. `onUploaded(meta)` runs only after a file is safely stored,
 * so a failed upload never ends up on a record. `onBusyChange` lets the form block Save.
 */
const FileUploader = ({ kind, label, config, onUploaded, onBusyChange, disabled }) => {
  const [status, setStatus] = useState("");

  const onChange = async (event) => {
    const files = [...event.target.files];
    event.target.value = "";
    if (!files.length) return;
    onBusyChange?.(true);
    for (const file of files) {
      const problem = checkFile(file, kind);
      if (problem) {
        toast.error(problem);
        continue;
      }
      try {
        setStatus(`Uploading ${file.name}…`);
        const meta = await uploadHotelFile({
          file,
          kind,
          config,
          onProgress: (percent) => setStatus(`Uploading ${file.name} ${percent}%`),
        });
        await onUploaded(meta);
      } catch (err) {
        toast.error(errorMessage(err, `Could not upload ${file.name}.`));
      }
    }
    setStatus("");
    onBusyChange?.(false);
  };

  const busy = Boolean(status);

  return (
    <label className={`pk-btn ht-upload${busy ? " is-busy" : ""}`}>
      <Upload size={14} aria-hidden="true" />
      <span aria-live="polite">{status || label}</span>
      <input type="file" multiple accept={acceptFor(kind)} disabled={disabled || busy} onChange={onChange} />
    </label>
  );
};

export default FileUploader;
