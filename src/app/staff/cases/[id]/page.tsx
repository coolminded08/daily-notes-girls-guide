import Link from "next/link";
import { getStaffSession, staffPostgrestFetch } from "@/lib/auth/staff-auth";
import { getServerEnv } from "@/config/env";
import { decryptCaseMessage, pgByteaToBuffer } from "@/lib/crypto/case-cipher";

interface CaseMessageRow {
  id: string;
  case_id: string;
  sender_type: string;
  ciphertext: string;
  iv: string;
  key_version: number;
  created_at: string;
}

export default async function StaffCaseDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await getStaffSession();

  if (!session || session.aal !== "aal2") {
    return (
      <div className="rounded-xl border border-amber-300 bg-amber-50 p-6 text-sm text-amber-950">
        MFA (<code>aal2</code>) staff session required.{" "}
        <Link href="/staff/login" className="font-semibold underline">
          Sign in
        </Link>
      </div>
    );
  }

  let messages: Array<{ id: string; sender: string; body: string; createdAt: string }> = [];
  let error: string | null = null;

  try {
    const rows = await staffPostgrestFetch<CaseMessageRow[]>(
      `case_messages?case_id=eq.${encodeURIComponent(id)}&order=created_at.asc&select=id,case_id,sender_type,ciphertext,iv,key_version,created_at`,
      session.accessToken,
    );
    const env = getServerEnv();
    const ring = {
      activeVersion: env.CASE_ENCRYPTION_KEY_VERSION,
      activeKeyBase64: env.CASE_ENCRYPTION_KEY,
      previousKeys: env.CASE_ENCRYPTION_PREVIOUS_KEYS,
    };
    messages = rows.map((r) => ({
      id: r.id,
      sender: r.sender_type,
      body: decryptCaseMessage(
        {
          ciphertext: pgByteaToBuffer(r.ciphertext),
          iv: pgByteaToBuffer(r.iv),
          keyVersion: r.key_version,
        },
        { caseId: r.case_id, messageId: r.id },
        ring,
      ),
      createdAt: r.created_at,
    }));
  } catch {
    error = "Access denied or case not found.";
  }

  return (
    <div className="max-w-3xl space-y-6">
      <Link href="/staff/cases" className="text-sm font-medium text-teal-800 hover:underline">
        ← Back to Queue
      </Link>
      <h1 className="text-2xl font-bold text-stone-900">Case Thread</h1>
      {error ? (
        <p className="text-sm text-rose-700">{error}</p>
      ) : (
        <ul className="space-y-3">
          {messages.map((m) => (
            <li key={m.id} className="rounded-xl border border-stone-200 bg-white p-4 text-sm">
              <p className="mb-1 text-xs font-semibold text-stone-600">
                {m.sender} · {new Date(m.createdAt).toLocaleString()}
              </p>
              <p className="whitespace-pre-wrap text-stone-900">{m.body}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
