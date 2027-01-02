import { ImageResponse } from "next/og";
import { getMediaBySlug, getSiteSettings } from "@/lib/data";
import { imageUrl } from "@/lib/format";

export const runtime = "edge";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

type Props = { params: Promise<{ slug: string }> };

export default async function OpenGraphImage({ params }: Props) {
  const { slug } = await params;
  const media = (await getMediaBySlug("movie", slug)) || (await getMediaBySlug("tv", slug));
  if (!media) {
    return new ImageResponse(<div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#071426", color: "white", fontSize: 56, fontWeight: 800 }}>SRI MOVIE CAFE</div>, { ...size });
  }
  const settings = await getSiteSettings();
  const logo = settings.has_logo ? "https://srimoviesubz.vercel.app/api/site-assets/logo" : null;
  const poster = media.poster_path ? imageUrl(media.poster_path, "w780") : null;
  const synopsis = (media.overview || `Sinhala subtitles for ${media.title} at SRI MOVIE CAFE.`).replace(/\\s+/g, " ").slice(0, 230);
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "row", padding: 42, gap: 42, background: "linear-gradient(125deg, #061225 0%, #102b4d 58%, #071426 100%)", color: "#ffffff" }}>
        <div style={{ width: 350, height: 546, display: "flex", flexShrink: 0, borderRadius: 22, overflow: "hidden", background: "#183657", boxShadow: "0 12px 40px rgba(0,0,0,.4)" }}>
          {poster ? <img src={poster} width="350" height="546" style={{ width: "350px", height: "546px", objectFit: "cover" }} /> : <div style={{ display: "flex", alignItems: "center", justifyContent: "center", fontSize: 34, color: "#9cc9ff" }}>MOVIE POSTER</div>}
        </div>
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", minWidth: 0 }}>
          {logo ? <img src={logo} style={{ width: 340, height: 100, objectFit: "contain", objectPosition: "left center", marginBottom: 18 }} /> : <div style={{ fontSize: 34, fontWeight: 900, marginBottom: 20 }}><span style={{ color: "#ffffff" }}>SRI </span><span style={{ color: "#43a5ff" }}>MOVIE </span><span style={{ color: "#ffffff" }}>CAFE</span></div>}
          <div style={{ fontSize: 19, color: "#68baff", fontWeight: 800, letterSpacing: 3, marginBottom: 16 }}>{media.type === "movie" ? "MOVIE" : "TV SHOW"} · SINHALA SUBTITLES</div>
          <div style={{ fontSize: 46, lineHeight: 1.12, fontWeight: 900, marginBottom: 18, display: "flex" }}>{media.title}</div>
          <div style={{ fontSize: 23, lineHeight: 1.4, color: "#d6e5f7", display: "flex" }}>{synopsis}</div>
          <div style={{ display: "flex", alignItems: "center", marginTop: 26, fontSize: 20, color: "#80c4ff", fontWeight: 700 }}>★ {Number(media.vote_average || 0).toFixed(1)} TMDB <span style={{ marginLeft: 20, color: "#9eb5d1" }}>srimoviesubz.vercel.app</span></div>
        </div>
      </div>
    ),
    { ...size }
  );
}