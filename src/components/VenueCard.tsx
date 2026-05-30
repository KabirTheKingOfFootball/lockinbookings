import { BadgeCheck, Clock3, MapPin, Star } from "lucide-react";
import Link from "next/link";
import { Venue } from "@/lib/data";

export function VenueCard({ venue, priority = false }: { venue: Venue; priority?: boolean }) {
  return (
    <article className="group overflow-hidden rounded-[1.75rem] border border-white bg-white shadow-[0_18px_55px_rgba(15,23,42,0.08)] transition hover:-translate-y-1 hover:shadow-[0_24px_70px_rgba(15,23,42,0.14)]">
      <Link href={`/venues/${venue.id}`} className="block">
        <div className={`relative h-48 bg-gradient-to-br ${venue.images[0]}`}>
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_10%,rgba(255,255,255,0.85),transparent_28%),linear-gradient(135deg,rgba(2,6,23,0.10),rgba(2,6,23,0.42))]" />
          <div className="absolute left-4 top-4 flex flex-wrap gap-2">
            <span className="rounded-full bg-white/92 px-3 py-1 text-xs font-black text-slate-950 shadow-sm">{venue.sports[0]}</span>
            <span className="rounded-full bg-slate-950/80 px-3 py-1 text-xs font-black text-white backdrop-blur">{venue.vibe}</span>
          </div>
          {venue.verified && (
            <span className="absolute right-4 top-4 inline-flex items-center gap-1 rounded-full bg-emerald-500 px-3 py-1 text-xs font-black text-white shadow-lg">
              <BadgeCheck size={14} /> Verified
            </span>
          )}
          <div className="absolute bottom-4 left-4 right-4 rounded-2xl bg-white/88 p-3 shadow-lg backdrop-blur">
            <p className="text-xs font-black uppercase tracking-[0.2em] text-blue-700">{venue.priceRange}</p>
            <h3 className="mt-1 line-clamp-1 text-xl font-black tracking-tight">{venue.name}</h3>
          </div>
        </div>
        <div className="space-y-4 p-4">
          <div className="flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-1 text-sm font-bold text-slate-600">
              <MapPin size={15} className="text-rose-500" /> {venue.area} · {venue.distance}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-sm font-black text-amber-700">
              <Star size={14} fill="currentColor" /> {venue.rating}
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {venue.amenities.slice(0, 3).map((amenity) => (
              <span key={amenity} className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold capitalize text-slate-600">
                {amenity}
              </span>
            ))}
          </div>
          <div className="flex items-center justify-between rounded-2xl bg-slate-950 p-3 text-white">
            <span className="inline-flex items-center gap-2 text-sm font-bold">
              <Clock3 size={16} className="text-lime-300" /> Next: 7-8 PM
            </span>
            <span className="rounded-full bg-lime-300 px-3 py-1 text-xs font-black text-slate-950">View slots</span>
          </div>
        </div>
      </Link>
      {priority && <span className="sr-only">Featured venue</span>}
    </article>
  );
}
