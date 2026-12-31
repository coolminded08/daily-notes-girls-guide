"use client";

import { useEffect, useState } from "react";

const TIMEZONE_STORAGE_KEY = "dn_admin_tz";

const COUNTRY_TIMEZONES = [
  { label: "India (IST)", tz: "Asia/Kolkata" },
  { label: "Pakistan (PKT)", tz: "Asia/Karachi" },
  { label: "UAE (GST)", tz: "Asia/Dubai" },
  { label: "Saudi Arabia (AST)", tz: "Asia/Riyadh" },
  { label: "UK (GMT/BST)", tz: "Europe/London" },
  { label: "USA — New York (ET)", tz: "America/New_York" },
  { label: "USA — Los Angeles (PT)", tz: "America/Los_Angeles" },
  { label: "Singapore (SGT)", tz: "Asia/Singapore" },
  { label: "Australia — Sydney (AET)", tz: "Australia/Sydney" },
  { label: "UTC", tz: "UTC" },
] as const;

export function AdminLiveClock() {
  const [timezone, setTimezone] = useState<string>("Asia/Kolkata");
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(TIMEZONE_STORAGE_KEY);
      if (saved && COUNTRY_TIMEZONES.some((item) => item.tz === saved)) {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setTimezone(saved);
      }
    } catch {
      // Ignore storage access errors
    }

    setNow(new Date());
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  function handleChange(nextTz: string) {
    setTimezone(nextTz);
    try {
      window.localStorage.setItem(TIMEZONE_STORAGE_KEY, nextTz);
    } catch {
      // Ignore storage access errors
    }
  }

  const formattedDate = now
    ? new Intl.DateTimeFormat("en-IN", {
        timeZone: timezone,
        weekday: "short",
        day: "2-digit",
        month: "short",
        year: "numeric",
      }).format(now)
    : "—";

  const formattedTime = now
    ? new Intl.DateTimeFormat("en-IN", {
        timeZone: timezone,
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: true,
      }).format(now)
    : "--:--:--";

  return (
    <div className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-2 py-1 sm:gap-2 sm:px-2.5">
      <div className="flex flex-col text-end leading-tight">
        <span className="font-mono text-[11px] font-bold tabular-nums text-slate-900 sm:text-xs">
          {formattedTime}
        </span>
        <span className="hidden text-[10px] font-medium text-slate-500 sm:block">
          {formattedDate}
        </span>
      </div>
      <select
        aria-label="Select country timezone"
        value={timezone}
        onChange={(e) => handleChange(e.target.value)}
        className="h-7 max-w-[96px] rounded-lg border border-slate-200 bg-white px-1.5 text-[10px] font-medium text-slate-700 focus:border-teal-600 focus:outline-none focus:ring-1 focus:ring-teal-600/30 sm:max-w-none sm:px-2 sm:text-[11px]"
      >
        {COUNTRY_TIMEZONES.map((item) => (
          <option key={item.tz} value={item.tz}>
            {item.label}
          </option>
        ))}
      </select>
    </div>
  );
}
