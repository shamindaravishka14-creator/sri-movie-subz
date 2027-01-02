import { ImageResponse } from "next/og";
import { getMediaBySlug } from "@/lib/data";
import { imageUrl } from "@/lib/format";
import type { MediaType } from "@/lib/types";

export const runtime = "edge";
export const alt = "SRI MOVIE CAFE movie preview";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

type Props = { params: Promise<{ kind: string; slug: string }> };

function mediaType(kind: string): MediaType | null {
  if (kind === "movies" || kind === "movie") return "movie";
  if (kind === "tvshows" || kind === "tv") return "tv";
  if (kind === "seasons" || kind === "season") return "season";
  if (kind === "episodes" || kind === "episode") return "episode";
  return null;
}

export default async function OpenGraphImage({ params }: Props) {
  const { kind, slug } = await params;
  const type = mediaType(kind);
  const media = type ? await getMediaBySlug(type, slug) : null;
  if (!media) {
    return new ImageResponse(
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#10131b", color: "white", fontSize: 56, fontWeight: 700 }}>SRI MOVIE CAFE</div>,
      { ...size },
    );
  }

  let poster: ArrayBuffer | null = null;
  if (media.poster_path) {
    try {
      const response = await fetch(imageUrl(media.poster_path, "w500"));
      if (response.ok) poster = await response.arrayBuffer();
    } catch {}
  }

  const posterDataUrl = poster ? `data:image/jpeg;base64,${btoa(String.fromCharCode(...new Uint8Array(poster)))}` : null;
  const year = media.release_date ? new Date(media.release_date).getFullYear() : "";
  const description = (media.overview || `Sinhala subtitles for ${media.title} at SRI MOVIE CAFE.`).replace(/\s+/g, " ").slice(0, 190);

  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", background: "#101116", color: "#f7f7f7", padding: 42, gap: 42, fontFamily: "Arial" }}>
      <div style={{ width: 340, height: 546, display: "flex", borderRadius: 22, overflow: "hidden", background: "#252832", alignItems: "center", justifyContent: "center" }}>
        {poster ? <img src={posterDataUrl!} width="340" height="546" style={{ width: "340px", height: "546px", objectFit: "cover" }} /> : <div style={{ fontSize: 32, color: "#aaa" }}>SRI MOVIE CAFE</div>}
      </div>
      <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", minWidth: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 30 }}>
          <span style={{ fontSize: 34, fontWeight: 800 }}>SRI MOVIE <span style={{ color: "#e24b55" }}>CAFE</span></span>
          <span style={{ fontSize: 17, letterSpacing: 4, color: "#aeb3c0" }}>{type === "movie" ? "MOVIE" : type === "tv" ? "TV SHOW" : (type || "movie").toUpperCase()}</span>
        </div>
        <div style={{ fontSize: 48, lineHeight: 1.12, fontWeight: 800, marginBottom: 24, display: "flex" }}>{media.title}</div>
        <div style={{ display: "flex", gap: 12, marginBottom: 26, color: "#c7cad2", fontSize: 22 }}>
          {year ? <span>{year}</span> : null}
          {media.runtime ? <span>· {media.runtime} min</span> : null}
          {Number(media.vote_average) > 0 ? <span>· ★ {Number(media.vote_average).toFixed(1)}</span> : null}
        </div>
        <div style={{ fontSize: 25, lineHeight: 1.4, color: "#c4c6ce", display: "flex" }}>{description}</div>
        <div style={{ marginTop: 28, fontSize: 20, color: "#8f96a5" }}>srimoviesubz.vercel.app</div>
      </div>
    </div>,
    { ...size },
  );
}
