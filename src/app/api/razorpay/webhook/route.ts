import { NextResponse } from "next/server";
import { createSupabaseAdminClient, hasSupabaseAdminConfig } from "@/lib/db/admin";
import { verifyRazorpayWebhookSignature } from "@/lib/payments/razorpay";

type RazorpayWebhook = {
  event?: string;
  payload?: {
    payment?: {
      entity?: {
        id?: string;
        order_id?: string;
      };
    };
    refund?: {
      entity?: {
        payment_id?: string;
      };
    };
  };
};

export async function POST(request: Request) {
  const rawBody = await request.text();
  const signature = request.headers.get("x-razorpay-signature");

  if (!verifyRazorpayWebhookSignature(rawBody, signature)) {
    return NextResponse.json({ error: "Invalid webhook signature." }, { status: 400 });
  }

  if (!hasSupabaseAdminConfig()) {
    return NextResponse.json({ ok: true, warning: "Supabase admin client not configured." });
  }

  const admin = createSupabaseAdminClient();
  if (!admin) return NextResponse.json({ ok: true });

  const event = JSON.parse(rawBody) as RazorpayWebhook;
  const payment = event.payload?.payment?.entity;

  if (event.event === "payment.captured" && payment?.order_id && payment.id) {
    const { data: paymentRow } = await admin
      .from("payments")
      .select("id, booking_id, bookings(slot_id)")
      .eq("razorpay_order_id", payment.order_id)
      .maybeSingle();

    if (paymentRow) {
      await admin
        .from("payments")
        .update({ status: "paid", razorpay_payment_id: payment.id, gateway_payment_id: payment.id, transaction_id: payment.id })
        .eq("id", paymentRow.id);
      await admin.from("bookings").update({ payment_status: "paid", booking_status: "confirmed" }).eq("id", paymentRow.booking_id);
      const bookingsRelation = (paymentRow as { bookings?: unknown }).bookings;
      const slotId =
        typeof bookingsRelation === "object" && bookingsRelation !== null && "slot_id" in bookingsRelation
          ? String(bookingsRelation.slot_id)
          : "";
      if (slotId) await admin.from("slots").update({ status: "booked" }).eq("id", slotId);
    }
  }

  if (event.event === "payment.failed" && payment?.order_id) {
    const { data: paymentRow } = await admin
      .from("payments")
      .select("id, booking_id")
      .eq("razorpay_order_id", payment.order_id)
      .maybeSingle();

    if (paymentRow) {
      await admin.from("payments").update({ status: "failed", failure_reason: "Razorpay payment failed" }).eq("id", paymentRow.id);
      await admin.from("bookings").update({ payment_status: "failed", booking_status: "cancelled" }).eq("id", paymentRow.booking_id);
    }
  }

  if (event.event === "refund.processed") {
    const paymentId = event.payload?.refund?.entity?.payment_id;
    if (paymentId) {
      await admin.from("payments").update({ status: "refunded" }).eq("razorpay_payment_id", paymentId);
    }
  }

  return NextResponse.json({ ok: true });
}
