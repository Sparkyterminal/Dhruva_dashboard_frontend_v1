// Date-times are stored in UTC and always entered and shown in India time (IST, UTC+05:30).

const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;

const shifted = (iso) => {
  const time = new Date(iso || "").getTime();
  return Number.isNaN(time) ? "" : new Date(time + IST_OFFSET_MS).toISOString();
};

/** "2027-01-10" + "00:15" (IST) → ISO string, or "" when either is missing. */
export const toStartAt = (date, time) => (date && time ? new Date(`${date}T${time}:00+05:30`).toISOString() : "");

export const dayKeyIST = (iso) => shifted(iso).slice(0, 10);

export const timeKeyIST = (iso) => shifted(iso).slice(11, 16);

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export const formatTime = (iso) => {
  const key = timeKeyIST(iso);
  if (!key) return "";
  const [hours, minutes] = key.split(":").map(Number);
  return `${hours % 12 || 12}:${String(minutes).padStart(2, "0")} ${hours < 12 ? "am" : "pm"}`;
};

/** "YYYY-MM-DD" → "10 Jan 2027". */
export const formatDay = (key) => {
  if (!key) return "";
  const [year, month, day] = key.slice(0, 10).split("-").map(Number);
  return `${day} ${MONTHS[month - 1]} ${year}`;
};

export const formatDateTime = (iso) => {
  const day = dayKeyIST(iso);
  return day ? `${formatDay(day)}, ${formatTime(iso)}` : "—";
};

/** Which day to list once a month is on screen. `monthStart` is that month's first day. */
export const dayToShow = (selected, monthStart, today) => {
  const month = monthStart.slice(0, 7);
  if (selected.startsWith(month)) return selected;
  return today.startsWith(month) ? today : monthStart;
};

/** Month choices, newest first: `ahead` months after today's down to `back` months before it. */
export const monthOptions = (today, back = 24, ahead = 12) => {
  const [year, month] = today.split("-").map(Number);
  return Array.from({ length: back + ahead + 1 }, (_, i) => {
    const index = year * 12 + (month - 1) + ahead - i;
    const y = Math.floor(index / 12);
    const m = index % 12;
    return { value: `${y}-${String(m + 1).padStart(2, "0")}`, label: `${MONTHS[m]} ${y}` };
  });
};
