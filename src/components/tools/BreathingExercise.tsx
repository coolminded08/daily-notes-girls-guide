"use client";

import { useEffect, useState } from "react";

const PHASES = [
  { label: "Breathe in gently", seconds: 4 },
  { label: "Hold softly", seconds: 4 },
  { label: "Breathe out slowly", seconds: 4 },
  { label: "Rest", seconds: 4 },
] as const;

export function BreathingExercise() {
  const [running, setRunning] = useState(false);
  const [phaseIndex, setPhaseIndex] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState<number>(PHASES[0].seconds);

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev > 1) return prev - 1;
        const nextIdx = (phaseIndex + 1) % PHASES.length;
        setPhaseIndex(nextIdx);
        return PHASES[nextIdx]?.seconds ?? 4;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [running, phaseIndex]);

  const currentPhase = PHASES[phaseIndex] ?? PHASES[0];

  function toggle() {
    if (running) {
      setRunning(false);
    } else {
      setPhaseIndex(0);
      setSecondsLeft(PHASES[0].seconds);
      setRunning(true);
    }
  }

  return (
    <section className="space-y-4 rounded-xl border border-teal-200 bg-teal-50 p-6 text-center">
      <h2 className="text-lg font-semibold text-teal-950">
        1-Minute Calm Breathing (4–4–4–4)
      </h2>
      <p className="text-sm text-teal-900">
        {running ? currentPhase.label : "Press start for a slow, steady breathing pace."}
      </p>
      <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full border-4 border-teal-700 bg-white text-3xl font-bold text-teal-900">
        {running ? secondsLeft : "4"}
      </div>
      <div className="flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={toggle}
          className="inline-flex min-h-[44px] items-center rounded-lg bg-teal-800 px-5 text-sm font-semibold text-white hover:bg-teal-900"
        >
          {running ? "Pause" : "Start Breathing"}
        </button>
        <a
          href="tel:14416"
          className="inline-flex min-h-[44px] items-center rounded-lg border border-teal-700 bg-white px-5 text-sm font-semibold text-teal-900 hover:bg-teal-100"
        >
          Call Tele-MANAS (14416)
        </a>
      </div>
    </section>
  );
}
