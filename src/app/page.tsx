import { ArrowRight, BadgeCheck, CalendarClock, MapPin, ShieldCheck, Sparkles, WalletCards } from "lucide-react";
import Link from "next/link";
import { AppShell } from "@/components/AppShell";
import { SectionHeader } from "@/components/SectionHeader";
import { SportChips } from "@/components/SportChips";
import { VenueCard } from "@/components/VenueCard";
import { EmptyState } from "@/components/EmptyState";
import { listSports, listVenues } from "@/lib/db/queries";

export default async function Home() {
  const venues = await listVenues();
  const sportItems = await listSports();
  const featured = venues.filter((venue) => venue.featured).slice(0, 4);
  const verified = venues.filter((venue) => venue.verified).slice(0, 3);

  return (
    <AppShell>
      <main className="pb-28 md:pb-12">
        <section className="relative overflow-hidden bg-white">
          <div className="absolute inset-x-0 top-0 h-72 bg-[linear-gradient(135deg,#c7ff38_0%,#29d6ff_42%,#ff8b3d_100%)] opacity-85" />
          <div className="absolute inset-x-0 top-56 h-40 bg-gradient-to-b from-white/0 to-white" />
          <div className="relative mx-auto grid max-w-7xl gap-8 px-4 py-8 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:px-8 lg:py-14">
            <div className="pt-6">
              <span className="inline-flex items-center gap-2 rounded-full bg-white/80 px-4 py-2 text-xs font-black uppercase tracking-[0.18em] text-slate-900 shadow-sm backdrop-blur">
                <Sparkles size={15} className="text-blue-700" /> Bengaluru MVP is live
              </span>
              <h1 className="mt-5 max-w-3xl text-5xl font-black leading-[0.95] tracking-tight text-slate-950 sm:text-6xl lg:text-7xl">
                Book your game. Lock your slot.
              </h1>
              <p className="mt-5 max-w-2xl text-base font-semibold leading-7 text-slate-700 sm:text-lg">
                Discover verified sports venues, compare slots, and pay securely online with Razorpay.
              </p>
              <form action="/search" className="mt-6 rounded-[1.75rem] border border-white/80 bg-white/92 p-3 shadow-2xl shadow-slate-900/12 backdrop-blur">
                <div className="grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
                  <label className="rounded-2xl bg-slate-100 px-4 py-3">
                    <span className="block text-xs font-black uppercase tracking-[0.14em] text-slate-500">Sport</span>
                    <select name="sport" className="mt-1 w-full bg-transparent text-base font-black outline-none">
                      <option value="">All sports</option>
                      {sportItems.map((sport) => (
                        <option key={sport} value={sport}>{sport}</option>
                      ))}
                    </select>
                  </label>
                  <label className="rounded-2xl bg-slate-100 px-4 py-3">
                    <span className="block text-xs font-black uppercase tracking-[0.14em] text-slate-500">Area</span>
                    <select name="area" className="mt-1 w-full bg-transparent text-base font-black outline-none">
                      <option value="">Bengaluru near me</option>
                      <option value="HSR Layout">HSR Layout</option>
                      <option value="Indiranagar">Indiranagar</option>
                      <option value="Koramangala">Koramangala</option>
                    </select>
                  </label>
                  <button className="inline-flex min-h-14 items-center justify-center gap-2 rounded-2xl bg-slate-950 px-6 text-base font-black text-white shadow-lg shadow-slate-900/20 transition hover:-translate-y-0.5 hover:bg-blue-700">
                    Find slots <ArrowRight size={19} />
                  </button>
                </div>
              </form>
              <div className="mt-6 grid grid-cols-3 gap-3">
                {[
                  ["Verified venues", ShieldCheck],
                  ["Pay at venue", WalletCards],
                  ["Clear policies", CalendarClock],
                ].map(([label, Icon]) => (
                  <div key={label as string} className="rounded-3xl bg-white/86 p-3 text-center shadow-sm ring-1 ring-black/5">
                    <Icon className="mx-auto text-emerald-600" size={21} />
                    <p className="mt-2 text-xs font-black text-slate-700">{label as string}</p>
                  </div>
                ))}
              </div>
            </div>
            <div className="grid content-end gap-4">
              <div className="rounded-[2rem] bg-slate-950 p-4 text-white shadow-2xl shadow-slate-900/30">
                <div className="rounded-[1.5rem] bg-gradient-to-br from-lime-300 via-cyan-300 to-blue-500 p-4 text-slate-950">
                  <p className="text-xs font-black uppercase tracking-[0.2em]">Tonight near you</p>
                  <h2 className="mt-8 text-4xl font-black tracking-tight">7 slots</h2>
                  <p className="mt-1 font-bold">HSR, Koramangala, Indiranagar</p>
                </div>
                <div className="mt-4 space-y-3">
                  {featured.slice(0, 3).map((venue) => (
                    <Link key={venue.id} href={`/venues/${venue.id}`} className="flex items-center justify-between rounded-2xl bg-white/10 p-3 transition hover:bg-white/15">
                      <span>
                        <span className="block font-black">{venue.name}</span>
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-white/70"><MapPin size={13} /> {venue.area}</span>
                      </span>
                      <span className="rounded-full bg-lime-300 px-3 py-1 text-xs font-black text-slate-950">Request</span>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <SectionHeader eyebrow="Choose your sport" title="Fast chips, zero drama" copy="Thumb-friendly discovery for players, parents, coaches, and squads." />
          <SportChips items={sportItems} />
        </section>

        <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <SectionHeader eyebrow="Play tonight" title="Popular venues" copy="Curated and slot-aware, so you do less calling and more playing." />
          {featured.length ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {featured.map((venue, index) => <VenueCard key={venue.id} venue={venue} priority={index === 0} />)}
            </div>
          ) : <EmptyState title="No venues live yet" copy="Approved Supabase venues will appear here once the city inventory is seeded." />}
        </section>

        <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <div className="rounded-[2rem] bg-slate-950 p-5 text-white sm:p-8">
            <div className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
              <div>
                <p className="text-xs font-black uppercase tracking-[0.2em] text-lime-300">Trust stack</p>
                <h2 className="mt-2 text-3xl font-black tracking-tight">Built for Indian booking reality.</h2>
                <p className="mt-3 text-sm font-medium leading-6 text-white/72">
                  Verified listings, clear rules, rain and cancellation policies, owner-managed availability, booking IDs, and support routes for first public MVP use.
                </p>
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                {["Verified play reviews", "Rain recovery credits", "Parent-safe details"].map((item) => (
                  <div key={item} className="rounded-3xl bg-white/10 p-4">
                    <BadgeCheck className="text-lime-300" />
                    <p className="mt-5 font-black">{item}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <SectionHeader eyebrow="Verified venues" title="Safe picks for parents and squads" />
          {verified.length ? (
            <div className="grid gap-5 md:grid-cols-3">
              {verified.map((venue) => <VenueCard key={venue.id} venue={venue} />)}
            </div>
          ) : <EmptyState title="No verified venues yet" copy="Verified venues will appear here after admin approval." />}
        </section>
      </main>
    </AppShell>
  );
}
