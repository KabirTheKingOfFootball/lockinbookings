import { NextResponse } from "next/server";
import { createSupabaseAdminClient, hasSupabaseAdminConfig } from "@/lib/db/admin";
import { createSupabaseServerClient, hasSupabaseConfig } from "@/lib/db/client";
import { calculatePaymentSplit, createRazorpayOrder, getRazorpayKeyId, hasRazorpayConfig } from "@/lib/payments/razorpay";
import { isValidIndianMobile, normalizeIndianMobile } from "@/lib/validation";

const convenienceFee = 17;

type PaymentSlotRow = {
  id: string;
  venue_id: string;
  court_id: string;
  starts_at: string;
  ends_at: string;
  price: number;
  status: string;
  courts?: unknown;
};

function getSportId(courtsRelation: unknown) {
  if (Array.isArray(courtsRelation) && typeof courtsRelation[0] === "object" && courtsRelation[0] !== null && "sport_id" in courtsRelation[0]) {
    return String(courtsRelation[0].sport_id);
  }

  if (typeof courtsRelation === "object" && courtsRelation !== null && "sport_id" in courtsRelation) {
    return String(courtsRelation.sport_id);
  }

  return "";
}

function getString(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

export async function POST(request: Request) {
  if (!hasSupabaseConfig() || !hasSupabaseAdminConfig() || !hasRazorpayConfig()) {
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
    return NextResponse.json({ error: "Login is required before online payment." }, { status: 401 });
  }

  const body = await request.json().catch(() => ({}));
  const slotId = getString(body.slotId);
  const guestName = getString(body.guestName) || user.email || "Lock-in Player";
  const rawGuestPhone = getString(body.guestPhone);
  const guestPhone = normalizeIndianMobile(rawGuestPhone);
  const playersCount = Number(body.playersCount);

  if (!slotId || guestName.length < 2 || !isValidIndianMobile(rawGuestPhone) || !Number.isFinite(playersCount) || playersCount < 1 || playersCount > 50) {
    return NextResponse.json({ error: "Enter valid booking details." }, { status: 400 });
  }

  const { data: slotData, error: slotError } = await admin
    .from("slots")
    .select("id, venue_id, court_id, starts_at, ends_at, price, status, courts(sport_id, name, sports(name)), venues(name)")
    .eq("id", slotId)
    .maybeSingle();
  const slot = slotData as PaymentSlotRow | null;

  if (slotError || !slot || slot.status !== "available") {
    return NextResponse.json({ error: "This slot is no longer available." }, { status: 409 });
  }

  const sportId = getSportId((slot as { courts?: unknown }).courts);
  if (!sportId) {
    return NextResponse.json({ error: "This slot is missing sport details." }, { status: 400 });
  }

  const slotPrice = Number(slot.price);
  const totalAmount = slotPrice + convenienceFee;
  const amountPaise = totalAmount * 100;
  const { platformFeeAmount, venueShareAmount } = calculatePaymentSplit(totalAmount);
  const bookingCode = `LIB-${Date.now().toString().slice(-8)}`;

  const razorpayOrder = await createRazorpayOrder({
    amountPaise,
    currency: "INR",
    receipt: bookingCode,
    notes: {
      slot_id: slot.id,
      user_id: user.id,
      booking_code: bookingCode,
    },
  });

  const { data: booking, error: bookingError } = await admin
    .from("bookings")
    .insert({
      booking_code: bookingCode,
      user_id: user.id,
      guest_name: guestName,
      guest_phone: guestPhone,
      venue_id: slot.venue_id,
      court_id: slot.court_id,
      slot_id: slot.id,
      sport_id: sportId,
      starts_at: slot.starts_at,
      ends_at: slot.ends_at,
      players_count: playersCount,
      amount: slotPrice,
      convenience_fee: convenienceFee,
      deposit_amount: 0,
      payment_mode: "full_amount",
      payment_status: "created",
      booking_status: "payment_pending",
      policy_acknowledged_at: new Date().toISOString(),
    })
    .select("id, booking_code")
    .single();

  if (bookingError || !booking) {
    return NextResponse.json({ error: "Could not reserve this slot for payment. Please try another slot." }, { status: 409 });
  }

  const { error: paymentError } = await admin.from("payments").insert({
    booking_id: booking.id,
    amount: totalAmount,
    amount_total: totalAmount,
    platform_fee_amount: platformFeeAmount,
    venue_share_amount: venueShareAmount,
    currency: "INR",
    method: "razorpay",
    status: "created",
    gateway: "razorpay",
    gateway_order_id: razorpayOrder.id,
    razorpay_order_id: razorpayOrder.id,
    metadata: {
      checkout: "standard",
    },
  });

  if (paymentError) {
    await admin.from("bookings").update({ booking_status: "cancelled", payment_status: "failed" }).eq("id", booking.id);
    return NextResponse.json({ error: "Could not start payment. Please try again." }, { status: 500 });
  }

  return NextResponse.json({
    keyId: getRazorpayKeyId(),
    orderId: razorpayOrder.id,
    amount: amountPaise,
    currency: "INR",
    bookingId: booking.id,
    bookingCode: booking.booking_code,
    name: guestName,
    contact: guestPhone,
    email: user.email ?? "",
  });
}
