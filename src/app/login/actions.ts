"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createSupabaseServerClient, hasSupabaseConfig } from "@/lib/db/client";
import { ensureProfileAndOwner, safePublicRole } from "@/lib/db/provisioning";
import { isValidIndianMobile, normalizeIndianMobile } from "@/lib/validation";

function getFormString(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

async function getEmailRedirectTo(nextPath: string) {
  const headerStore = await headers();
  const forwardedHost = headerStore.get("x-forwarded-host");
  const host = forwardedHost ?? headerStore.get("host") ?? "localhost:3001";
  const forwardedProto = headerStore.get("x-forwarded-proto");
  const rawOrigin = headerStore.get("origin") ?? `${forwardedProto ?? "http"}://${host}`;
  const parsedOrigin = new URL(rawOrigin);

  if (parsedOrigin.hostname === "127.0.0.1" || parsedOrigin.hostname === "localhost" || parsedOrigin.hostname === "::1") {
    parsedOrigin.protocol = "http:";
    parsedOrigin.hostname = "localhost";
    parsedOrigin.port = parsedOrigin.port || "3001";
  }

  return `${parsedOrigin.origin}/auth/callback?next=${encodeURIComponent(nextPath)}`;
}

export async function signUpAction(formData: FormData) {
  if (!hasSupabaseConfig()) {
    redirect("/login?status=missing-supabase");
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) redirect("/login?status=missing-supabase");

  const email = getFormString(formData, "email");
  const password = getFormString(formData, "password");
  const fullName = getFormString(formData, "fullName");
  const rawPhone = getFormString(formData, "phone");
  const phone = normalizeIndianMobile(rawPhone);
  const role = safePublicRole(getFormString(formData, "role"));
  const nextPath = role === "owner" ? "/owner" : "/bookings";

  if (!isValidIndianMobile(rawPhone)) {
    redirect("/login?status=invalid-phone");
  }

  if (!email || password.length < 6 || fullName.length < 2) {
    redirect("/login?status=invalid-signup");
  }

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: fullName,
        phone,
        role,
      },
      emailRedirectTo: await getEmailRedirectTo(nextPath),
    },
  });

  if (error || !data.user) {
    redirect(`/login?status=${encodeURIComponent(error?.code ?? error?.message ?? "signup_failed")}`);
  }

  if (Array.isArray(data.user.identities) && data.user.identities.length === 0) {
    redirect("/login?status=account-exists");
  }

  if (!data.session) {
    redirect("/login?status=check-email");
  }

  await ensureProfileAndOwner(supabase, data.user, { fullName, phone, role });

  redirect(nextPath);
}

export async function signInAction(formData: FormData) {
  if (!hasSupabaseConfig()) {
    redirect("/login?status=missing-supabase");
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) redirect("/login?status=missing-supabase");

  const email = getFormString(formData, "email");
  const password = getFormString(formData, "password");

  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error || !data.user) {
    redirect(`/login?status=${encodeURIComponent(error?.code ?? error?.message ?? "login_failed")}`);
  }

  let role;
  try {
    role = await ensureProfileAndOwner(supabase, data.user);
  } catch {
    redirect("/login?status=profile-setup-failed");
  }

  if (role === "admin") redirect("/admin");
  if (role === "owner") redirect("/owner");
  redirect("/bookings");
}

export async function signOutAction() {
  const supabase = await createSupabaseServerClient();
  await supabase?.auth.signOut();
  redirect("/");
}
