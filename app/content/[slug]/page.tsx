import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Captions, Star } from "lucide-react";
import type { Metadata } from "next";
import { getMediaBySlug, getMediaLinks } from "@/lib/data";
import { imageUrl, mediaPath, safeExternalUrl } from "@/lib/format";
import type { Media, MediaType } from "@/lib/types";

const SITE_URL = "https://srimoviesubz.vercel.app";
type Props = { params: Promise<{ slug: string }> };

async function findMedia(slug: string): Promise<Media | null> {
  return (await getMediaBySlug("movie", slug)) || (await getMediaBySlug("tv", slug));
}

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const media = await findMedia(slug);
  if (!media) return { title: "SRI MOVIE CAFE" };

  const url = `${SITE_URL}/content/${media.slug}`;
  // Use the original TMDB poster as the social preview image. Direct image URLs
  // are more consistently fetched by WhatsApp and other link-preview crawlers.
  const shareImage = media.poster_path ? imageUrl(media.poster_path, "w780") : `${SITE_URL}/opengraph-image`;
  const title = `${media.title} | Sinhala Subtitles`;
  const description = (media.overview || `Download Sinhala subtitles for ${media.title} at SRI MOVIE CAFE.`).replace(/\s+/g, " ").slice(0, 280);

  return {
    metadataBase: new URL(SITE_URL),
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      siteName: "SRI MOVIE CAFE",
      url,
      title,
      description,
      images: [{
        url: shareImage,
        width: media.poster_path ? 780 : 1200,
        height: media.poster_path ? 1170 : 630,
        alt: `${media.title} - SRI MOVIE CAFE`,
      }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [shareImage],
    },
  };
}

export default async function SharedContentPage({ params }: Props) {
  const { slug } = await params;
  const media = await findMedia(slug);
  if (!media) notFound();

  const links = await getMediaLinks(media.id);
  const subtitleLinks = links.filter((link) => link.kind === "subtitle" && Boolean(safeExternalUrl(link.url)));
  const poster = imageUrl(media.poster_path, "w500");
  const destination = mediaPath(media);

  return (
    <div className="detail-page">
      <div className="detail-backdrop" style={media.backdrop_path ? { backgroundImage: `linear-gradient(90deg,rgba(8,10,16,.97),rgba(8,10,16,.76) 55%,rgba(8,10,16,.66)),url(${imageUrl(media.backdrop_path, "w780")})` } : undefined} />
      <div className="detail-container">
        <Link href="/" className="back-link"><ArrowLeft size={15} /> SRI MOVIE CAFE</Link>
        <div className="detail-main">
          <div className="detail-poster"><img src={poster} alt={`${media.title} poster`} /></div>
          <div className="detail-copy">
            <span className="eyebrow">SRI MOVIE CAFE · {media.type === "movie" ? "MOVIE" : "TV SHOW"}</span>
            <h1>{media.title}</h1>
            <div className="detail-meta"><span><Star size={15} fill="currentColor" /> {Number(media.vote_average || 0).toFixed(1)} TMDB</span><span>SINHALA SUBTITLES</span></div>
            {media.tagline ? <p className="detail-tagline">{media.tagline}</p> : null}
            <p className="detail-overview">{media.overview || `Find Sinhala subtitles for ${media.title} at SRI MOVIE CAFE.`}</p>
            <div className="detail-actions">
              <Link className="button button-primary" href={destination}><Captions size={17} /> View Movie & Subtitles</Link>
            </div>
          </div>
        </div>
        {subtitleLinks.length ? <div className="subtitle-download-actions">
          {subtitleLinks.map((link) => {
            const url = safeExternalUrl(link.url);
            return url ? <a className="subtitle-download-button" href={url} key={link.id} target="_blank" rel="noopener noreferrer"><Captions size={18} /><span>{link.label || "Download Subtitles"}</span></a> : null;
          })}
        </div> : null}
      </div>
    </div>
  );
}
