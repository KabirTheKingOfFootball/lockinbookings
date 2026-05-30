import { NextResponse } from "next/server";
import { createSupabaseServerClient, hasSupabaseConfig } from "@/lib/db/client";
import { isValidIndianMobile, normalizeIndianMobile } from "@/lib/validation";

function getString(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function getSportId(courtsRelation: unknown) {
  if (Array.isArray(courtsRelation) && typeof courtsRelation[0] === "object" && courtsRelation[0] !== null && "sport_id" in courtsRelation[0]) {
    return String(courtsRelation[0].sport_id);
  }

  if (typeof courtsRelation === "object" && courtsRelation !== null && "sport_id" in courtsRelation) {
    return String(courtsRelation.sport_id);
  }

  return "";
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}));
  const slotId = getString(body.slotId);
  const guestName = getString(body.guestName);
  const rawGuestPhone = getString(body.guestPhone);
  const guestPhone = normalizeIndianMobile(rawGuestPhone);
  const playersCount = Number(body.playersCount);
  const bookingCode = `LIB-REQ-${Date.now().toString().slice(-8)}`;

  if (!slotId || guestName.length < 2 || !isValidIndianMobile(rawGuestPhone) || !Number.isFinite(playersCount) || playersCount < 1 || playersCount > 50) {
    return NextResponse.json({ error: "Enter valid booking details." }, { status: 400 });
  }

  if (!hasSupabaseConfig()) {
    return NextResponse.json({
      ok: true,
      redirectTo: `/confirmation?slot=${encodeURIComponent(slotId)}&booking=${encodeURIComponent(bookingCode)}&mode=request`,
    });
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({
      ok: true,
      redirectTo: `/confirmation?slot=${encodeURIComponent(slotId)}&booking=${encodeURIComponent(bookingCode)}&mode=request`,
    });
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Login is required before sending a booking request." }, { status: 401 });
  }

  const { data: slot, error: slotError } = await supabase
    .from("slots")
    .select("id, venue_id, court_id, starts_at, ends_at, price, status, courts(sport_id)")
    .eq("id", slotId)
    .maybeSingle();

  if (slotError || !slot || slot.status !== "available") {
    return NextResponse.json({ error: "This slot is no longer available." }, { status: 409 });
  }

  const sportId = getSportId((slot as { courts?: unknown }).courts);
  if (!sportId) {
    return NextResponse.json({ error: "This slot is missing sport details." }, { status: 400 });
  }

  const { error: bookingError } = await supabase.from("bookings").insert({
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
    amount: slot.price,
    convenience_fee: 17,
    deposit_amount: 0,
    payment_mode: "pay_at_venue",
    payment_status: "not_started",
    booking_status: "pending_payment",
    policy_acknowledged_at: new Date().toISOString(),
  });

  if (bookingError) {
    return NextResponse.json({ error: "Could not send this request. Please try another slot." }, { status: 409 });
  }

  return NextResponse.json({
    ok: true,
    redirectTo: `/confirmation?slot=${encodeURIComponent(slotId)}&booking=${encodeURIComponent(bookingCode)}&mode=request`,
  });
}
