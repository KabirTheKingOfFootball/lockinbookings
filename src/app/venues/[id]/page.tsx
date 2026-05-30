import { BadgeCheck, ChevronLeft, Clock, HeartHandshake, MapPin, Phone, ShieldAlert, Star } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { EmptyState } from "@/components/EmptyState";
import { SlotPicker } from "@/components/SlotPicker";
import { amenityIcons } from "@/lib/data";
import { findVenue, listCourts, listReviews, listVenueSlots } from "@/lib/db/queries";

export default async function VenuePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const venue = await findVenue(id);
  if (!venue) notFound();

  const venueSlots = await listVenueSlots(id);
  const venueCourts = (await listCourts()).filter((court) => court.venueId === (venue.dbId ?? venue.id) || court.venueId === venue.id);
  const allReviews = await listReviews();
  const venueReviews = allReviews.filter((review) => review.venueId === venue.id || review.venueId === venue.dbId);

  return (
    <AppShell>
      <main className="pb-28 md:pb-12">
        <section className={`relative h-[360px] bg-gradient-to-br ${venue.images[0]}`}>
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_10%,rgba(255,255,255,0.82),transparent_28%),linear-gradient(180deg,rgba(2,6,23,0.05),rgba(2,6,23,0.78))]" />
          <div className="relative mx-auto flex h-full max-w-7xl flex-col justify-between px-4 py-5 sm:px-6 lg:px-8">
            <Link href="/search" className="inline-flex w-fit items-center gap-2 rounded-full bg-white/90 px-4 py-2 text-sm font-black text-slate-950 backdrop-blur">
              <ChevronLeft size={18} /> Results
            </Link>
            <div className="max-w-3xl text-white">
              <div className="flex flex-wrap gap-2">
                {venue.verified && <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500 px-3 py-1 text-xs font-black"><BadgeCheck size={14} /> Verified</span>}
                <span className="rounded-full bg-white/18 px-3 py-1 text-xs font-black backdrop-blur">{venue.vibe}</span>
                <span className="rounded-full bg-lime-300 px-3 py-1 text-xs font-black text-slate-950">{venue.priceRange}</span>
              </div>
              <h1 className="mt-3 text-4xl font-black tracking-tight sm:text-6xl">{venue.name}</h1>
              <div className="mt-3 flex flex-wrap gap-4 text-sm font-bold text-white/88">
                <span className="inline-flex items-center gap-1"><MapPin size={16} /> {venue.area}, {venue.city}</span>
                <span className="inline-flex items-center gap-1"><Star size={16} fill="currentColor" className="text-amber-300" /> {venue.rating} ({venue.reviewCount})</span>
                <span className="inline-flex items-center gap-1"><Clock size={16} /> {venue.responseTime}</span>
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto grid max-w-7xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[1fr_390px] lg:px-8">
          <div className="space-y-6">
            <div className="rounded-[1.75rem] bg-white p-5 shadow-xl shadow-slate-900/5">
              <p className="text-lg font-bold leading-8 text-slate-700">{venue.description}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {venue.sports.map((sport) => (
                  <span key={sport} className="rounded-full bg-blue-50 px-3 py-1 text-xs font-black text-blue-700">{sport}</span>
                ))}
              </div>
              <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {venue.amenities.map((amenity) => {
                  const Icon = amenityIcons[amenity as keyof typeof amenityIcons] ?? BadgeCheck;
                  return (
                    <div key={amenity} className="rounded-3xl bg-slate-100 p-3">
                      <Icon size={20} className="text-blue-600" />
                      <p className="mt-2 text-xs font-black capitalize text-slate-700">{amenity}</p>
                    </div>
                  );
                })}
              </div>
            </div>

            {venueSlots.length ? (
              <SlotPicker slots={venueSlots} courts={venueCourts} />
            ) : (
              <EmptyState title="No live slots" copy="This venue is approved, but live slots have not been published yet." href="/search" action="Browse other venues" />
            )}

            <div className="grid gap-4 md:grid-cols-3">
              {[
                ["Cancellation", venue.cancellationPolicy, ShieldAlert],
                ["Rain policy", venue.rainPolicy, HeartHandshake],
                ["Emergency", venue.emergencyContact, Phone],
              ].map(([title, copy, Icon]) => (
                <div key={title as string} className="rounded-[1.5rem] bg-white p-4 shadow-sm ring-1 ring-slate-200">
                  <Icon className="text-emerald-600" />
                  <h3 className="mt-3 font-black">{title as string}</h3>
                  <p className="mt-1 text-sm font-medium leading-6 text-slate-600">{copy as string}</p>
                </div>
              ))}
            </div>
          </div>

          <aside className="space-y-4">
            <div className="rounded-[1.75rem] bg-slate-950 p-5 text-white shadow-2xl shadow-slate-900/20">
              <p className="text-xs font-black uppercase tracking-[0.2em] text-lime-300">Trust details</p>
              <ul className="mt-4 space-y-3 text-sm font-bold text-white/78">
                <li>Verified venue details where marked</li>
                <li>Last updated: {venue.lastUpdated}</li>
                <li>Clear rules shown before request</li>
                <li>Secure online checkout powered by Razorpay</li>
                <li>Venue owner confirmation may be required</li>
              </ul>
            </div>
            <div className="rounded-[1.75rem] bg-white p-5 shadow-xl shadow-slate-900/5">
              <h2 className="text-xl font-black">Rules</h2>
              <ul className="mt-3 space-y-2">
                {venue.rules.map((rule) => (
                  <li key={rule} className="rounded-2xl bg-slate-100 p-3 text-sm font-bold text-slate-700">{rule}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-[1.75rem] bg-white p-5 shadow-xl shadow-slate-900/5">
              <h2 className="text-xl font-black">Verified play reviews</h2>
              <div className="mt-3 space-y-3">
                {venueReviews.length ? venueReviews.map((review) => (
                  <div key={review.id} className="rounded-2xl bg-amber-50 p-3">
                    <p className="text-sm font-black">{review.userName} · {review.rating}/5 · Verified play</p>
                    <p className="mt-1 text-sm font-semibold text-slate-700">{review.comment}</p>
                  </div>
                )) : <p className="text-sm font-semibold text-slate-500">Reviews appear after completed bookings.</p>}
              </div>
            </div>
          </aside>
        </section>
      </main>
    </AppShell>
  );
}
