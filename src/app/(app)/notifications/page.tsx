import type { Metadata } from "next";
import { PlaceholderPage } from "@/components/PlaceholderPage";

export const metadata: Metadata = { title: "Notifications" };

export default function NotificationsPage() {
  return <PlaceholderPage title="Notifications" description="No notifications yet. Reminders arrive in Phase 6." />;
}
