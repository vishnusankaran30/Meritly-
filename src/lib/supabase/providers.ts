import { SUPABASE_ANON_KEY, SUPABASE_URL } from "@/lib/env";

/**
 * Whether Google sign-in is switched on. OAuth is a full-page redirect, so a
 * disabled provider would otherwise strand the user on a raw JSON error.
 */
export async function isGoogleEnabled(): Promise<boolean> {
  try {
    const response = await fetch(`${SUPABASE_URL}/auth/v1/settings`, {
      headers: { apikey: SUPABASE_ANON_KEY },
    });
    if (!response.ok) return true; // can't tell: let the sign-in attempt decide
    const settings: { external?: { google?: boolean } } = await response.json();
    return settings.external?.google !== false;
  } catch {
    return true;
  }
}
