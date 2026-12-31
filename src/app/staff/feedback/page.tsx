import { getStaffSession, staffPostgrestFetch } from "@/lib/auth/staff-auth";

interface FeedbackRow {
  id: string;
  category: string;
  rating: number | null;
  message: string;
  locale: string;
  created_at: string;
}

export default async function StaffFeedbackPage() {
  const session = await getStaffSession();

  if (!session || session.aal !== "aal2") {
    return (
      <div className="rounded-xl border border-amber-300 bg-amber-50 p-6 text-sm text-amber-950">
        Sign in with MFA (<code>aal2</code>) as an <strong>admin</strong> or{" "}
        <strong>safeguarding_lead</strong> to view submitted feedback.
      </div>
    );
  }

  let rows: FeedbackRow[] = [];
  let error: string | null = null;
  try {
    rows = await staffPostgrestFetch<FeedbackRow[]>(
      "feedback?order=created_at.desc&limit=200&select=id,category,rating,message,locale,created_at",
      session.accessToken,
    );
  } catch {
    error = "Feedback inbox is restricted to admin and safeguarding_lead (aal2).";
  }

  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-bold text-stone-900">Feedback Inbox</h1>
        <p className="text-sm text-stone-600">
          Anonymous website feedback submitted from <code>/feedback</code>. No IP, name,
          or email is collected.
        </p>
      </header>

      {error ? (
        <p className="text-sm text-amber-900">{error}</p>
      ) : rows.length === 0 ? (
        <div className="rounded-xl border border-stone-200 bg-white p-6 text-sm text-stone-600">
          No feedback submitted yet.
        </div>
      ) : (
        <ul className="space-y-3">
          {rows.map((row) => (
            <li
              key={row.id}
              className="rounded-xl border border-stone-200 bg-white p-5 text-sm space-y-2"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-semibold text-teal-900">
                    {row.category.replaceAll("_", " ")}
                  </span>
                  {row.rating !== null && (
                    <span className="rounded-full bg-stone-100 px-2.5 py-0.5 text-xs font-medium text-stone-800">
                      Rating: {row.rating}/5
                    </span>
                  )}
                  <span className="text-xs text-stone-500">[{row.locale}]</span>
                </div>
                <span className="text-xs text-stone-500">
                  {new Date(row.created_at).toLocaleString()}
                </span>
              </div>
              <p className="whitespace-pre-wrap text-stone-900 leading-relaxed">
                {row.message}
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
