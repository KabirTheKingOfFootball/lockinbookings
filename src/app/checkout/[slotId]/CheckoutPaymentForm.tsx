"use client";

import { useState } from "react";
import { CalendarCheck, CreditCard, Loader2, Phone, ShieldCheck, UserRound, Users } from "lucide-react";
import { indianMobileError } from "@/lib/validation";

type RazorpaySuccessResponse = {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
};

type RazorpayInstance = {
  open: () => void;
};

type RazorpayConstructor = new (options: Record<string, unknown>) => RazorpayInstance;

declare global {
  interface Window {
    Razorpay?: RazorpayConstructor;
  }
}

function loadRazorpayScript() {
  return new Promise<boolean>((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }

    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export function CheckoutPaymentForm({
  slotId,
  venueName,
  slotDescription,
  totalAmount,
  paymentsConfigured,
}: {
  slotId: string;
  venueName: string;
  slotDescription: string;
  totalAmount: string;
  paymentsConfigured: boolean;
}) {
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(formData: FormData) {
    setError("");

    setLoading(true);

    try {
      if (!paymentsConfigured) {
        const requestResponse = await fetch("/api/bookings/request", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            slotId,
            guestName: String(formData.get("guestName") ?? ""),
            guestPhone: String(formData.get("guestPhone") ?? ""),
            playersCount: Number(formData.get("playersCount") ?? 1),
          }),
        });

        const requestData = await requestResponse.json();
        if (requestResponse.status === 401) {
          window.location.href = "/login?next=checkout";
          return;
        }
        if (!requestResponse.ok) {
          setError(requestData.error ?? "Could not send booking request. Please try again.");
          setLoading(false);
          return;
        }

        window.location.href = requestData.redirectTo;
        return;
      }

      const scriptReady = await loadRazorpayScript();
      if (!scriptReady || !window.Razorpay) {
        setError("Razorpay checkout could not load. Please check your connection and try again.");
        setLoading(false);
        return;
      }

      const orderResponse = await fetch("/api/payments/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slotId,
          guestName: String(formData.get("guestName") ?? ""),
          guestPhone: String(formData.get("guestPhone") ?? ""),
          playersCount: Number(formData.get("playersCount") ?? 1),
        }),
      });

      const orderData = await orderResponse.json();
      if (orderResponse.status === 401) {
        window.location.href = "/login?next=checkout";
        return;
      }
      if (!orderResponse.ok) {
        setError(orderData.error ?? "Could not start payment. Please try again.");
        setLoading(false);
        return;
      }

      const checkout = new window.Razorpay({
        key: orderData.keyId,
        amount: orderData.amount,
        currency: orderData.currency,
        name: "Lock-in Bookings",
        description: `${venueName} - ${slotDescription}`,
        order_id: orderData.orderId,
        prefill: {
          name: orderData.name,
          email: orderData.email,
          contact: orderData.contact,
        },
        theme: {
          color: "#84cc16",
        },
        modal: {
          ondismiss: () => {
            setLoading(false);
            setError("Payment was not completed. Your booking is not confirmed yet.");
          },
        },
        handler: async (response: RazorpaySuccessResponse) => {
          const verifyResponse = await fetch("/api/payments/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              booking_id: orderData.bookingId,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            }),
          });

          const verifyData = await verifyResponse.json();
          if (!verifyResponse.ok) {
            setError(verifyData.error ?? "Payment verification failed. Please contact support.");
            setLoading(false);
            return;
          }

          window.location.href = verifyData.redirectTo;
        },
      });

      checkout.open();
    } catch {
      setError("Something went wrong while starting payment. Please try again.");
      setLoading(false);
    }
  }

  return (
    <form action={handleSubmit} className="rounded-[1.75rem] bg-white p-5 shadow-xl shadow-slate-900/5">
      <h2 className="text-xl font-black">Player details</h2>
      {error && <p className="mt-3 rounded-2xl bg-rose-50 p-3 text-sm font-bold text-rose-800">{error}</p>}
      {!paymentsConfigured && (
        <p className="mt-3 rounded-2xl bg-amber-50 p-3 text-sm font-bold text-amber-900">
          Online payment is not enabled yet. You can still send a booking request.
        </p>
      )}
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <label className="rounded-2xl bg-slate-100 px-4 py-3">
          <span className="flex items-center gap-2 text-xs font-black uppercase tracking-[0.14em] text-slate-500">
            <UserRound size={14} /> Name
          </span>
          <input name="guestName" className="mt-2 w-full bg-transparent font-bold outline-none" placeholder="Your name" required />
        </label>
        <label className="rounded-2xl bg-slate-100 px-4 py-3">
          <span className="flex items-center gap-2 text-xs font-black uppercase tracking-[0.14em] text-slate-500">
            <Phone size={14} /> Phone
          </span>
          <input
            name="guestPhone"
            className="mt-2 w-full bg-transparent font-bold outline-none"
            placeholder="+91 mobile number"
            pattern="(?:\+?91[\s-]?)?[6-9][0-9]{4}[\s-]?[0-9]{5}"
            title={indianMobileError}
            required
          />
        </label>
        <label className="rounded-2xl bg-slate-100 px-4 py-3">
          <span className="flex items-center gap-2 text-xs font-black uppercase tracking-[0.14em] text-slate-500">
            <Users size={14} /> Players
          </span>
          <input name="playersCount" type="number" className="mt-2 w-full bg-transparent font-bold outline-none" defaultValue={10} min={1} max={50} required />
        </label>
      </div>
      <button
        disabled={loading}
        className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-lime-300 px-5 py-4 text-base font-black text-slate-950 shadow-lg transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500"
      >
        {loading ? <Loader2 className="animate-spin" size={19} /> : paymentsConfigured ? <CreditCard size={19} /> : <CalendarCheck size={19} />}
        {loading ? (paymentsConfigured ? "Opening Razorpay..." : "Sending request...") : paymentsConfigured ? "Pay online" : "Send booking request"}
      </button>
      <p className="mt-3 inline-flex items-center gap-2 text-xs font-bold text-slate-500">
        <ShieldCheck size={14} /> {paymentsConfigured ? `Secure checkout powered by Razorpay. Total payable: ${totalAmount}.` : "The venue/admin will confirm the slot. Online payment is not collected in demo mode."}
      </p>
    </form>
  );
}
