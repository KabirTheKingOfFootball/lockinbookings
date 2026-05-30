import { NextResponse } from "next/server";
import { createSupabaseAdminClient, hasSupabaseAdminConfig } from "@/lib/db/admin";
import { createSupabaseServerClient, hasSupabaseConfig } from "@/lib/db/client";
import { verifyRazorpayPaymentSignature } from "@/lib/payments/razorpay";

function getString(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

export async function POST(request: Request) {
  if (!hasSupabaseConfig() || !hasSupabaseAdminConfig()) {
    return NextResponse.json({ error: "Online payments are not configured yet." }, { status: 503 });
  }

  const supabase = await createSupabaseServerClient();
  const admin = createSupabaseAdminClient();
  if (!supabase || !admin) {
    return NextResponse.json({ error: "Online payments are not configured yet." }, { status: 503 });
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Login is required to verify payment." }, { status: 401 });
  }

  const body = await request.json().catch(() => ({}));
  const bookingId = getString(body.booking_id);
  const razorpayOrderId = getString(body.razorpay_order_id);
  const razorpayPaymentId = getString(body.razorpay_payment_id);
  const razorpaySignature = getString(body.razorpay_signature);

  const { data: booking } = await admin
    .from("bookings")
    .select("id, booking_code, user_id, slot_id")
    .eq("id", bookingId)
    .maybeSingle();

  if (!booking || booking.user_id !== user.id) {
    return NextResponse.json({ error: "Booking not found." }, { status: 404 });
  }

  const { data: payment } = await admin
    .from("payments")
    .select("id, razorpay_order_id")
    .eq("booking_id", bookingId)
    .eq("razorpay_order_id", razorpayOrderId)
    .maybeSingle();

  if (!payment) {
    return NextResponse.json({ error: "Payment record not found." }, { status: 404 });
  }

  const validSignature = verifyRazorpayPaymentSignature({
    razorpayOrderId,
    razorpayPaymentId,
    razorpaySignature,
  });

  if (!validSignature) {
    await admin
      .from("payments")
      .update({
        status: "failed",
        failure_reason: "Invalid Razorpay signature",
      })
      .eq("id", payment.id);

    await admin.from("bookings").update({ payment_status: "failed" }).eq("id", bookingId);

    return NextResponse.json({ error: "Payment verification failed." }, { status: 400 });
  }

  await admin
    .from("payments")
    .update({
      status: "paid",
      gateway_payment_id: razorpayPaymentId,
      razorpay_payment_id: razorpayPaymentId,
      razorpay_signature: razorpaySignature,
      transaction_id: razorpayPaymentId,
    })
    .eq("id", payment.id);

  await admin
    .from("bookings")
    .update({
      payment_status: "paid",
      booking_status: "confirmed",
      venue_confirmed_at: new Date().toISOString(),
    })
    .eq("id", bookingId);

  await admin.from("slots").update({ status: "booked" }).eq("id", booking.slot_id);

  return NextResponse.json({
    ok: true,
    redirectTo: `/confirmation?booking=${encodeURIComponent(booking.booking_code)}&status=paid`,
  });
}
