import { NextResponse } from "next/server";
import { createSupabaseServerClient, hasSupabaseConfig } from "@/lib/db/client";
import { ensureProfileAndOwner } from "@/lib/db/provisioning";

function safeNextPath(value: string | null) {
  if (!value || !value.startsWith("/") || value.startsWith("//")) return "/bookings";
  return value;
}

export async function GET(request: Request) {
  const requestUrl = new URL(request.url);
  const authError = requestUrl.searchParams.get("error");
  const authErrorDescription = requestUrl.searchParams.get("error_description");
  const code = requestUrl.searchParams.get("code");
  const nextPath = safeNextPath(requestUrl.searchParams.get("next"));

  if (authError) {
    return NextResponse.redirect(
      new URL(`/login?status=${encodeURIComponent(authErrorDescription ?? authError)}`, requestUrl.origin)
    );
  }

  if (!hasSupabaseConfig()) {
    return NextResponse.redirect(new URL("/login?status=missing-supabase", requestUrl.origin));
  }

  if (!code) {
    return NextResponse.redirect(new URL("/login?status=missing-auth-code", requestUrl.origin));
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.redirect(new URL("/login?status=missing-supabase", requestUrl.origin));
  }

  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) {
    return NextResponse.redirect(new URL(`/login?status=${encodeURIComponent(error.code ?? error.message)}`, requestUrl.origin));
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    try {
      const role = await ensureProfileAndOwner(supabase, user);
      if (role === "admin") return NextResponse.redirect(new URL("/admin", requestUrl.origin));
      if (role === "owner") return NextResponse.redirect(new URL("/owner", requestUrl.origin));
      return NextResponse.redirect(new URL("/bookings", requestUrl.origin));
    } catch {
      return NextResponse.redirect(new URL("/login?status=profile-setup-failed", requestUrl.origin));
    }
  }

  return NextResponse.redirect(new URL(nextPath, requestUrl.origin));
}
