import React from "react";
import { FileAudio, FileText, Trash2 } from "lucide-react";
import { formatDateTime } from "../calendar/calendarDates";
import { FILE_KINDS, formatSize } from "../hotelRules";
import { openHotelFile } from "./uploadHotelFile";

/**
 * Files with who added them and when. `canRemove(file)` decides whether the delete button shows;
 * `note(file)` adds a line such as the meeting a file came from.
 */
const FileList = ({ files, config, canRemove, onRemove, note }) => (
  <ul className="ht-list">
    {files.map((file) => {
      const Icon = file.kind === "AUDIO" ? FileAudio : FileText;
      return (
        <li key={file.fileId || file.key} className="ht-item">
          <div className="ht-item-main">
            <strong>
              <Icon size={14} aria-hidden="true" /> {file.name}
            </strong>
            <span>
              {[
                FILE_KINDS[file.kind]?.label,
                formatSize(file.size),
                file.uploadedBy?.name ? `added by ${file.uploadedBy.name}` : "not saved yet",
                file.uploadedAt ? formatDateTime(file.uploadedAt) : null,
              ]
                .filter(Boolean)
                .join(" · ")}
            </span>
            {note?.(file) ? <span>{note(file)}</span> : null}
          </div>
          <div className="pk-actions">
            <button type="button" className="pk-btn" onClick={() => openHotelFile({ key: file.key, config })}>
              Open
            </button>
            {canRemove?.(file) ? (
              <button
                type="button"
                className="pk-btn is-danger is-icon"
                aria-label={`Remove ${file.name}`}
                onClick={() => onRemove(file)}
              >
                <Trash2 size={14} aria-hidden="true" />
              </button>
            ) : null}
          </div>
        </li>
      );
    })}
  </ul>
);

export default FileList;
