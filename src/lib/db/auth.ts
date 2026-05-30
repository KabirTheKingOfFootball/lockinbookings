import { redirect } from "next/navigation";
import { hasSupabaseConfig, createSupabaseServerClient } from "./client";

export type AppRole = "player" | "parent" | "coach" | "owner" | "admin" | "support";

export type CurrentProfile = {
  id: string;
  full_name: string | null;
  phone: string | null;
  email: string | null;
  role: AppRole;
  city: string | null;
  area: string | null;
};

export async function getCurrentUser() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;

  const { data, error } = await supabase.auth.getUser();
  if (error) return null;
  return data.user;
}

export async function getCurrentProfile(): Promise<CurrentProfile | null> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const { data } = await supabase
    .from("profiles")
    .select("id, full_name, phone, email, role, city, area")
    .eq("id", user.id)
    .maybeSingle();

  if (!data) return null;
  return data as CurrentProfile;
}

export async function requireProfile(allowedRoles?: AppRole[]) {
  if (!hasSupabaseConfig()) return null;

  const profile = await getCurrentProfile();
  if (!profile) redirect("/login?next=protected");

  if (allowedRoles?.length && !allowedRoles.includes(profile.role)) {
    redirect("/");
  }

  return profile;
}
