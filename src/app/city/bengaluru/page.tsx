import { AppShell } from "@/components/AppShell";
import { SectionHeader } from "@/components/SectionHeader";
import { SportChips } from "@/components/SportChips";
import { VenueCard } from "@/components/VenueCard";
import { EmptyState } from "@/components/EmptyState";
import { listSports, listVenues } from "@/lib/db/queries";

export default async function CityPage() {
  const venues = await listVenues();
  const sportItems = await listSports();

  return (
    <AppShell>
      <main className="mx-auto max-w-7xl px-4 pb-28 pt-8 sm:px-6 lg:px-8">
        <div className="rounded-[2rem] bg-gradient-to-br from-lime-300 via-cyan-300 to-blue-500 p-6 text-slate-950">
          <p className="text-xs font-black uppercase tracking-[0.2em]">One-city MVP</p>
          <h1 className="mt-2 text-4xl font-black tracking-tight">Lock-in Bengaluru</h1>
          <p className="mt-2 max-w-2xl font-semibold">Curated venues first, live slots second, all-India later. Proper Arjun focus, one target at a time.</p>
        </div>
        <div className="mt-6"><SportChips items={sportItems} /></div>
        <section className="mt-8">
          <SectionHeader title="City picks" copy="Verified and popular Bengaluru venues seeded for MVP." />
          {venues.length ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {venues.map((venue) => <VenueCard key={venue.id} venue={venue} />)}
            </div>
          ) : <EmptyState title="No Bengaluru venues yet" copy="Run the Supabase seed migration to load the first city inventory." />}
        </section>
      </main>
    </AppShell>
  );
}
