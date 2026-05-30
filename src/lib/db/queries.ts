import { bookings, courts, getCourt, getSlot, getVenue, getVenueSlots, reviews, slots, sports, venues } from "@/lib/data";
import type { Booking, Court, Slot, Sport, Venue } from "@/lib/data";
import { createSupabaseServerClient } from "./client";

type VenueRow = {
  id: string;
  slug: string;
  name: string;
  city: string;
  area: string;
  address: string;
  map_url: string | null;
  description: string | null;
  rating: number;
  review_count: number;
  verified: boolean;
  featured: boolean;
  emergency_contact: string | null;
  owner_id: string;
  status: "draft" | "pending_review" | "approved" | "rejected" | "suspended";
  updated_at: string;
  owner_response_minutes: number | null;
  venue_sports?: { sports: { name: string } | null }[];
  venue_amenities?: { amenity_key: string; label: string }[];
  venue_policies?: {
    cancellation_policy: string;
    rain_policy: string;
    rules: string[];
  }[];
  media_assets?: { public_url: string | null; storage_path: string; sort_order: number }[];
};

type CourtRow = {
  id: string;
  venue_id: string;
  name: string;
  surface_type: string | null;
  indoor_outdoor: "indoor" | "outdoor" | "covered";
  price_per_hour: number;
  active: boolean;
  sports?: { name: string } | null;
};

type SlotRow = {
  id: string;
  venue_id: string;
  court_id: string;
  starts_at: string;
  ends_at: string;
  price: number;
  status: "available" | "held" | "booked" | "blocked" | "cancelled";
  peak: boolean;
};

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

type BookingRow = {
  id: string;
  booking_code: string;
  user_id: string | null;
  guest_name: string;
  guest_phone: string;
  venue_id: string;
  court_id: string;
  slot_id: string;
  starts_at: string;
  ends_at: string;
  players_count: number;
  amount: number;
  convenience_fee: number;
  deposit_amount: number;
  payment_status: "not_started" | "created" | "pending" | "authorized" | "paid" | "failed" | "refunded" | "partially_refunded";
  booking_status: "draft" | "pending_payment" | "payment_pending" | "confirmed" | "completed" | "cancelled" | "reschedule_requested" | "no_show";
  created_at: string;
  sports?: { name: string } | null;
};

function mapVenue(row: VenueRow): Venue {
  const policy = row.venue_policies?.[0];
  const venueSports = row.venue_sports
    ?.map((item) => item.sports?.name)
    .filter((name): name is Sport => Boolean(name)) ?? ["Football"];
  const images = row.media_assets?.map((asset) => asset.public_url ?? asset.storage_path).filter(Boolean) ?? [];

  return {
    id: row.slug || row.id,
    dbId: row.id,
    name: row.name,
    city: row.city,
    area: row.area,
    address: row.address,
    mapUrl: row.map_url ?? "#",
    sports: venueSports,
    description: row.description ?? "",
    images: images.length ? images : ["from-lime-300 via-emerald-400 to-sky-500"],
    rating: Number(row.rating ?? 0),
    reviewCount: row.review_count ?? 0,
    verified: row.verified,
    amenities: row.venue_amenities?.map((amenity) => amenity.amenity_key) ?? [],
    rules: policy?.rules ?? [],
    cancellationPolicy: policy?.cancellation_policy ?? "Policy will be added by the venue.",
    rainPolicy: policy?.rain_policy ?? "Rain policy will be added by the venue.",
    emergencyContact: row.emergency_contact ?? "Support via Lock-in",
    ownerId: row.owner_id,
    status: row.status === "approved" ? "approved" : "pending",
    featured: row.featured,
    lastUpdated: new Intl.DateTimeFormat("en-IN", { dateStyle: "medium" }).format(new Date(row.updated_at)),
    responseTime: row.owner_response_minutes ? `Usually replies in ${row.owner_response_minutes} min` : "Response time coming soon",
    distance: "Nearby",
    priceRange: "Live pricing",
    vibe: row.featured ? "Popular Tonight" : row.verified ? "Verified" : "New",
  };
}

function mapCourt(row: CourtRow): Court {
  return {
    id: row.id,
    venueId: row.venue_id,
    name: row.name,
    sport: (row.sports?.name as Sport | undefined) ?? "Football",
    surfaceType: row.surface_type ?? "Standard",
    indoorOutdoor: row.indoor_outdoor === "indoor" ? "Indoor" : "Outdoor",
    pricePerHour: row.price_per_hour,
    active: row.active,
  };
}

function mapSlot(row: SlotRow): Slot {
  const startsAt = new Date(row.starts_at);
  const endsAt = new Date(row.ends_at);

  return {
    id: row.id,
    courtId: row.court_id,
    venueId: row.venue_id,
    date: new Intl.DateTimeFormat("en-IN", { dateStyle: "medium" }).format(startsAt),
    label: new Intl.DateTimeFormat("en-IN", { weekday: "short" }).format(startsAt),
    startTime: `${new Intl.DateTimeFormat("en-IN", { hour: "numeric", hour12: true }).format(startsAt)}-${new Intl.DateTimeFormat("en-IN", { hour: "numeric", hour12: true }).format(endsAt)}`,
    endTime: endsAt.toISOString(),
    price: row.price,
    status: row.status === "held" || row.status === "cancelled" ? "blocked" : row.status,
    peak: row.peak,
  };
}

function mapBooking(row: BookingRow): Booking {
  const startsAt = new Date(row.starts_at);
  const endsAt = new Date(row.ends_at);
  const paymentStatus =
    row.payment_status === "paid"
      ? "paid"
      : row.payment_status === "failed"
        ? "failed"
        : row.payment_status === "refunded" || row.payment_status === "partially_refunded"
          ? "refunded"
          : row.payment_status === "not_started"
            ? "not-collected"
            : "payment-pending";
  const bookingStatus =
    row.booking_status === "reschedule_requested"
      ? "reschedule-requested"
      : row.booking_status === "draft" || row.booking_status === "pending_payment" || row.booking_status === "payment_pending"
        ? "requested"
        : row.booking_status === "no_show"
          ? "cancelled"
        : row.booking_status;

  return {
    id: row.booking_code,
    userName: row.guest_name,
    phone: row.guest_phone,
    venueId: row.venue_id,
    courtId: row.court_id,
    slotId: row.slot_id,
    sport: (row.sports?.name as Sport | undefined) ?? "Football",
    date: new Intl.DateTimeFormat("en-IN", { dateStyle: "medium" }).format(startsAt),
    startTime: `${new Intl.DateTimeFormat("en-IN", { hour: "numeric", hour12: true }).format(startsAt)}-${new Intl.DateTimeFormat("en-IN", { hour: "numeric", hour12: true }).format(endsAt)}`,
    endTime: endsAt.toISOString(),
    playersCount: row.players_count,
    amount: row.amount,
    convenienceFee: row.convenience_fee,
    depositAmount: row.deposit_amount,
    paymentStatus,
    bookingStatus,
    createdAt: new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short" }).format(new Date(row.created_at)),
  };
}

export async function listSports(): Promise<Sport[]> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return sports;

  const { data, error } = await supabase.from("sports").select("name").eq("active", true).order("sort_order");
  if (error || !data) return sports;
  return data.map((sport) => sport.name as Sport);
}

export async function listVenues(): Promise<Venue[]> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return venues;

  const { data, error } = await supabase
    .from("venues")
    .select(`
      id, slug, name, city, area, address, map_url, description, rating, review_count,
      verified, featured, emergency_contact, owner_id, status, updated_at, owner_response_minutes,
      venue_sports(sports(name)),
      venue_amenities(amenity_key, label),
      venue_policies(cancellation_policy, rain_policy, rules),
      media_assets(public_url, storage_path, sort_order)
    `)
    .eq("status", "approved")
    .order("featured", { ascending: false })
    .order("rating", { ascending: false });

  if (error || !data) return venues;
  return (data as unknown as VenueRow[]).map(mapVenue);
}

export async function findVenue(idOrSlug: string): Promise<Venue | undefined> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return getVenue(idOrSlug);

  const query = supabase
    .from("venues")
    .select(`
      id, slug, name, city, area, address, map_url, description, rating, review_count,
      verified, featured, emergency_contact, owner_id, status, updated_at, owner_response_minutes,
      venue_sports(sports(name)),
      venue_amenities(amenity_key, label),
      venue_policies(cancellation_policy, rain_policy, rules),
      media_assets(public_url, storage_path, sort_order)
    `);

  const { data, error } = uuidPattern.test(idOrSlug)
    ? await query.eq("id", idOrSlug).maybeSingle()
    : await query.eq("slug", idOrSlug).maybeSingle();

  if (error || !data) return getVenue(idOrSlug);
  return mapVenue(data as unknown as VenueRow);
}

export async function listCourts(): Promise<Court[]> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return courts;

  const { data, error } = await supabase
    .from("courts")
    .select("id, venue_id, name, surface_type, indoor_outdoor, price_per_hour, active, sports(name)")
    .eq("active", true);

  if (error || !data) return courts;
  return (data as unknown as CourtRow[]).map(mapCourt);
}

export async function findCourt(id: string): Promise<Court | undefined> {
  const realCourts = await listCourts();
  return realCourts.find((court) => court.id === id) ?? getCourt(id);
}

export async function findSlot(id: string): Promise<Slot | undefined> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return getSlot(id);

  const { data, error } = await supabase
    .from("slots")
    .select("id, venue_id, court_id, starts_at, ends_at, price, status, peak")
    .eq("id", id)
    .maybeSingle();

  if (error || !data) return getSlot(id);
  return mapSlot(data);
}

export async function listVenueSlots(venueIdOrSlug: string): Promise<Slot[]> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return getVenueSlots(venueIdOrSlug);

  const venue = await findVenue(venueIdOrSlug);
  if (!venue) return [];

  const { data, error } = await supabase
    .from("slots")
    .select("id, venue_id, court_id, starts_at, ends_at, price, status, peak")
    .eq("venue_id", venue.dbId ?? venue.id)
    .gte("starts_at", new Date().toISOString())
    .order("starts_at", { ascending: true })
    .limit(80);

  if (error || !data) return getVenueSlots(venueIdOrSlug);
  return data.map(mapSlot);
}

export async function listSlots(): Promise<Slot[]> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return slots;

  const { data, error } = await supabase
    .from("slots")
    .select("id, venue_id, court_id, starts_at, ends_at, price, status, peak")
    .gte("starts_at", new Date().toISOString())
    .order("starts_at", { ascending: true })
    .limit(120);

  if (error || !data) return slots;
  return data.map(mapSlot);
}

export async function listBookings(): Promise<Booking[]> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return bookings;

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return [];

  const { data, error } = await supabase
    .from("bookings")
    .select(`
      id, booking_code, user_id, guest_name, guest_phone, venue_id, court_id, slot_id,
      starts_at, ends_at, players_count, amount, convenience_fee, deposit_amount, payment_status,
      booking_status, created_at, sports(name)
    `)
    .eq("user_id", user.id)
    .order("starts_at", { ascending: true });

  if (error || !data) return [];
  return (data as unknown as BookingRow[]).map(mapBooking);
}

export async function findBookingByCode(bookingCode: string): Promise<Booking | undefined> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return bookings.find((booking) => booking.id === bookingCode);

  const { data, error } = await supabase
    .from("bookings")
    .select(`
      id, booking_code, user_id, guest_name, guest_phone, venue_id, court_id, slot_id,
      starts_at, ends_at, players_count, amount, convenience_fee, deposit_amount, payment_status,
      booking_status, created_at, sports(name)
    `)
    .eq("booking_code", bookingCode)
    .maybeSingle();

  if (error || !data) return undefined;
  return mapBooking(data as unknown as BookingRow);
}

export async function listReviews() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return reviews;

  const { data, error } = await supabase
    .from("reviews")
    .select("id, booking_id, venue_id, user_name, rating, comment, verified_play, created_at")
    .eq("published", true)
    .order("created_at", { ascending: false });

  if (error || !data) return reviews;

  return data.map((review) => ({
    id: review.id,
    venueId: review.venue_id,
    bookingId: review.booking_id,
    userName: review.user_name,
    rating: review.rating,
    comment: review.comment ?? "",
    verifiedPlay: review.verified_play,
    createdAt: new Intl.DateTimeFormat("en-IN", { dateStyle: "medium" }).format(new Date(review.created_at)),
  }));
}

export async function listOwnerVenues(): Promise<Venue[]> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return venues;

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return [];

  const { data: owner } = await supabase.from("owners").select("id").eq("profile_id", user.id).maybeSingle();
  if (!owner) return [];

  const { data, error } = await supabase
    .from("venues")
    .select(`
      id, slug, name, city, area, address, map_url, description, rating, review_count,
      verified, featured, emergency_contact, owner_id, status, updated_at, owner_response_minutes,
      venue_sports(sports(name)),
      venue_amenities(amenity_key, label),
      venue_policies(cancellation_policy, rain_policy, rules),
      media_assets(public_url, storage_path, sort_order)
    `)
    .eq("owner_id", owner.id)
    .order("updated_at", { ascending: false });

  if (error || !data) return [];
  return (data as unknown as VenueRow[]).map(mapVenue);
}

export async function listOwnerBookings(): Promise<Booking[]> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return bookings;

  const ownerVenues = await listOwnerVenues();
  const venueIds = ownerVenues.map((venue) => venue.dbId ?? venue.id);
  if (!venueIds.length) return [];

  const { data, error } = await supabase
    .from("bookings")
    .select(`
      id, booking_code, user_id, guest_name, guest_phone, venue_id, court_id, slot_id,
      starts_at, ends_at, players_count, amount, convenience_fee, deposit_amount, payment_status,
      booking_status, created_at, sports(name)
    `)
    .in("venue_id", venueIds)
    .order("starts_at", { ascending: true });

  if (error || !data) return [];
  return (data as unknown as BookingRow[]).map(mapBooking);
}

export async function listOwnerCourts(): Promise<Court[]> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return courts;

  const ownerVenues = await listOwnerVenues();
  const venueIds = ownerVenues.map((venue) => venue.dbId ?? venue.id);
  if (!venueIds.length) return [];

  const { data, error } = await supabase
    .from("courts")
    .select("id, venue_id, name, surface_type, indoor_outdoor, price_per_hour, active, sports(name)")
    .in("venue_id", venueIds)
    .order("sort_order", { ascending: true });

  if (error || !data) return [];
  return (data as unknown as CourtRow[]).map(mapCourt);
}

export async function listOwnerSlots(): Promise<Slot[]> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return slots;

  const ownerVenues = await listOwnerVenues();
  const venueIds = ownerVenues.map((venue) => venue.dbId ?? venue.id);
  if (!venueIds.length) return [];

  const { data, error } = await supabase
    .from("slots")
    .select("id, venue_id, court_id, starts_at, ends_at, price, status, peak")
    .in("venue_id", venueIds)
    .gte("starts_at", new Date().toISOString())
    .order("starts_at", { ascending: true });

  if (error || !data) return [];
  return data.map(mapSlot);
}
