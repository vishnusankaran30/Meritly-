"use server";

import { redirect } from "next/navigation";
import { isExam, isMedium } from "@/lib/constants";
import { createClient } from "@/lib/supabase/server";

export type OnboardingState = { error: string | null };

export async function saveProfile(
  _previous: OnboardingState,
  formData: FormData,
): Promise<OnboardingState> {
  const name = String(formData.get("name") ?? "").trim();
  const exams = [...new Set(formData.getAll("exams"))].filter(isExam);
  const medium = formData.get("medium");
  if (!name || name.length > 80) return { error: "Enter your name (up to 80 characters)." };
  if (exams.length === 0) return { error: "Choose at least one target exam." };
  if (!isMedium(medium)) return { error: "Choose your medium." };

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { error } = await supabase
    .from("profiles")
    .update({ name, exams, medium })
    .eq("id", user.id)
    .select("id")
    .single(); // errors if no row was updated
  if (error) {
    console.error("Saving profile failed:", error.message);
    return { error: "We could not save your details. Please try again." };
  }
  redirect("/home");
}
