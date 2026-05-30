import { AppShell } from "@/components/AppShell";

export default function TermsPage() {
  return (
    <AppShell>
      <main className="mx-auto max-w-4xl px-4 pb-28 pt-8 sm:px-6 lg:px-8">
        <section className="rounded-[2rem] bg-white p-6 shadow-xl shadow-slate-900/5">
          <p className="text-xs font-black uppercase tracking-[0.2em] text-blue-600">Terms of Use</p>
          <h1 className="mt-2 text-4xl font-black tracking-tight">Simple launch terms</h1>
          <div className="mt-6 space-y-5 text-sm font-semibold leading-7 text-slate-700">
            <p>Lock-in Bookings is a sports venue booking website for discovering venues and requesting slots. Online payment may be disabled until Razorpay setup is complete.</p>
            <p>Venue availability, rules, cancellation, rain handling, and final confirmation may depend on the venue owner. Users should contact the venue or support if anything looks unclear before travelling.</p>
            <p>Users must provide accurate name and phone details for booking requests. Venue owners should keep slots, prices, policies, and contact details updated.</p>
            <p>Placeholder controls marked as unavailable are not final platform actions yet. Final legal review is required before scaling beyond MVP launch.</p>
          </div>
        </section>
      </main>
    </AppShell>
  );
}
