import { Calendar, Edit3, Grid2X2, IndianRupee, Plus, Settings } from "lucide-react";
import Link from "next/link";
import { AppShell } from "@/components/AppShell";
import { StatCard } from "@/components/Dashboard";
import { EmptyState } from "@/components/EmptyState";
import { requireProfile } from "@/lib/db/auth";
import { listOwnerBookings, listOwnerVenues } from "@/lib/db/queries";

export default async function OwnerDashboard() {
  await requireProfile(["owner", "admin"]);
  const ownerVenues = await listOwnerVenues();
  const bookings = await listOwnerBookings();

  return (
    <AppShell>
      <main className="mx-auto max-w-7xl px-4 pb-28 pt-8 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 rounded-[2rem] bg-slate-950 p-6 text-white sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.2em] text-lime-300">Owner dashboard</p>
            <h1 className="mt-2 text-4xl font-black tracking-tight">Manage venue requests</h1>
            <p className="mt-2 max-w-2xl text-sm font-bold text-white/70">
              View your venues, slots, and paid booking requests. Settlement reporting is coming later.
            </p>
          </div>
          <Link href="/owner/slots" className="inline-flex items-center justify-center gap-2 rounded-full bg-lime-300 px-5 py-3 font-black text-slate-950">
            <Plus size={18} /> Manage slots
          </Link>
        </div>
        <section className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label="Owner venues" value={String(ownerVenues.length)} />
          <StatCard label="Booking requests" value={String(bookings.length)} tone="blue" />
          <StatCard label="Online payments" value="Razorpay" tone="orange" />
          <StatCard label="Settlement" value="Coming soon" tone="slate" />
        </section>
        <section className="mt-6 grid gap-4 lg:grid-cols-[1fr_360px]">
          <div className="rounded-[1.75rem] bg-white p-5 shadow-xl shadow-slate-900/5">
            <h2 className="text-2xl font-black">Recent booking requests</h2>
            <p className="mt-1 text-sm font-bold text-slate-500">
              Confirm operational details with the customer directly after payment confirmation.
            </p>
            <div className="mt-4 space-y-3">
              {bookings.length ? bookings.map((booking) => (
                <div key={booking.id} className="flex flex-col gap-3 rounded-2xl bg-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between">
                  <span>
                    <span className="block font-black">{booking.userName}</span>
                    <span className="text-sm font-bold text-slate-600">{booking.sport} · {booking.startTime} · {booking.phone}</span>
                  </span>
                  <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-black text-emerald-700">{booking.bookingStatus}</span>
                </div>
              )) : <EmptyState title="No owner bookings yet" copy="Booking requests for your venues will appear here." />}
            </div>
          </div>
          <div className="grid gap-3">
            {[
              ["/owner/venue", "Venue editor", Edit3],
              ["/owner/slots", "Slot manager", Grid2X2],
              ["/owner/bookings", "Booking requests", Calendar],
              ["/admin", "Admin review area", IndianRupee],
            ].map(([href, label, Icon]) => (
              <Link key={href as string} href={href as string} className="flex items-center justify-between rounded-[1.5rem] bg-white p-4 font-black shadow-sm ring-1 ring-slate-200">
                <span className="inline-flex items-center gap-3"><Icon size={20} className="text-blue-600" /> {label as string}</span>
                <Settings size={16} />
              </Link>
            ))}
          </div>
        </section>
        {!ownerVenues.length && (
          <section className="mt-6">
            <EmptyState title="No owner venues yet" copy="Create or connect a venue record in Supabase, then it will appear in this dashboard." href="/owner/venue" action="Open venue editor" />
          </section>
        )}
      </main>
    </AppShell>
  );
}
