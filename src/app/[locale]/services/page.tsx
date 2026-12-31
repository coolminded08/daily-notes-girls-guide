import { notFound } from "next/navigation";
import { isValidLocale } from "@/i18n/config";
import { getServerEnv } from "@/config/env";

interface PublicServiceRow {
  id: string;
  name: string;
  district: string;
  need_category: string;
  phone: string | null;
  address_public: string | null;
  verified_at: string | null;
  needs_reverification: boolean;
}

async function fetchPublicServices(district?: string, need?: string): Promise<PublicServiceRow[]> {
  try {
    const env = getServerEnv();
    const base = env.NEXT_PUBLIC_SUPABASE_URL.replace(/\/+$/, "");
    const filters: string[] = ["order=district.asc,name.asc"];
    if (district) filters.push(`district=eq.${encodeURIComponent(district)}`);
    if (need) filters.push(`need_category=eq.${encodeURIComponent(need)}`);

    const res = await fetch(`${base}/rest/v1/services_public?${filters.join("&")}`, {
      headers: {
        apikey: env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
      },
      cache: "no-store",
    });
    if (!res.ok) return [];
    return (await res.json()) as PublicServiceRow[];
  } catch {
    return [];
  }
}

export default async function ServicesPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ district?: string; need?: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) notFound();
  const { district, need } = await searchParams;
  const services = await fetchPublicServices(district, need);

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-stone-900">
          Local Services Directory
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-stone-700">
          Verified local support centres, clinics, legal aid, and One Stop Centres.
          Listings older than 90 days are clearly flagged for re-verification.
        </p>
      </header>

      <form method="GET" className="flex flex-wrap items-end gap-3 rounded-xl border border-stone-200 bg-white p-4">
        <label className="flex flex-col gap-1 text-xs font-medium text-stone-700">
          <span>District</span>
          <input
            type="text"
            name="district"
            defaultValue={district ?? ""}
            placeholder="All districts"
            className="min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm"
          />
        </label>
        <label className="flex flex-col gap-1 text-xs font-medium text-stone-700">
          <span>Category</span>
          <select
            name="need"
            defaultValue={need ?? ""}
            className="min-h-[44px] rounded-lg border border-stone-300 bg-white px-3 text-sm"
          >
            <option value="">All categories</option>
            <option value="one_stop_centre">One Stop Centre</option>
            <option value="women_doctor">Women Doctor</option>
            <option value="clinic">Clinic</option>
            <option value="cwc">Child Welfare Committee (CWC)</option>
            <option value="legal_aid">Legal Aid</option>
            <option value="mental_health">Mental Health</option>
            <option value="police">Police</option>
          </select>
        </label>
        <button
          type="submit"
          className="inline-flex min-h-[44px] items-center rounded-lg bg-teal-800 px-5 text-sm font-semibold text-white hover:bg-teal-900"
        >
          Filter
        </button>
      </form>

      {services.length === 0 ? (
        <div className="rounded-xl border border-stone-200 bg-white p-6 text-sm text-stone-600">
          No verified services match this filter yet. In an emergency, call{" "}
          <a href="tel:112" className="font-semibold text-teal-800 underline">
            112
          </a>
          ,{" "}
          <a href="tel:181" className="font-semibold text-teal-800 underline">
            181
          </a>
          , or{" "}
          <a href="tel:1098" className="font-semibold text-teal-800 underline">
            1098
          </a>
          .
        </div>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2">
          {services.map((s) => (
            <li key={s.id} className="rounded-xl border border-stone-200 bg-white p-5 space-y-2">
              <div className="flex items-start justify-between gap-2">
                <h2 className="text-base font-semibold text-stone-900">{s.name}</h2>
                {s.needs_reverification && (
                  <span className="shrink-0 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-medium text-amber-950">
                    Check before visiting
                  </span>
                )}
              </div>
              <p className="text-xs font-medium text-teal-800">
                {s.district} · {s.need_category.replaceAll("_", " ")}
              </p>
              {s.address_public && (
                <p className="text-sm text-stone-700">{s.address_public}</p>
              )}
              {s.phone && (
                <a
                  href={`tel:${s.phone}`}
                  className="inline-flex min-h-[44px] items-center rounded-lg bg-stone-100 px-4 text-sm font-semibold text-stone-900 hover:bg-stone-200"
                >
                  Call {s.phone}
                </a>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
