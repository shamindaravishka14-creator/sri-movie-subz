import type { Metadata, Viewport } from "next";
import "server-only";
import { query } from "@/lib/db";
import { getSiteSettings } from "@/lib/data";
import "./globals.css";
import "./theme-overrides.css";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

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
  } catch {
    // Keep the stable fallback URL if the settings database is unavailable.
  }

  const faviconUrl = `/api/site-assets/favicon?v=${version}`;
  const homeShareImage = "https://srimoviesubz.vercel.app/opengraph-image";
  return {
    metadataBase: new URL("https://srimoviesubz.vercel.app"),
    title: { default: "SRI MOVIE CAFE", template: "%s | SRI MOVIE CAFE" },
    description: "Discover movies, TV shows, trailers and Sinhala subtitle links at SRI MOVIE CAFE.",
    openGraph: {
      type: "website",
      siteName: "SRI MOVIE CAFE",
      title: "SRI MOVIE CAFE",
      description: "Discover movies, TV shows and Sinhala subtitles at SRI MOVIE CAFE.",
      url: "https://srimoviesubz.vercel.app",
      images: [{ url: homeShareImage, width: 1200, height: 630, alt: "SRI MOVIE CAFE" }],
    },
    twitter: {
      card: "summary_large_image",
      title: "SRI MOVIE CAFE",
      description: "Movies, TV shows and Sinhala subtitles.",
      images: [homeShareImage],
    },
    other: {
      "google-site-verification": "jx560hQfdCkuFF_f1pEIb8SebsFZMtCzd4ohIWrcF-0",
    },
    icons: {
      icon: [{ url: faviconUrl, type: "image/png", sizes: "512x512" }],
      shortcut: [{ url: faviconUrl, type: "image/png", sizes: "512x512" }],
      apple: [{ url: faviconUrl, type: "image/png", sizes: "512x512" }],
    },
  };
}

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const settings = await getSiteSettings();
  return <html lang="en"><body>
    {settings.custom_visual_css ? <style id="site-custom-visual-css">{settings.custom_visual_css}</style> : null}
    <SiteHeader/><main className="site-main">{children}</main><SiteFooter/>
  </body></html>;
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};
