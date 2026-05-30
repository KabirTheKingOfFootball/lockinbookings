import { BadgeCheck, Building2, Flag, LifeBuoy, ToggleRight, Users } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { StatCard } from "@/components/Dashboard";
import { EmptyState } from "@/components/EmptyState";
import { requireProfile } from "@/lib/db/auth";
import { listVenues } from "@/lib/db/queries";

export default async function AdminDashboard() {
  await requireProfile(["admin"]);
  const venues = await listVenues();
  const verifiedCount = venues.filter((venue) => venue.verified).length;

  return (
    <AppShell>
      <main className="mx-auto max-w-7xl px-4 pb-28 pt-8 sm:px-6 lg:px-8">
        <div className="rounded-[2rem] bg-slate-950 p-6 text-white">
          <p className="text-xs font-black uppercase tracking-[0.2em] text-lime-300">Internal admin</p>
          <h1 className="mt-2 text-4xl font-black tracking-tight">Review platform records</h1>
          <p className="mt-2 max-w-2xl text-sm font-bold text-white/70">
            Protected admin view. Destructive actions are intentionally not wired in this launch pass.
          </p>
        </div>
        <section className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <StatCard label="Visible venues" value={String(venues.length)} tone="orange" />
          <StatCard label="Verified venues" value={String(verifiedCount)} />
          <StatCard label="Support workflow" value="Manual" tone="blue" />
          <StatCard label="Convenience fee" value="₹17" tone="slate" />
          <StatCard label="Venue commission" value="7.7%" tone="lime" />
        </section>
        <section className="mt-6 grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="rounded-[1.75rem] bg-white p-5 shadow-xl shadow-slate-900/5">
            <h2 className="text-2xl font-black">Venue records</h2>
            <div className="mt-4 space-y-3">
              {venues.length ? venues.map((venue) => (
                <div key={venue.id} className="flex items-center justify-between rounded-2xl bg-slate-100 p-4">
                  <span>
                    <span className="block font-black">{venue.name}</span>
                    <span className="text-sm font-bold text-slate-600">{venue.area} · {venue.status}</span>
                  </span>
                  <span className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-black ${venue.verified ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}>
                    <BadgeCheck size={14} /> {venue.verified ? "Verified" : "Needs review"}
                  </span>
                </div>
              )) : <EmptyState title="No venues to review" copy="Approved and pending venues will appear here once Supabase has venue records." />}
            </div>
          </div>
          <div className="grid gap-3">
            {[
              ["Manage users", Users],
              ["Manage owners", Building2],
              ["Support tickets", LifeBuoy],
              ["Featured listing toggle", ToggleRight],
              ["City/category management", Flag],
            ].map(([label, Icon]) => (
              <button disabled key={label as string} className="flex items-center justify-between rounded-[1.5rem] bg-white p-4 text-left font-black text-slate-500 shadow-sm ring-1 ring-slate-200">
                <span className="inline-flex items-center gap-3"><Icon size={20} className="text-blue-600" /> {label as string}</span>
              </button>
            ))}
          </div>
        </section>
      </main>
    </AppShell>
  );
}
