import Link from "next/link";
import type { Locale } from "@/i18n/config";
import type { Messages } from "@/i18n/get-messages";
import { QuickExitButton } from "./QuickExitButton";

interface PersistentHelpBarProps {
  locale: Locale;
  messages: Messages;
}

export function PersistentHelpBar({ locale, messages }: PersistentHelpBarProps) {
  return (
    <div className="sticky top-0 z-40 border-b border-stone-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-2 px-4 py-2">
        <div className="flex min-w-0 items-center gap-2">
          <Link
            href={`/${locale}/help-now`}
            className="inline-flex min-h-[44px] items-center rounded-lg bg-teal-800 px-3.5 py-2 text-sm font-semibold text-white transition-colors hover:bg-teal-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-900"
          >
            {messages.app.helpNowShort}
          </Link>
          <a
            href="tel:112"
            className="inline-flex min-h-[44px] items-center rounded-lg border border-stone-300 bg-stone-50 px-3 py-2 text-sm font-semibold text-stone-900 transition-colors hover:bg-stone-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-900"
          >
            112
          </a>
          <Link
            href={`/${locale}/sos`}
            className="inline-flex min-h-[44px] items-center rounded-lg bg-rose-700 px-3.5 py-2 text-sm font-bold text-white transition-colors hover:bg-rose-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-900"
          >
            SOS
          </Link>
        </div>
        <QuickExitButton
          label={messages.app.quickExit}
          ariaLabel={messages.app.quickExitAria}
        />
      </div>
    </div>
  );
}
