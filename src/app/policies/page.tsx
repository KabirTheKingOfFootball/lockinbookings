import { AppShell } from "@/components/AppShell";

export default function PoliciesPage() {
  return (
    <AppShell>
      <main className="mx-auto max-w-4xl px-4 pb-28 pt-8 sm:px-6 lg:px-8">
        <section className="rounded-[2rem] bg-white p-6 shadow-xl shadow-slate-900/5">
          <p className="text-xs font-black uppercase tracking-[0.2em] text-blue-600">Cancellation and Rain Policy</p>
          <h1 className="mt-2 text-4xl font-black tracking-tight">Venue-first policy clarity</h1>
          <div className="mt-6 space-y-5 text-sm font-semibold leading-7 text-slate-700">
            <p>Each venue can publish its own cancellation, rain, lateness, and safety rules. Read the venue page before sending a request.</p>
            <p>When Razorpay is enabled, online payments are processed through Razorpay checkout. Until then, booking requests can be sent without online payment collection.</p>
            <p>Rain calls for outdoor venues may depend on venue safety and playability. If the venue cancels due to rain, contact support with your booking ID.</p>
            <p>For disputes, create a support request with your booking request ID. Final legal review is required before scaling.</p>
          </div>
        </section>
      </main>
    </AppShell>
  );
}
