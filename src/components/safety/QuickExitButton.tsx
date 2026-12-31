"use client";

import { APP_CONFIG } from "@/config/safety";

interface QuickExitButtonProps {
  label: string;
  ariaLabel: string;
  className?: string;
}

/**
 * Replaces the current history entry with a neutral site (OQ-09).
 * Plainly documented on /safety: does not erase full browser history or network logs.
 */
export function QuickExitButton({
  label,
  ariaLabel,
  className = "",
}: QuickExitButtonProps) {
  function handleExit() {
    window.location.replace(APP_CONFIG.quickExitUrl);
  }

  return (
    <button
      type="button"
      onClick={handleExit}
      aria-label={ariaLabel}
      className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg bg-rose-700 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-rose-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-900 ${className}`}
    >
      {label}
    </button>
  );
}
