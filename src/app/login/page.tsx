import { Phone, ShieldCheck } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { hasSupabaseConfig } from "@/lib/db/client";
import { indianMobileError } from "@/lib/validation";
import { signInAction, signUpAction } from "./actions";

const statusMessages: Record<string, string> = {
  "missing-supabase": "Supabase is not configured yet. Add env vars before using real login.",
  "invalid-phone": indianMobileError,
  "invalid-signup": "Enter your name, email, phone, and a password with at least 6 characters.",
  "account-exists": "This email already has an account. Try logging in instead.",
  "check-email": "Account created. Check your email, confirm your account, then return here to login.",
  "missing-auth-code": "That confirmation link is missing its auth code. Try signing up again or request a fresh email.",
  "profile-setup-failed": "Login worked, but profile setup failed. Check that Supabase migrations and RLS policies are applied.",
  "Invalid login credentials": "Email or password is incorrect.",
  "Email not confirmed": "This account is still waiting for email verification.",
  email_not_confirmed: "This account is still waiting for email verification.",
  invalid_credentials: "Email or password is incorrect.",
  over_email_send_rate_limit: "Supabase is rate-limiting confirmation emails right now. Wait a few minutes, or temporarily turn off email confirmation in Supabase Auth settings while testing.",
  signup_failed: "Signup failed. Please try again.",
  login_failed: "Login failed. Please try again.",
};

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { status } = await searchParams;
  const supabaseReady = hasSupabaseConfig();
  const message = status ? statusMessages[status] ?? decodeURIComponent(status) : "";

  return (
    <AppShell>
      <main className="mx-auto grid min-h-[72vh] max-w-5xl place-items-center px-4 pb-28 pt-8 sm:px-6 lg:px-8">
        <section className="grid overflow-hidden rounded-[2rem] bg-white shadow-2xl shadow-slate-900/12 md:grid-cols-2">
          <div className="bg-gradient-to-br from-lime-300 via-cyan-300 to-blue-500 p-8 text-slate-950">
            <ShieldCheck size={42} />
            <h1 className="mt-20 text-4xl font-black tracking-tight">Login when you need it.</h1>
            <p className="mt-3 font-bold leading-7">Email auth is wired for players and venue owners. Admin access is assigned manually in Supabase.</p>
          </div>
          <div className="p-6">
            <p className="text-xs font-black uppercase tracking-[0.2em] text-blue-600">Supabase auth</p>
            <h2 className="mt-2 text-3xl font-black">Login or create account</h2>
            {!supabaseReady && (
              <p className="mt-4 rounded-2xl bg-amber-50 p-3 text-sm font-bold leading-6 text-amber-900">
                Add Supabase env vars to enable real auth. Local dev is still using the mock fallback.
              </p>
            )}
            {supabaseReady && (
              <p className="mt-4 rounded-2xl bg-emerald-50 p-3 text-sm font-bold leading-6 text-emerald-900">
                Login or create your Lock-in Bookings account.
              </p>
            )}
            {message && (
              <p className="mt-4 rounded-2xl bg-rose-50 p-3 text-sm font-bold leading-6 text-rose-800">
                {message}
              </p>
            )}
            <form action={signInAction} className="mt-5 space-y-3">
              <label className="block rounded-2xl bg-slate-100 px-4 py-3">
                <span className="text-xs font-black uppercase tracking-[0.14em] text-slate-500">Email</span>
                <input name="email" type="email" className="mt-2 w-full bg-transparent font-bold outline-none" placeholder="you@lockin.in" required />
              </label>
              <label className="block rounded-2xl bg-slate-100 px-4 py-3">
                <span className="text-xs font-black uppercase tracking-[0.14em] text-slate-500">Password</span>
                <input name="password" type="password" className="mt-2 w-full bg-transparent font-bold outline-none" placeholder="8+ characters" required />
              </label>
              <button className="w-full rounded-2xl bg-slate-950 px-5 py-4 font-black text-white">Login</button>
            </form>
            <form action={signUpAction} className="mt-6 space-y-3 border-t border-slate-200 pt-5">
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block rounded-2xl bg-slate-100 px-4 py-3">
                  <span className="text-xs font-black uppercase tracking-[0.14em] text-slate-500">Name</span>
                  <input name="fullName" className="mt-2 w-full bg-transparent font-bold outline-none" placeholder="Your name" required />
                </label>
                <label className="block rounded-2xl bg-slate-100 px-4 py-3">
                  <span className="flex items-center gap-2 text-xs font-black uppercase tracking-[0.14em] text-slate-500"><Phone size={14} /> Phone</span>
                  <input
                    name="phone"
                    className="mt-2 w-full bg-transparent font-bold outline-none"
                    placeholder="+91 mobile"
                    pattern="(?:\+?91[\s-]?)?[6-9][0-9]{4}[\s-]?[0-9]{5}"
                    title={indianMobileError}
                    required
                  />
                </label>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block rounded-2xl bg-slate-100 px-4 py-3">
                  <span className="text-xs font-black uppercase tracking-[0.14em] text-slate-500">Email</span>
                  <input name="email" type="email" className="mt-2 w-full bg-transparent font-bold outline-none" placeholder="new@lockin.in" required />
                </label>
                <label className="block rounded-2xl bg-slate-100 px-4 py-3">
                  <span className="text-xs font-black uppercase tracking-[0.14em] text-slate-500">Role</span>
                  <select name="role" className="mt-2 w-full bg-transparent font-bold outline-none">
                    <option value="player">Player</option>
                    <option value="owner">Owner</option>
                  </select>
                </label>
              </div>
              <label className="block rounded-2xl bg-slate-100 px-4 py-3">
                <span className="text-xs font-black uppercase tracking-[0.14em] text-slate-500">Password</span>
                <input name="password" type="password" className="mt-2 w-full bg-transparent font-bold outline-none" placeholder="8+ characters" required />
              </label>
              <button className="w-full rounded-2xl bg-lime-300 px-5 py-4 font-black text-slate-950">Create account</button>
            </form>
          </div>
        </section>
      </main>
    </AppShell>
  );
}
