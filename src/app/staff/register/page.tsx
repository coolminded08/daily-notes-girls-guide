import { StaffRegisterForm } from "@/components/staff/StaffRegisterForm";

export default function StaffRegisterPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <header className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-wide text-teal-800">
          Staff &amp; District Officer Registration
        </p>
        <h1 className="text-3xl font-bold tracking-tight text-stone-900">
          Apply for Staff Access
        </h1>
        <p className="text-sm leading-relaxed text-stone-700">
          Submit your official details for verification. Login is enabled{" "}
          <strong>only after an administrator approves your application</strong>.
        </p>
      </header>
      <StaffRegisterForm />
    </div>
  );
}
