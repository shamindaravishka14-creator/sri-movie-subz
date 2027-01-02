import { ImageResponse } from "next/og";
import { getSiteSettings } from "@/lib/data";

export const runtime = "edge";
export const alt = "SRI MOVIE CAFE - Sinhala subtitles";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpenGraphImage() {
  const settings = await getSiteSettings();
  const logo = settings.has_logo ? "https://srimoviesubz.vercel.app/api/site-assets/logo" : null;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", background: "linear-gradient(135deg, #071426 0%, #102c50 55%, #071426 100%)", color: "white", padding: 70 }}>
        {logo ? <img src={logo} style={{ width: 620, height: 220, objectFit: "contain" }} /> : <div style={{ display: "flex", fontSize: 76, fontWeight: 900, letterSpacing: -2 }}><span style={{ color: "#ffffff" }}>SRI </span><span style={{ color: "#43a5ff" }}>MOVIE </span><span style={{ color: "#ffffff" }}>CAFE</span></div>}
        <div style={{ width: 620, height: 4, background: "#328fff", marginTop: 25, marginBottom: 28, borderRadius: 10 }} />
        <div style={{ fontSize: 30, fontWeight: 700, color: "#dbeafe", letterSpacing: 3 }}>BEST SUBTITLES FREE DOWNLOAD</div>
        <div style={{ fontSize: 24, color: "#9cc9ff", marginTop: 35 }}>srimoviesubz.vercel.app</div>
      </div>
    ),
    { ...size }
  );
}