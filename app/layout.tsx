import type { Metadata, Viewport } from "next";
import "server-only";
import { query } from "@/lib/db";
import { getAdSlots } from "@/lib/data";
import "./globals.css";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { AdSlot } from "@/components/ad-slot";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  let version = "1";
  try {
    const rows = await query<{ updated_at: string | Date }>(
      "SELECT updated_at FROM site_settings WHERE key='favicon_data' LIMIT 1",
    );
    if (rows[0]?.updated_at) {
      const timestamp = new Date(rows[0].updated_at).getTime();
      if (Number.isFinite(timestamp)) version = String(timestamp);
    }
  } catch {}

  const faviconUrl = "/api/site-assets/favicon?v=" + encodeURIComponent(version);
  return {
    title: { default: "SRI MOVIE CAFE", template: "%s | SRI MOVIE CAFE" },
    description: "Discover movies, TV shows, trailers and subtitle links at SRI MOVIE CAFE.",
    icons: {
      icon: [{ url: faviconUrl, type: "image/png", sizes: "512x512" }],
      shortcut: [{ url: faviconUrl, type: "image/png", sizes: "512x512" }],
      apple: [{ url: faviconUrl, type: "image/png", sizes: "512x512" }],
    },
  };
}

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const ad = await getAdSlots();

  return (
    <html lang="en">
      <body>
        <SiteHeader />
        <AdSlot ad={ad} />
        <main className="site-main">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};
