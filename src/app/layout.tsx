import type { Metadata, Viewport } from "next";
import { Inter, Noto_Sans_Tamil } from "next/font/google";
import { PwaRegistrar } from "@/components/pwa/PwaRegistrar";
import "./globals.css";

// next/font self-hosts both fonts, so they also work offline.
const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const tamil = Noto_Sans_Tamil({ variable: "--font-tamil", subsets: ["tamil"] });

export const metadata: Metadata = {
  title: { default: "Meritly", template: "%s · Meritly" },
  description: "Your merit, your post. TNPSC preparation from the Samacheer Kalvi textbooks.",
  applicationName: "Meritly",
  appleWebApp: { capable: true, title: "Meritly", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  themeColor: "#26215C",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover", // needed for iPhone safe-area insets
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} ${tamil.variable} h-full antialiased`}>
      <body className="min-h-full font-sans">
        {children}
        <PwaRegistrar />
      </body>
    </html>
  );
}
