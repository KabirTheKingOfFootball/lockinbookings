import { CalendarClock, RotateCcw, Star, XCircle } from "lucide-react";
import Link from "next/link";
import { AppShell } from "@/components/AppShell";
import { EmptyState } from "@/components/EmptyState";
import { requireProfile } from "@/lib/db/auth";
import { findVenue, listBookings } from "@/lib/db/queries";

const paymentCopy = {
  "not-collected": "Request sent",
  "payment-pending": "Payment pending",
  paid: "Payment received",
  failed: "Payment failed",
  refunded: "Payment refunded",
};

export default async function BookingsPage() {
  await requireProfile();
  const bookings = await listBookings();

  return (
    <AppShell>
      <main className="mx-auto max-w-5xl px-4 pb-28 pt-8 sm:px-6 lg:px-8">
        <div className="rounded-[2rem] bg-slate-950 p-6 text-white">
          <p className="text-xs font-black uppercase tracking-[0.2em] text-lime-300">My booking requests</p>
          <h1 className="mt-2 text-4xl font-black tracking-tight">Slots you requested</h1>
          <p className="mt-2 max-w-2xl text-sm font-bold text-white/70">
            Online payments are confirmed only after Razorpay verification.
          </p>
        </div>
        <section className="mt-6 grid gap-4">
          {bookings.length ? (
            bookings.map((booking) => <BookingCard key={booking.id} booking={booking} />)
          ) : (
            <EmptyState title="No booking requests yet" copy="Your requested and confirmed slots will appear here." href="/search" action="Find a slot" />
          )}
        </section>
      </main>
    </AppShell>
  );
}

async function BookingCard({ booking }: { booking: Awaited<ReturnType<typeof listBookings>>[number] }) {
  const venue = await findVenue(booking.venueId);

  return (
    <article className="rounded-[1.75rem] bg-white p-5 shadow-xl shadow-slate-900/5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-black uppercase text-emerald-700">
            {booking.bookingStatus}
          </span>
          <h2 className="mt-3 text-2xl font-black">{venue?.name ?? "Venue pending"}</h2>
          <p className="mt-1 font-bold text-slate-600">
            {booking.sport} · {booking.date} · {booking.startTime}
          </p>
          <p className="mt-1 text-sm font-bold text-slate-500">
            ID {booking.id} · {paymentCopy[booking.paymentStatus]}
          </p>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:w-80">
          <button disabled className="inline-flex items-center justify-center gap-2 rounded-2xl bg-slate-100 px-4 py-3 text-sm font-black text-slate-500">
            <RotateCcw size={16} /> Reschedule
          </button>
          <button disabled className="inline-flex items-center justify-center gap-2 rounded-2xl bg-rose-50 px-4 py-3 text-sm font-black text-rose-700/70">
            <XCircle size={16} /> Cancel
          </button>
          <button disabled className="inline-flex items-center justify-center gap-2 rounded-2xl bg-amber-50 px-4 py-3 text-sm font-black text-amber-700/70">
            <Star size={16} /> Review
          </button>
          <Link
            href="/support"
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-slate-950 px-4 py-3 text-sm font-black text-white"
          >
            <CalendarClock size={16} /> Help
          </Link>
        </div>
      </div>
    </article>
  );
}
