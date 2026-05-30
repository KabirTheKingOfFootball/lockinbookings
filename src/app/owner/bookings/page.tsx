import { CheckCircle2, Phone, RotateCcw, XCircle } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { EmptyState } from "@/components/EmptyState";
import { requireProfile } from "@/lib/db/auth";
import { listOwnerBookings } from "@/lib/db/queries";

export default async function OwnerBookingsPage() {
  await requireProfile(["owner", "admin"]);
  const bookings = await listOwnerBookings();

  return (
    <AppShell>
      <main className="mx-auto max-w-6xl px-4 pb-28 pt-8 sm:px-6 lg:px-8">
        <div className="rounded-[2rem] bg-slate-950 p-6 text-white">
          <p className="text-xs font-black uppercase tracking-[0.2em] text-lime-300">Booking requests</p>
          <h1 className="mt-2 text-4xl font-black tracking-tight">Review customer requests</h1>
          <p className="mt-2 max-w-2xl text-sm font-bold text-white/70">
            Contact customers directly to confirm. Action buttons are disabled until owner mutation flows are added.
          </p>
        </div>
        <section className="mt-6 grid gap-3">
          {bookings.length ? bookings.map((booking) => (
            <article key={booking.id} className="rounded-[1.5rem] bg-white p-4 shadow-sm ring-1 ring-slate-200">
              <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                  <h2 className="text-xl font-black">{booking.userName}</h2>
                  <p className="font-bold text-slate-600">{booking.id} · {booking.date} · {booking.startTime} · {booking.phone}</p>
                  <p className="mt-1 text-sm font-bold text-emerald-700">Payment status: {booking.paymentStatus}. Settlement tools are coming later.</p>
                </div>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  <button disabled className="rounded-2xl bg-emerald-50 px-3 py-3 text-sm font-black text-emerald-700/70"><CheckCircle2 className="inline" size={15} /> Confirm</button>
                  <button disabled className="rounded-2xl bg-slate-100 px-3 py-3 text-sm font-black text-slate-500"><RotateCcw className="inline" size={15} /> Move</button>
                  <button disabled className="rounded-2xl bg-rose-50 px-3 py-3 text-sm font-black text-rose-700/70"><XCircle className="inline" size={15} /> Cancel</button>
                  <a href={`tel:${booking.phone}`} className="rounded-2xl bg-blue-50 px-3 py-3 text-center text-sm font-black text-blue-700"><Phone className="inline" size={15} /> Contact</a>
                </div>
              </div>
            </article>
          )) : <EmptyState title="No owner bookings yet" copy="Your venue booking requests will show up here." />}
        </section>
      </main>
    </AppShell>
  );
}
