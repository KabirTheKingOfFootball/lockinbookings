import { Ban, CalendarPlus, IndianRupee } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { EmptyState } from "@/components/EmptyState";
import { formatRupees } from "@/lib/data";
import { requireProfile } from "@/lib/db/auth";
import { listOwnerCourts, listOwnerSlots } from "@/lib/db/queries";

export default async function OwnerSlotsPage() {
  await requireProfile(["owner", "admin"]);
  const courts = await listOwnerCourts();
  const slots = await listOwnerSlots();

  return (
    <AppShell>
      <main className="mx-auto max-w-6xl px-4 pb-28 pt-8 sm:px-6 lg:px-8">
        <div className="rounded-[2rem] bg-slate-950 p-6 text-white">
          <p className="text-xs font-black uppercase tracking-[0.2em] text-lime-300">Slot management</p>
          <h1 className="mt-2 text-4xl font-black tracking-tight">Create, block, price</h1>
        </div>
        <section className="mt-6 grid gap-4 md:grid-cols-3">
          {courts.length ? courts.slice(0, 6).map((court) => (
            <article key={court.id} className="rounded-[1.5rem] bg-white p-4 shadow-sm ring-1 ring-slate-200">
              <h2 className="text-xl font-black">{court.name}</h2>
              <p className="font-bold text-slate-600">{court.sport} · {court.indoorOutdoor}</p>
              <p className="mt-4 text-2xl font-black">{formatRupees(court.pricePerHour)}/hr</p>
              <div className="mt-4 grid grid-cols-2 gap-2">
                <button className="inline-flex items-center justify-center gap-2 rounded-2xl bg-lime-300 px-3 py-3 text-sm font-black"><CalendarPlus size={16} /> Add</button>
                <button className="inline-flex items-center justify-center gap-2 rounded-2xl bg-rose-50 px-3 py-3 text-sm font-black text-rose-700"><Ban size={16} /> Block</button>
              </div>
            </article>
          )) : <EmptyState title="No courts yet" copy="Add courts or grounds to your venue before creating slots." href="/owner/venue" action="Edit venue" />}
        </section>
        <section className="mt-6 rounded-[1.75rem] bg-white p-5 shadow-xl shadow-slate-900/5">
          <h2 className="text-2xl font-black">Peak pricing preview</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {slots.length ? slots.slice(0, 8).map((slot) => (
              <div key={slot.id} className="rounded-2xl bg-slate-100 p-3">
                <p className="font-black">{slot.label} · {slot.startTime}</p>
                <p className="inline-flex items-center gap-1 text-sm font-bold text-slate-600"><IndianRupee size={14} /> {slot.price} · {slot.status}</p>
              </div>
            )) : <EmptyState title="No slots yet" copy="Create live inventory so players can lock a time without calling." />}
          </div>
        </section>
      </main>
    </AppShell>
  );
}
