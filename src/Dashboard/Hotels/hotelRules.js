// Mirrors docs/api/hotel/HOTEL_BACKEND.md. The server enforces these; this gives early, friendly checks.

export const normaliseHotelName = (name) => String(name || "").trim().replace(/\s+/g, " ").toLowerCase();

export const isWebLink = (value) => /^https?:\/\/\S+$/i.test(String(value || "").trim());

const MB = 1024 * 1024;

export const FILE_KINDS = {
  DOCUMENT: {
    label: "Document",
    maxMB: 20,
    extensions: ["pdf", "doc", "docx", "xls", "xlsx", "ppt", "pptx", "csv", "txt", "jpg", "jpeg", "png", "webp"],
  },
  TRANSCRIPT: { label: "Transcription file", maxMB: 20, extensions: ["txt", "pdf", "doc", "docx", "vtt", "srt"] },
  AUDIO: { label: "Audio", maxMB: 200, extensions: ["mp3", "m4a", "wav", "aac", "ogg"] },
};

/** `accept` attribute for a file input. */
export const acceptFor = (kind) => FILE_KINDS[kind].extensions.map((e) => `.${e}`).join(",");

/** Why this file cannot be uploaded as `kind`, or null when it can. */
export const checkFile = (file, kind) => {
  const rule = FILE_KINDS[kind];
  const name = String(file?.name || "");
  const extension = name.includes(".") ? name.split(".").pop().toLowerCase() : "";
  if (!rule.extensions.includes(extension)) {
    return `${name || "This file"}: allowed types are ${rule.extensions.join(", ")}.`;
  }
  if (!file.size) return `${name}: the file is empty.`;
  if (file.size > rule.maxMB * MB) return `${name}: larger than ${rule.maxMB} MB.`;
  return null;
};

export const formatSize = (bytes) => {
  const size = Number(bytes) || 0;
  return size >= MB ? `${(size / MB).toFixed(1)} MB` : `${Math.max(1, Math.round(size / 1024))} KB`;
};

/** The server's message when it sent one; a clear text when access was removed. */
export const errorMessage = (err, fallback) => {
  if (err?.response?.data?.message) return err.response.data.message;
  if (err?.response?.status === 403) return "You no longer have access to Hotels.";
  return fallback;
};
