import type { Messages } from "@/i18n/get-messages";

interface ServiceHoursNoticeProps {
  messages: Messages;
}

export function ServiceHoursNotice({ messages }: ServiceHoursNoticeProps) {
  return (
    <div
      role="status"
      className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm leading-relaxed text-amber-950"
    >
      <p className="font-medium">{messages.serviceHours.unconfigured}</p>
      <p className="mt-0.5 text-amber-900">{messages.serviceHours.noReplyPromise}</p>
    </div>
  );
}
