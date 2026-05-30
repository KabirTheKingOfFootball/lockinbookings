import type { AppRole } from "./auth";
import type { createSupabaseServerClient } from "./client";

type SupabaseServerClient = NonNullable<Awaited<ReturnType<typeof createSupabaseServerClient>>>;

export type AuthUserForProvisioning = {
  id: string;
  email?: string | null;
  user_metadata?: {
    full_name?: string;
    phone?: string;
    role?: string;
  };
};

export function safePublicRole(role?: string): AppRole {
  return (role === "owner" ? "owner" : "player") as AppRole;
}

export async function ensureProfileAndOwner(
  supabase: SupabaseServerClient,
  user: AuthUserForProvisioning,
  fallback?: { fullName?: string; phone?: string; role?: AppRole }
) {
  const { data: existingProfile } = await supabase
    .from("profiles")
    .select("role, full_name, phone")
    .eq("id", user.id)
    .maybeSingle();

  const role = (existingProfile?.role as AppRole | undefined) ?? safePublicRole(fallback?.role ?? user.user_metadata?.role);
  const fullName = fallback?.fullName ?? existingProfile?.full_name ?? user.user_metadata?.full_name ?? "";
  const phone = fallback?.phone ?? existingProfile?.phone ?? user.user_metadata?.phone ?? "";
  const email = user.email ?? "";

  const { error: profileError } = await supabase.from("profiles").upsert({
    id: user.id,
    full_name: fullName,
    phone,
    email,
    role,
  });

  if (profileError) {
    throw new Error(profileError.message);
  }

  if (role !== "owner") return role;

  const { data: existingOwner } = await supabase
    .from("owners")
    .select("id")
    .eq("profile_id", user.id)
    .maybeSingle();

  if (!existingOwner) {
    const { error: ownerError } = await supabase.from("owners").insert({
      profile_id: user.id,
      business_name: `${fullName || "New"} Venue Operator`,
      contact_name: fullName || "Owner",
      phone,
      email,
      status: "pending",
    });

    if (ownerError) {
      throw new Error(ownerError.message);
    }
  }

  return role;
}
