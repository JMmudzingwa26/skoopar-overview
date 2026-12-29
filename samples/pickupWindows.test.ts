import { describe, it, expect } from "vitest";
import { clockMinutes, easternNow, sameDayOpen, windowBookable } from "./pickupWindows";

const WEB = ["8:00 AM – 10:00 AM", "10:00 AM – 12:00 PM", "12:00 PM – 2:00 PM", "2:00 PM – 4:00 PM", "4:00 PM – 6:00 PM", "6:00 PM – 8:00 PM"];

describe("pickup windows", () => {
  it("reads both window formats", () => {
    expect(clockMinutes("8:00 AM")).toBe(480);
    expect(clockMinutes("6pm")).toBe(1080);
    expect(clockMinutes("12 PM")).toBe(720);
    expect(clockMinutes("8")).toBeNaN();
  });
  it("needs 2 hours' notice today, none for future days", () => {
    const now = { date: "2026-10-14", minutes: 10 * 60 + 30 }; // 10:30 AM
    expect(windowBookable("2026-10-14", "12:00 PM – 2:00 PM", now)).toBe(false); // starts in 1.5 h
    expect(windowBookable("2026-10-14", "2pm – 4pm", now)).toBe(true);
    expect(windowBookable("2026-10-15", "8am – 10am", now)).toBe(true);
    expect(windowBookable("2026-10-13", "6pm – 8pm", now)).toBe(false);
  });
  it("closes same-day booking once the last window is under 2 hours away", () => {
    expect(sameDayOpen(WEB, { date: "2026-10-14", minutes: 16 * 60 })).toBe(true); // 4:00 PM → 6–8 PM still open
    expect(sameDayOpen(WEB, { date: "2026-10-14", minutes: 16 * 60 + 1 })).toBe(false);
  });
  it("uses Eastern time", () => {
    expect(easternNow(new Date("2026-10-14T03:30:00Z"))).toEqual({ date: "2026-10-13", minutes: 23 * 60 + 30 });
  });
});
