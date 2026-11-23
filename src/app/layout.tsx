import type { Metadata } from "next";
import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import { Providers } from "@/components/providers";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

const geist = Geist({
  variable: "--font-geist",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
const siteDescription =
  "Find a verified room, reserve your seat and pay the move-in amount online. Owners list rooms seat by seat and approve tenants in one place.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "RoomMate Hub · Rooms and roommates in Dhaka",
    template: "%s · RoomMate Hub",
  },
  description: siteDescription,
  applicationName: "RoomMate Hub",
  openGraph: {
    type: "website",
    siteName: "RoomMate Hub",
    locale: "en_BD",
    title: "RoomMate Hub · Rooms and roommates in Dhaka",
    description: siteDescription,
  },
  twitter: {
    card: "summary_large_image",
    title: "RoomMate Hub · Rooms and roommates in Dhaka",
    description: siteDescription,
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geist.variable} ${geistMono.variable} ${instrumentSerif.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-background">
        <Providers>
          {children}
          <Toaster position="top-center" />
        </Providers>
      </body>
    </html>
  );
}
