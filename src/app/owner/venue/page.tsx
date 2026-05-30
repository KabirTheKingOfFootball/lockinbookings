import { ImagePlus, Save } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { EmptyState } from "@/components/EmptyState";
import { requireProfile } from "@/lib/db/auth";
import { listOwnerVenues } from "@/lib/db/queries";

export default async function OwnerVenueEditor() {
  await requireProfile(["owner", "admin"]);
  const venue = (await listOwnerVenues())[0];
  return (
    <AppShell>
      <main className="mx-auto max-w-5xl px-4 pb-28 pt-8 sm:px-6 lg:px-8">
        <div className="rounded-[2rem] bg-slate-950 p-6 text-white">
          <p className="text-xs font-black uppercase tracking-[0.2em] text-lime-300">Venue management</p>
          <h1 className="mt-2 text-4xl font-black tracking-tight">Edit venue details</h1>
        </div>
        {venue ? <section className="mt-6 grid gap-4 rounded-[1.75rem] bg-white p-5 shadow-xl shadow-slate-900/5">
          {["Name", "Area", "Address", "Emergency contact", "Cancellation policy", "Rain policy", "Venue rules"].map((label) => (
            <label key={label} className="rounded-2xl bg-slate-100 px-4 py-3">
              <span className="text-xs font-black uppercase tracking-[0.16em] text-slate-500">{label}</span>
              <input className="mt-2 w-full bg-transparent font-bold outline-none" defaultValue={label === "Name" ? venue.name : label === "Area" ? venue.area : ""} placeholder={`Update ${label.toLowerCase()}`} />
            </label>
          ))}
          <button className="inline-flex items-center justify-center gap-2 rounded-2xl bg-slate-950 px-5 py-4 font-black text-white"><ImagePlus size={18} /> Upload/edit photos placeholder</button>
          <button disabled className="inline-flex items-center justify-center gap-2 rounded-2xl bg-slate-200 px-5 py-4 font-black text-slate-500"><Save size={18} /> Saving disabled for launch QA</button>
        </section> : (
          <section className="mt-6">
            <EmptyState title="No owner venue connected" copy="Sign up as an owner, then create or connect your first venue in Supabase." />
          </section>
        )}
      </main>
    </AppShell>
  );
}
