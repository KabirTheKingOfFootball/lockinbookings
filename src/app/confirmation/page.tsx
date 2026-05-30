import { AlertCircle, CalendarPlus, CheckCircle2, LifeBuoy, Share2 } from "lucide-react";
import Link from "next/link";
import { AppShell } from "@/components/AppShell";
import { formatRupees } from "@/lib/data";
import { findBookingByCode, findCourt, findSlot, findVenue } from "@/lib/db/queries";

export default async function ConfirmationPage({
  searchParams,
}: {
  searchParams: Promise<{ slot?: string; booking?: string; mode?: string }>;
}) {
  const { slot: slotId, booking: bookingCode, mode } = await searchParams;
  const booking = bookingCode ? await findBookingByCode(bookingCode) : undefined;
  const slot = booking ? await findSlot(booking.slotId) : slotId ? await findSlot(slotId) : undefined;
  const venue = booking ? await findVenue(booking.venueId) : slot ? await findVenue(slot.venueId) : undefined;
  const court = booking ? await findCourt(booking.courtId) : slot ? await findCourt(slot.courtId) : undefined;
  const paid = booking?.paymentStatus === "paid";
  const failed = booking?.paymentStatus === "failed";
  const requestSent = mode === "request" || booking?.paymentStatus === "not-collected";
  const totalPaid = booking ? booking.amount + (booking.convenienceFee ?? 0) : 0;
  const displayId = booking?.id ?? bookingCode ?? "LIB-PENDING";

  return (
    <AppShell>
      <main className="mx-auto max-w-3xl px-4 pb-28 pt-8 sm:px-6 lg:px-8">
        <section className="overflow-hidden rounded-[2rem] bg-white shadow-2xl shadow-slate-900/12">
          <div className={`p-8 text-center text-slate-950 ${paid || requestSent ? "bg-gradient-to-br from-lime-300 via-cyan-300 to-blue-500" : "bg-amber-100"}`}>
            {paid || requestSent ? <CheckCircle2 className="mx-auto size-16" /> : <AlertCircle className="mx-auto size-16" />}
            <h1 className="mt-4 text-4xl font-black tracking-tight">{paid ? "Booking confirmed." : requestSent ? "Booking request sent." : failed ? "Payment failed." : "Payment pending."}</h1>
            <p className="mt-2 font-bold">Booking ID {displayId}</p>
          </div>
          <div className="space-y-4 p-5">
            <div className="rounded-3xl bg-slate-100 p-4">
              <p className="text-xs font-black uppercase tracking-[0.18em] text-blue-600">Slot details</p>
              <h2 className="mt-2 text-2xl font-black">{venue?.name ?? "Lock-in venue"}</h2>
              <p className="mt-1 font-bold text-slate-600">{court?.name} / {court?.sport} / {slot?.date}, {slot?.startTime}</p>
              <p className={`mt-2 font-black ${paid ? "text-emerald-700" : "text-amber-700"}`}>
                {paid ? `Payment received: ${formatRupees(totalPaid)}` : requestSent ? "Online payment was not collected." : "Payment is not confirmed yet."}
              </p>
              <p className="mt-1 text-sm font-bold text-slate-600">
                {paid
                  ? "Your payment was verified securely with Razorpay."
                  : requestSent
                    ? "The venue/admin will confirm the slot."
                    : "If money was debited, contact support with your booking ID."}
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {[
                ["Share booking", Share2],
                ["Add calendar", CalendarPlus],
                ["Support", LifeBuoy],
              ].map(([label, Icon]) => (
                <button key={label as string} className="inline-flex min-h-14 items-center justify-center gap-2 rounded-2xl bg-slate-950 px-4 font-black text-white transition hover:bg-blue-700">
                  <Icon size={19} /> {label as string}
                </button>
              ))}
            </div>
            {!paid && (
              <Link href={slot ? `/checkout/${slot.id}` : "/search"} className="inline-flex w-full justify-center rounded-2xl bg-lime-300 px-5 py-4 font-black text-slate-950">
                Retry payment
              </Link>
            )}
            <Link href="/bookings" className="inline-flex w-full justify-center rounded-2xl bg-slate-950 px-5 py-4 font-black text-white">
              View my bookings
            </Link>
          </div>
        </section>
      </main>
    </AppShell>
  );
}
