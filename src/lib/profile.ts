import { redirect } from "next/navigation";
import { cache } from "react";
import { isSupabaseConfigured } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";
import type { Profile } from "@/types/database";

/** The signed-in user's profile (once per request). Redirects if signed out. */
export const requireProfile = cache(async (): Promise<Profile> => {
  if (!isSupabaseConfigured) redirect("/login");
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();
  if (error) throw new Error(`Could not load profile: ${error.message}`);
  return data;
});

export const isOnboarded = (profile: Profile) =>
  Boolean(profile.name && profile.exams?.length && profile.medium);
