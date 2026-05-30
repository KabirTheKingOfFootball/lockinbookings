import { CircleAlert, LifeBuoy, ShieldCheck } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { indianMobileError } from "@/lib/validation";

export default function SupportPage() {
  return (
    <AppShell>
      <main className="mx-auto max-w-6xl px-4 pb-28 pt-8 sm:px-6 lg:px-8">
        <div className="rounded-[2rem] bg-gradient-to-br from-lime-300 via-cyan-300 to-blue-500 p-6 text-slate-950">
          <p className="text-xs font-black uppercase tracking-[0.2em]">Support and policies</p>
          <h1 className="mt-2 text-4xl font-black tracking-tight">Clear help before and after play</h1>
          <p className="mt-2 max-w-2xl font-bold">Cancellation, rain, parent-safety, privacy, payment, and grievance help for booking requests.</p>
        </div>
        <section className="mt-6 grid gap-5 lg:grid-cols-[1fr_0.9fr]">
          <form className="rounded-[1.75rem] bg-white p-5 shadow-xl shadow-slate-900/5">
            <h2 className="text-2xl font-black">Create support ticket</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {["Name", "Phone", "Booking ID optional", "Issue type"].map((label) => (
                <label key={label} className="rounded-2xl bg-slate-100 px-4 py-3">
                  <span className="text-xs font-black uppercase tracking-[0.16em] text-slate-500">{label}</span>
                  <input
                    className="mt-2 w-full bg-transparent font-bold outline-none"
                    placeholder={label}
                    title={label === "Phone" ? indianMobileError : undefined}
                    pattern={label === "Phone" ? "^(?:\\+?91[\\s-]?)?[6-9]\\d{4}[\\s-]?\\d{5}$" : undefined}
                  />
                </label>
              ))}
            </div>
            <label className="mt-3 block rounded-2xl bg-slate-100 px-4 py-3">
              <span className="text-xs font-black uppercase tracking-[0.16em] text-slate-500">Message</span>
              <textarea className="mt-2 min-h-32 w-full bg-transparent font-bold outline-none" placeholder="Tell us what happened" />
            </label>
            <button className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-slate-950 px-5 py-4 font-black text-white"><LifeBuoy size={18} /> Prepare support request</button>
          </form>
          <div className="space-y-4">
            {[
              ["Payment safety", "Razorpay checkout can be enabled later. Until then, demo booking requests do not collect online payment.", ShieldCheck],
              ["Junior bookings", "Parents can see hygiene, lighting, parking, emergency contact, and guardian notes before booking.", CircleAlert],
              ["Privacy", "Collect only what MVP needs: name, phone, booking details, support context. No unnecessary sensitive data.", ShieldCheck],
            ].map(([title, copy, Icon]) => (
              <div key={title as string} className="rounded-[1.5rem] bg-white p-5 shadow-sm ring-1 ring-slate-200">
                <Icon className="text-emerald-600" />
                <h2 className="mt-4 text-xl font-black">{title as string}</h2>
                <p className="mt-2 text-sm font-semibold leading-6 text-slate-600">{copy as string}</p>
              </div>
            ))}
          </div>
        </section>
      </main>
    </AppShell>
  );
}
