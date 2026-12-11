import { redirect } from "next/navigation";

// The public landing page arrives in Phase 6; until then go straight to the app.
export default function RootPage() {
  redirect("/home");
}
