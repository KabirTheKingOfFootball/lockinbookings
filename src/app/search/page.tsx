import { ListFilter, Map, RotateCcw, Search } from "lucide-react";
import Link from "next/link";
import { AppShell } from "@/components/AppShell";
import { EmptyState } from "@/components/EmptyState";
import { SectionHeader } from "@/components/SectionHeader";
import { SportChips } from "@/components/SportChips";
import { VenueCard } from "@/components/VenueCard";
import { listCourts, listSlots, listSports, listVenues } from "@/lib/db/queries";

const amenities = [
  "floodlights",
  "parking",
  "washroom",
  "drinking water",
  "changing room",
  "seating",
  "equipment rental",
  "coaching available",
];

type SearchParams = Record<string, string | string[] | undefined>;

function getParam(searchParams: SearchParams, key: string) {
  const value = searchParams[key];
  return Array.isArray(value) ? value[0] : value;
}

function getParams(searchParams: SearchParams, key: string) {
  const value = searchParams[key];
  if (!value) return [];
  return Array.isArray(value) ? value : [value];
}

function normalize(value?: string) {
  return value?.trim().toLowerCase() ?? "";
}

function hourFromSlotLabel(label: string) {
  const match = label.match(/(\d{1,2})/);
  if (!match) return 0;
  const hour = Number(match[1]);
  return label.toLowerCase().includes("pm") && hour < 12 ? hour + 12 : hour;
}

export default async function SearchPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const params = await searchParams;
  const venues = await listVenues();
  const courts = await listCourts();
  const slots = await listSlots();
  const sportItems = await listSports();

  const sport = getParam(params, "sport") ?? "";
  const area = getParam(params, "area") ?? "";
  const date = getParam(params, "date") ?? "";
  const time = getParam(params, "time") ?? "";
  const price = getParam(params, "price") ?? "";
  const verified = getParam(params, "verified") === "true";
  const rating = Number(getParam(params, "rating") ?? 0);
  const indoorOutdoor = getParam(params, "indoorOutdoor") ?? "";
  const sort = getParam(params, "sort") ?? "recommended";
  const selectedAmenities = getParams(params, "amenity").map(normalize);

  const areas = Array.from(new Set(venues.map((venue) => venue.area))).sort();
  const dateOptions = Array.from(new Set(slots.map((slot) => slot.label))).sort();

  const filtered = venues
    .filter((venue) => {
      const venueId = venue.dbId ?? venue.id;
      const venueSports = venue.sports.map((item) => item.toLowerCase());
      const venueCourts = courts.filter((court) => court.venueId === venueId || court.venueId === venue.id);
      const venueSlots = slots.filter((slot) => slot.venueId === venueId || slot.venueId === venue.id);

      if (sport && !venueSports.includes(sport.toLowerCase())) return false;
      if (area && venue.area.toLowerCase() !== area.toLowerCase()) return false;
      if (verified && !venue.verified) return false;
      if (rating && venue.rating < rating) return false;
      if (selectedAmenities.length && !selectedAmenities.every((amenity) => venue.amenities.map(normalize).includes(amenity))) return false;

      if (indoorOutdoor) {
        const courtMatch = venueCourts.some((court) => court.indoorOutdoor.toLowerCase() === indoorOutdoor.toLowerCase());
        if (!courtMatch) return false;
      }

      if (date) {
        const dateMatch = venueSlots.some((slot) => slot.label.toLowerCase() === date.toLowerCase());
        if (!dateMatch) return false;
      }

      if (time) {
        const [start, end] = time.split("-").map(Number);
        const timeMatch = venueSlots.some((slot) => {
          const hour = hourFromSlotLabel(slot.startTime);
          return hour >= start && hour < end;
        });
        if (!timeMatch) return false;
      }

      if (price) {
        const [min, max] = price.split("-").map(Number);
        const priceMatch = venueSlots.some((slot) => slot.price >= min && slot.price <= max);
        if (!priceMatch) return false;
      }

      return true;
    })
    .sort((a, b) => {
      if (sort === "rating") return b.rating - a.rating;
      if (sort === "price") {
        const minA = Math.min(...slots.filter((slot) => slot.venueId === (a.dbId ?? a.id) || slot.venueId === a.id).map((slot) => slot.price), Number.MAX_SAFE_INTEGER);
        const minB = Math.min(...slots.filter((slot) => slot.venueId === (b.dbId ?? b.id) || slot.venueId === b.id).map((slot) => slot.price), Number.MAX_SAFE_INTEGER);
        return minA - minB;
      }
      return Number(b.featured) - Number(a.featured) || b.rating - a.rating;
    });

  return (
    <AppShell>
      <main className="mx-auto max-w-7xl px-4 pb-28 pt-6 sm:px-6 lg:px-8">
        <div className="rounded-[2rem] bg-slate-950 p-5 text-white shadow-2xl shadow-slate-900/20">
          <p className="text-xs font-black uppercase tracking-[0.2em] text-lime-300">Search results</p>
          <h1 className="mt-2 text-4xl font-black tracking-tight">Find a venue in Bengaluru</h1>
          <p className="mt-2 text-sm font-bold text-white/70">Every visible filter below changes the result list. No fake filters, promise.</p>
          <form className="mt-5 grid gap-3 md:grid-cols-4" action="/search">
            <label className="rounded-2xl bg-white/10 px-4 py-3">
              <span className="block text-xs font-black uppercase tracking-[0.16em] text-white/55">Sport</span>
              <select name="sport" defaultValue={sport} className="mt-1 w-full bg-transparent font-black outline-none">
                <option value="" className="text-slate-950">All sports</option>
                {sportItems.map((item) => <option key={item} value={item} className="text-slate-950">{item}</option>)}
              </select>
            </label>
            <label className="rounded-2xl bg-white/10 px-4 py-3">
              <span className="block text-xs font-black uppercase tracking-[0.16em] text-white/55">Area</span>
              <select name="area" defaultValue={area} className="mt-1 w-full bg-transparent font-black outline-none">
                <option value="" className="text-slate-950">All areas</option>
                {areas.map((item) => <option key={item} value={item} className="text-slate-950">{item}</option>)}
              </select>
            </label>
            <label className="rounded-2xl bg-white/10 px-4 py-3">
              <span className="block text-xs font-black uppercase tracking-[0.16em] text-white/55">Date</span>
              <select name="date" defaultValue={date} className="mt-1 w-full bg-transparent font-black outline-none">
                <option value="" className="text-slate-950">Any date</option>
                {dateOptions.map((item) => <option key={item} value={item} className="text-slate-950">{item}</option>)}
              </select>
            </label>
            <label className="rounded-2xl bg-white/10 px-4 py-3">
              <span className="block text-xs font-black uppercase tracking-[0.16em] text-white/55">Time</span>
              <select name="time" defaultValue={time} className="mt-1 w-full bg-transparent font-black outline-none">
                <option value="" className="text-slate-950">Any time</option>
                <option value="18-20" className="text-slate-950">6-8 PM</option>
                <option value="20-22" className="text-slate-950">8-10 PM</option>
              </select>
            </label>
            <label className="rounded-2xl bg-white/10 px-4 py-3">
              <span className="block text-xs font-black uppercase tracking-[0.16em] text-white/55">Price</span>
              <select name="price" defaultValue={price} className="mt-1 w-full bg-transparent font-black outline-none">
                <option value="" className="text-slate-950">Any price</option>
                <option value="0-800" className="text-slate-950">Under ₹800/hr</option>
                <option value="801-1200" className="text-slate-950">₹801-₹1200/hr</option>
                <option value="1201-2500" className="text-slate-950">₹1200+/hr</option>
              </select>
            </label>
            <label className="rounded-2xl bg-white/10 px-4 py-3">
              <span className="block text-xs font-black uppercase tracking-[0.16em] text-white/55">Rating</span>
              <select name="rating" defaultValue={rating || ""} className="mt-1 w-full bg-transparent font-black outline-none">
                <option value="" className="text-slate-950">Any rating</option>
                <option value="4.5" className="text-slate-950">4.5+</option>
                <option value="4.7" className="text-slate-950">4.7+</option>
                <option value="4.8" className="text-slate-950">4.8+</option>
              </select>
            </label>
            <label className="rounded-2xl bg-white/10 px-4 py-3">
              <span className="block text-xs font-black uppercase tracking-[0.16em] text-white/55">Court type</span>
              <select name="indoorOutdoor" defaultValue={indoorOutdoor} className="mt-1 w-full bg-transparent font-black outline-none">
                <option value="" className="text-slate-950">Indoor/outdoor</option>
                <option value="Indoor" className="text-slate-950">Indoor</option>
                <option value="Outdoor" className="text-slate-950">Outdoor</option>
              </select>
            </label>
            <label className="flex items-center gap-3 rounded-2xl bg-white/10 px-4 py-3 font-black">
              <input type="checkbox" name="verified" value="true" defaultChecked={verified} className="size-5 accent-lime-300" />
              Verified only
            </label>
            <div className="md:col-span-4">
              <p className="mb-2 text-xs font-black uppercase tracking-[0.16em] text-white/55">Amenities</p>
              <div className="flex gap-2 overflow-x-auto pb-1">
                {amenities.map((amenity) => (
                  <label key={amenity} className="inline-flex shrink-0 items-center gap-2 rounded-full bg-white/10 px-3 py-2 text-sm font-black capitalize">
                    <input type="checkbox" name="amenity" value={amenity} defaultChecked={selectedAmenities.includes(amenity)} className="accent-lime-300" />
                    {amenity}
                  </label>
                ))}
              </div>
            </div>
            <label className="rounded-2xl bg-white/10 px-4 py-3 md:col-span-2">
              <span className="block text-xs font-black uppercase tracking-[0.16em] text-white/55">Sort</span>
              <select name="sort" defaultValue={sort} className="mt-1 w-full bg-transparent font-black outline-none">
                <option value="recommended" className="text-slate-950">Recommended</option>
                <option value="price" className="text-slate-950">Price low to high</option>
                <option value="rating" className="text-slate-950">Rating high to low</option>
              </select>
            </label>
            <div className="grid gap-3 md:col-span-2 md:grid-cols-2">
              <button className="inline-flex min-h-14 items-center justify-center gap-2 rounded-2xl bg-lime-300 px-5 font-black text-slate-950">
                <Search size={18} /> Apply filters
              </button>
              <Link href="/search" className="inline-flex min-h-14 items-center justify-center gap-2 rounded-2xl bg-white/10 px-5 font-black text-white">
                <RotateCcw size={18} /> Reset filters
              </Link>
            </div>
          </form>
        </div>

        <div className="mt-5">
          <SportChips items={sportItems} selected={sport} />
        </div>

        <div className="mt-6 flex items-center justify-between gap-3">
          <SectionHeader title={`${filtered.length} venue${filtered.length === 1 ? "" : "s"} found`} copy="List view is ready for launch. Map view can be added after location data is reviewed." />
          <div className="hidden gap-2 sm:flex">
            <button className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-black shadow-sm"><ListFilter size={17} /> List</button>
            <button disabled className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-4 py-2 text-sm font-black text-slate-500"><Map size={17} /> Map later</button>
          </div>
        </div>

        {filtered.length ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {filtered.map((venue) => <VenueCard key={venue.id} venue={venue} />)}
          </div>
        ) : (
          <EmptyState title="No venues matched" copy="Try removing one filter, changing the sport, or choosing a wider price range." href="/search" action="Reset filters" />
        )}
      </main>
    </AppShell>
  );
}
