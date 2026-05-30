import { Mail, MapPin, Phone } from "lucide-react";
import { AppShell } from "@/components/AppShell";

export default function ContactPage() {
  return (
    <AppShell>
      <main className="mx-auto max-w-5xl px-4 pb-28 pt-8 sm:px-6 lg:px-8">
        <div className="rounded-[2rem] bg-gradient-to-br from-lime-300 via-cyan-300 to-blue-500 p-8 text-slate-950">
          <p className="text-xs font-black uppercase tracking-[0.2em]">Contact</p>
          <h1 className="mt-2 text-5xl font-black tracking-tight">Let’s lock in more play.</h1>
        </div>
        <section className="mt-6 grid gap-4 md:grid-cols-3">
          {[
            ["Email", "hello@lockinbookings.in", Mail],
            ["Phone", "+91 90000 00000", Phone],
            ["City", "Bengaluru MVP", MapPin],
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
