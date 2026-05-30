import { BadgeCheck, CreditCard, ShieldCheck } from "lucide-react";
import { notFound } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { formatRupees } from "@/lib/data";
import { hasSupabaseAdminConfig } from "@/lib/db/admin";
import { findCourt, findSlot, findVenue } from "@/lib/db/queries";
import { hasRazorpayConfig } from "@/lib/payments/razorpay";
import { CheckoutPaymentForm } from "./CheckoutPaymentForm";

export default async function CheckoutPage({ params }: { params: Promise<{ slotId: string }> }) {
  const { slotId } = await params;
  const slot = await findSlot(slotId);
  if (!slot || slot.status !== "available") notFound();

  const venue = await findVenue(slot.venueId);
  const court = await findCourt(slot.courtId);
  if (!venue || !court) notFound();

  const convenienceFee = 17;
  const totalPayable = slot.price + convenienceFee;
  const paymentsConfigured = hasRazorpayConfig() && hasSupabaseAdminConfig();
  const slotDescription = `${court.name} / ${court.sport} / ${slot.date}, ${slot.startTime}`;
  const requestMode = !paymentsConfigured;

  return (
    <AppShell>
      <main className="mx-auto grid max-w-6xl gap-6 px-4 pb-28 pt-6 sm:px-6 lg:grid-cols-[1fr_380px] lg:px-8">
        <section className="space-y-5">
          <div className="rounded-[2rem] bg-slate-950 p-5 text-white">
            <p className="text-xs font-black uppercase tracking-[0.2em] text-lime-300">{requestMode ? "Booking request" : "Online booking"}</p>
            <h1 className="mt-2 text-4xl font-black tracking-tight">{requestMode ? "Request this slot" : "Pay and request this slot"}</h1>
            <p className="mt-2 font-semibold text-white/70">
              {requestMode
                ? "Online payment is not enabled yet. Send a request and the venue/admin will confirm the slot."
                : "Pay online with Razorpay. Your booking is confirmed only after server-side payment verification."}
            </p>
          </div>

          <CheckoutPaymentForm
            slotId={slot.id}
            venueName={venue.name}
            slotDescription={slotDescription}
            totalAmount={formatRupees(totalPayable)}
            paymentsConfigured={paymentsConfigured}
          />

          <div className="rounded-[1.75rem] bg-white p-5 shadow-xl shadow-slate-900/5">
            <h2 className="text-xl font-black">Payment details</h2>
            <div className="mt-4 grid gap-3">
              {[
                requestMode
                  ? ["Demo booking request", "Online payment is not enabled yet, so this request will not collect money.", true]
                  : ["Online payment", "Card, UPI, wallet, and netbanking options are handled by Razorpay.", true],
                requestMode
                  ? ["Admin confirmation", "The venue/admin will confirm availability before you play.", false]
                  : ["Secure verification", "Lock-in confirms the booking only after Razorpay signature verification.", false],
                ["Venue confirmation", "The venue can still contact you for operational details before play.", false],
              ].map(([title, copy, active]) => (
                <div key={title as string} className={`rounded-2xl border p-4 ${active ? "border-lime-300 bg-lime-50" : "border-slate-200 bg-white"}`}>
                  <span className="block font-black">{title as string}</span>
                  <span className="text-sm font-semibold text-slate-600">{copy as string}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        <aside className="h-fit rounded-[1.75rem] bg-white p-5 shadow-2xl shadow-slate-900/10 lg:sticky lg:top-24">
          <p className="text-xs font-black uppercase tracking-[0.2em] text-blue-600">{requestMode ? "Request summary" : "Payment summary"}</p>
          <h2 className="mt-2 text-2xl font-black">{venue.name}</h2>
          <p className="mt-1 font-bold text-slate-600">{court.name} / {court.sport} / {court.indoorOutdoor}</p>
          <div className="mt-4 space-y-3 rounded-3xl bg-slate-100 p-4 text-sm font-bold">
            <p>{slot.date}, {slot.startTime}</p>
            <p>{venue.area}, {venue.city}</p>
            <p className="inline-flex items-center gap-1 text-emerald-700">
              <BadgeCheck size={16} /> Rules and policies shown before {requestMode ? "request" : "payment"}
            </p>
          </div>
          <div className="mt-5 space-y-3 text-sm font-bold">
            <div className="flex justify-between"><span>Slot price</span><span>{formatRupees(slot.price)}</span></div>
            <div className="flex justify-between"><span>Convenience fee</span><span>{formatRupees(convenienceFee)}</span></div>
            {requestMode && <div className="flex justify-between"><span>Online amount now</span><span>{formatRupees(0)}</span></div>}
            <div className="flex justify-between border-t border-slate-200 pt-3 text-lg font-black">
              <span>{requestMode ? "Estimated total" : "Total payable"}</span><span>{formatRupees(totalPayable)}</span>
            </div>
          </div>
          <div className="mt-4 rounded-2xl bg-emerald-50 p-3 text-xs font-bold leading-5 text-emerald-800">
            <ShieldCheck size={14} className="mr-1 inline" /> {requestMode ? "Online payment is not collected in demo mode. The venue/admin will confirm the slot." : "Secure checkout powered by Razorpay. Payment is verified on the server before confirmation."}
          </div>
          <p className="mt-3 text-center text-xs font-bold text-slate-500">
            <CreditCard size={13} className="inline" /> {requestMode ? "Razorpay can be enabled later from server env vars." : "You will not enter card or UPI details on Lock-in Bookings."}
          </p>
        </aside>
      </main>
    </AppShell>
  );
}
