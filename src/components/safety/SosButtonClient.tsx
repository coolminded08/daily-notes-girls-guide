"use client";

import { useState } from "react";
import { sendSosAlertAction } from "@/actions/sos";

interface GpsCoords {
  latitude: number;
  longitude: number;
  accuracyMeters: number;
}

function detectPlatformSource(): "web" | "apk" {
  if (typeof window === "undefined") return "web";
  const win = window as unknown as Record<string, unknown>;
  // Detects Capacitor / Android WebView APK wrappers automatically
  if (win.Capacitor || win.AndroidBridge) {
    return "apk";
  }
  const ua = navigator.userAgent.toLowerCase();
  if (ua.includes("; wv)") || ua.includes("daily-notes-apk")) {
    return "apk";
  }
  return "web";
}

export function SosButtonClient() {
  const [message, setMessage] = useState("SOS — I need urgent help right now.");
  const [district, setDistrict] = useState("");
  const [includeLocation, setIncludeLocation] = useState(true);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<{
    ok: boolean;
    text: string;
    officerCount?: number;
  } | null>(null);

  function getOneShotLocation(): Promise<GpsCoords | null> {
    return new Promise((resolve) => {
      if (!includeLocation || typeof navigator === "undefined" || !navigator.geolocation) {
        resolve(null);
        return;
      }
      navigator.geolocation.getCurrentPosition(
        (pos) =>
          resolve({
            latitude: pos.coords.latitude,
            longitude: pos.coords.longitude,
            accuracyMeters: Math.round(pos.coords.accuracy),
          }),
        () => resolve(null),
        { enableHighAccuracy: true, timeout: 7000, maximumAge: 0 },
      );
    });
  }

  async function handleSendSos() {
    setBusy(true);
    setStatus(null);
    const coords = await getOneShotLocation();
    const source = detectPlatformSource();

    const res = await sendSosAlertAction({
      message: message.trim() || "SOS — I need urgent help right now.",
      ...(district.trim() ? { district: district.trim() } : {}),
      ...(coords
        ? {
            latitude: coords.latitude,
            longitude: coords.longitude,
            accuracyMeters: coords.accuracyMeters,
          }
        : {}),
      source,
    });

    setBusy(false);
    if (!res.ok) {
      setStatus({ ok: false, text: res.error });
    } else {
      setStatus({
        ok: true,
        officerCount: res.officerCount,
        text: `SOS alert recorded (${source.toUpperCase()}) for Admin, Safeguarding Lead, and ${res.officerCount} nearest district police officer(s)${coords ? " with your GPS location" : ""}. In immediate danger, ALSO call 112 right now!`,
      });
    }
  }

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-rose-300 bg-rose-50 p-4 text-sm text-rose-950">
        <strong>Immediate emergency?</strong> Call{" "}
        <a href="tel:112" className="font-bold underline">
          112
        </a>
        ,{" "}
        <a href="tel:181" className="font-bold underline">
          181
        </a>
        , or{" "}
        <a href="tel:1098" className="font-bold underline">
          1098
        </a>{" "}
        directly. This development prototype stores SOS alerts in the database — real
        live SMS/push dispatch requires an external emergency provider (OQ-06).
      </div>

      <section className="space-y-4 rounded-2xl border border-stone-200 bg-white p-6 shadow-xs">
        <label className="flex flex-col gap-1 text-sm font-medium text-stone-800">
          <span>Emergency Message</span>
          <textarea
            rows={3}
            maxLength={1000}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="rounded-lg border border-stone-300 p-3 text-sm"
          />
        </label>

        <label className="flex flex-col gap-1 text-sm font-medium text-stone-800">
          <span>District / City (helps route to local police officers)</span>
          <input
            type="text"
            maxLength={64}
            value={district}
            onChange={(e) => setDistrict(e.target.value)}
            placeholder="e.g. Srinagar"
            className="min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm"
          />
        </label>

        <label className="flex items-start gap-3 rounded-lg border border-stone-200 bg-stone-50 p-3 text-sm text-stone-800">
          <input
            type="checkbox"
            checked={includeLocation}
            onChange={(e) => setIncludeLocation(e.target.checked)}
            className="mt-1 h-4 w-4"
          />
          <span>
            <strong>Share my current GPS location once</strong> (one-shot only — no
            background tracking). Works on both Web browsers and Android APK wrappers.
          </span>
        </label>

        <div className="flex flex-wrap gap-3 pt-1">
          <button
            type="button"
            disabled={busy}
            onClick={handleSendSos}
            className="inline-flex min-h-[56px] flex-1 items-center justify-center rounded-xl bg-rose-700 px-8 text-base font-bold text-white shadow-sm transition-colors hover:bg-rose-800 disabled:opacity-60"
          >
            {busy ? "Sending SOS & getting GPS…" : "SEND SOS ALERT NOW"}
          </button>
          <a
            href="tel:112"
            className="inline-flex min-h-[56px] items-center justify-center rounded-xl border-2 border-rose-700 bg-white px-6 text-base font-bold text-rose-800 hover:bg-rose-50"
          >
            Call 112
          </a>
        </div>

        {status && (
          <div
            role="status"
            className={`rounded-xl border p-4 text-sm font-medium ${
              status.ok
                ? "border-teal-300 bg-teal-50 text-teal-950"
                : "border-rose-300 bg-rose-50 text-rose-950"
            }`}
          >
            {status.text}
          </div>
        )}
      </section>
    </div>
  );
}
