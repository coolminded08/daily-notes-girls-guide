import { HELPLINES } from "@/config/helplines";
import type { Messages } from "@/i18n/get-messages";

interface HelplineListProps {
  messages: Messages;
  compact?: boolean;
}

export function HelplineList({ messages, compact = false }: HelplineListProps) {
  return (
    <ul className={compact ? "grid gap-3 sm:grid-cols-2" : "grid gap-4 sm:grid-cols-2"}>
      {HELPLINES.map((helpline) => {
        const copy = messages.helplines.items[helpline.id];
        return (
          <li
            key={helpline.id}
            className="flex flex-col justify-between rounded-xl border border-stone-200 bg-white p-4 shadow-xs"
          >
            <div>
              <div className="flex items-start justify-between gap-3">
                <h3 className="text-base font-semibold text-stone-900">
                  {copy.title}
                </h3>
                <span className="shrink-0 rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-medium text-teal-900">
                  {messages.helplines.alwaysOpen}
                </span>
              </div>
              <p className="mt-1.5 text-sm leading-relaxed text-stone-700">
                {copy.description}
              </p>
            </div>
            <div className="mt-4">
              <a
                href={helpline.telHref}
                className="inline-flex min-h-[44px] w-full items-center justify-center rounded-lg bg-teal-800 px-4 py-2 text-base font-semibold text-white transition-colors hover:bg-teal-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-900"
              >
                {messages.helplines.callAction} {helpline.number}
              </a>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
