// When a pickup window can still be booked. The website uses it to grey out
// windows, and the server enforces the same rule.
//
// Same-day pickups need SAME_DAY_NOTICE_MINUTES' notice: a window can be
// booked today only if it starts at least that long from now (Eastern time,
// where Skoopar operates).

export const PICKUP_TIME_ZONE = "America/New_York";
export const SAME_DAY_NOTICE_MINUTES = 120;

/** Today's date (YYYY-MM-DD) and minutes after midnight, in Eastern time. */
export function easternNow(d = new Date()): { date: string; minutes: number } {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-CA", {
    timeZone: PICKUP_TIME_ZONE, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
  }).formatToParts(d).map((x) => [x.type, x.value]));
  return { date: `${p.year}-${p.month}-${p.day}`, minutes: Number(p.hour) * 60 + Number(p.minute) };
}

/** "8:00 AM", "08:30", "8am" or "6 PM" → minutes after midnight; NaN if unreadable. */
export function clockMinutes(t: string): number {
  const m = t.trim().match(/^(\d{1,2})(?::(\d{2}))?\s*(AM|PM)?$/i);
  if (!m || (m[2] === undefined && !m[3])) return NaN;
  let h = Number(m[1]);
  const ap = m[3]?.toUpperCase();
  if (ap === "PM" && h !== 12) h += 12;
  if (ap === "AM" && h === 12) h = 0;
  return h * 60 + Number(m[2] ?? 0);
}

/** Start of a window like "2:00 PM – 4:00 PM" or "2pm – 4pm", in minutes; NaN if unreadable. */
export const windowStart = (w: string) => clockMinutes(w.split(/[–—-]/)[0] ?? "");

/** Whether this date + window can still be booked right now. */
export function windowBookable(date: string, window: string, now = easternNow()): boolean {
  if (date > now.date) return true;
  if (date < now.date) return false;
  const start = windowStart(window);
  return Number.isFinite(start) && start >= now.minutes + SAME_DAY_NOTICE_MINUTES;
}

/** Whether any of these windows can still be booked today. */
export const sameDayOpen = (windows: readonly string[], now = easternNow()) => windows.some((w) => windowBookable(now.date, w, now));
