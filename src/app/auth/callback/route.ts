import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

/** Google OAuth lands here with a one-time code that we swap for a session. */
export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    // The (app) layout sends new users on to onboarding.
    if (!error) return NextResponse.redirect(new URL("/home", request.url));
  }
  return NextResponse.redirect(new URL("/login?error=oauth", request.url));
}
