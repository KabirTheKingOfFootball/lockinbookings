import { Rocket, ShieldCheck, Smartphone } from "lucide-react";
import { AppShell } from "@/components/AppShell";

export default function AboutPage() {
  return (
    <AppShell>
      <main className="mx-auto max-w-5xl px-4 pb-28 pt-8 sm:px-6 lg:px-8">
        <div className="rounded-[2rem] bg-slate-950 p-8 text-white">
          <p className="text-xs font-black uppercase tracking-[0.2em] text-lime-300">About Lock-in</p>
          <h1 className="mt-2 text-5xl font-black tracking-tight">Sports venues, locked in.</h1>
          <p className="mt-4 max-w-3xl text-lg font-semibold leading-8 text-white/72">Lock-in Bookings is a mobile-first sports facility booking operating system for India: discovery for players, operations for owners, trust for parents, and clean data for the Lock-in team.</p>
        </div>
        <section className="mt-6 grid gap-4 md:grid-cols-3">
          {[
            ["Mobile-first", "Thumb-friendly search, cards, filters, checkout, and sticky CTAs.", Smartphone],
            ["Trust-first", "Verified badges, policies, support tickets, no-payment requests, and verified play reviews.", ShieldCheck],
            ["One-city focus", "Bengaluru MVP first, then scale with real data, payments, and notifications.", Rocket],
          ].map(([title, copy, Icon]) => (
            <div key={title as string} className="rounded-[1.5rem] bg-white p-5 shadow-sm ring-1 ring-slate-200">
              <Icon className="text-blue-600" />
              <h2 className="mt-8 text-xl font-black">{title as string}</h2>
              <p className="mt-2 text-sm font-semibold leading-6 text-slate-600">{copy as string}</p>
            </div>
          ))}
        </section>
      </main>
    </AppShell>
  );
}
