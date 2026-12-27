import type { Metadata, Viewport } from "next";
import "./globals.css";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

export const metadata: Metadata = {
  title: { default: "SRI MOVIE CAFE", template: "%s | SRI MOVIE CAFE" },
  description: "Discover movies, TV shows, trailers and subtitle links at SRI MOVIE CAFE.",
  icons: { icon: "/api/site-assets/favicon", shortcut: "/api/site-assets/favicon" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body><SiteHeader/><main className="site-main">{children}</main><SiteFooter/></body></html>;
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};
