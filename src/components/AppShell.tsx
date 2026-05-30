import { CalendarCheck, Home, LifeBuoy, LogOut, Search, ShieldCheck, UserRound } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentProfile } from "@/lib/db/auth";
import { createSupabaseServerClient } from "@/lib/db/client";
import { Brand } from "./Brand";

const nav = [
  { href: "/search", label: "Find slots", icon: Search },
  { href: "/support", label: "Support", icon: LifeBuoy },
];

async function signOut() {
  "use server";

  const supabase = await createSupabaseServerClient();
  await supabase?.auth.signOut();
  redirect("/");
}

export async function AppShell({ children }: { children: React.ReactNode }) {
  const profile = await getCurrentProfile();
  const role = profile?.role;

  const accountLinks = profile
    ? [
        ...(role === "admin" ? [{ href: "/admin", label: "Admin" }] : []),
        ...(role === "owner" || role === "admin" ? [{ href: "/owner", label: "Owner" }] : []),
        { href: "/bookings", label: "Bookings" },
      ]
    : [];

  return (
    <div className="min-h-screen bg-[#f8faf8] text-slate-950">
      <header className="sticky top-0 z-40 border-b border-white/70 bg-white/85 backdrop-blur-xl">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Brand />
          <nav className="hidden items-center gap-2 md:flex">
            {nav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="rounded-full px-4 py-2 text-sm font-bold text-slate-700 transition hover:bg-slate-100 hover:text-slate-950"
              >
                {item.label}
              </Link>
            ))}
            {accountLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="rounded-full px-4 py-2 text-sm font-bold text-slate-700 transition hover:bg-slate-100 hover:text-slate-950"
              >
                {item.label}
              </Link>
            ))}
          </nav>
          {profile ? (
            <form action={signOut} className="hidden md:block">
              <button className="inline-flex items-center gap-2 rounded-full bg-slate-950 px-4 py-2 text-sm font-black text-white shadow-lg shadow-slate-900/15 transition hover:-translate-y-0.5 hover:bg-blue-700">
                <LogOut size={16} /> Logout
              </button>
            </form>
          ) : (
            <Link
              href="/login"
              className="hidden rounded-full bg-slate-950 px-4 py-2 text-sm font-black text-white shadow-lg shadow-slate-900/15 transition hover:-translate-y-0.5 hover:bg-blue-700 md:inline-flex"
            >
              Login
            </Link>
          )}
          <Link href={profile ? "/bookings" : "/login"} className="grid size-11 place-items-center rounded-full bg-slate-950 text-white md:hidden">
            <UserRound size={19} />
          </Link>
        </div>
      </header>
      {children}
      <footer className="border-t border-slate-200 bg-white pb-24 pt-8 md:pb-8">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 text-sm font-semibold text-slate-600 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
          <p>Lock-in Bookings is a sports venue booking website. Razorpay checkout can be enabled when payment keys are ready.</p>
          <div className="flex flex-wrap gap-4">
            <Link href="/terms" className="hover:text-slate-950">Terms</Link>
            <Link href="/privacy" className="hover:text-slate-950">Privacy</Link>
            <Link href="/policies" className="hover:text-slate-950">Policies</Link>
            <Link href="/support" className="hover:text-slate-950">Support</Link>
          </div>
        </div>
      </footer>
      <nav className="fixed inset-x-3 bottom-3 z-50 grid grid-cols-4 rounded-[1.35rem] border border-white/70 bg-slate-950/92 p-2 text-white shadow-2xl shadow-slate-900/30 backdrop-blur-xl md:hidden">
        {[
          { href: "/", label: "Home", icon: Home },
          { href: "/search", label: "Search", icon: Search },
          { href: "/bookings", label: "Bookings", icon: CalendarCheck },
          { href: role === "admin" ? "/admin" : "/owner", label: role === "admin" ? "Admin" : "Owner", icon: ShieldCheck },
        ].map((item) => (
          <Link key={item.href} href={item.href} className="flex flex-col items-center gap-1 rounded-2xl px-2 py-2 text-[11px] font-bold text-white/80 transition hover:bg-white/10 hover:text-white">
            <item.icon size={18} />
            {item.label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
