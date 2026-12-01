import axiosClient from "@/api/axiosClient";
import { toast } from "@/Components/AdminKit/toast";
import { errorMessage } from "../hotelRules";

/**
 * Uploads one file straight to the private bucket and returns the metadata to save on a record.
 * The storage request carries no Authorization header on purpose.
 */
export const uploadHotelFile = async ({ file, kind, config, onProgress }) => {
  const contentType = file.type || "application/octet-stream";
  const { data } = await axiosClient.post(
    "hotel/uploads/presign",
    { fileName: file.name, contentType, size: file.size, kind },
    config,
  );
  await axiosClient.put(data.uploadUrl, file, {
    headers: { "Content-Type": contentType },
    onUploadProgress: (e) => {
      if (e.total) onProgress?.(Math.round((e.loaded / e.total) * 100));
    },
  });
  return { key: data.key, name: file.name, size: file.size, contentType, kind };
};

/** Opens a stored file in a new tab (opened first, so pop-up blockers allow it). */
export const openHotelFile = async ({ key, config }) => {
  const tab = window.open("", "_blank");
  try {
    const { data } = await axiosClient.get("hotel/uploads/url", { ...config, params: { key } });
    if (!data?.url) throw new Error("No link");
    if (tab) tab.location.href = data.url;
    else window.location.href = data.url;
  } catch (err) {
    tab?.close();
    toast.error(errorMessage(err, "Could not open the file. Please try again."));
  }
};
