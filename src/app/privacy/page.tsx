import { AppShell } from "@/components/AppShell";

export default function PrivacyPage() {
  return (
    <AppShell>
      <main className="mx-auto max-w-4xl px-4 pb-28 pt-8 sm:px-6 lg:px-8">
        <section className="rounded-[2rem] bg-white p-6 shadow-xl shadow-slate-900/5">
          <p className="text-xs font-black uppercase tracking-[0.2em] text-blue-600">Privacy Policy</p>
          <h1 className="mt-2 text-4xl font-black tracking-tight">Privacy-first MVP basics</h1>
          <div className="mt-6 space-y-5 text-sm font-semibold leading-7 text-slate-700">
            <p>Lock-in Bookings collects only the information needed to run booking requests: name, phone, email for accounts, booking details, and support messages.</p>
            <p>Venue owners can see customer name, phone, and slot details only for booking requests connected to their own venues. Admins may access platform records for support, safety, and operations.</p>
            <p>We do not collect online payment information in this launch version. Do not enter card, UPI PIN, or bank credentials anywhere on this website.</p>
            <p>For correction or deletion requests, contact support through the support page. Final privacy/legal review is required before scaling.</p>
          </div>
        </section>
      </main>
    </AppShell>
  );
}
