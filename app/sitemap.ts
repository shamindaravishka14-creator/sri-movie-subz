import type { MetadataRoute } from "next";
import { query } from "@/lib/db";

const SITE_URL = "https://srimoviesubz.vercel.app";

// Read the live published catalogue from Neon at request time.
export const dynamic = "force-dynamic";

type SitemapMedia = {
  type: "movie" | "tv" | "season" | "episode";
  slug: string;
  updated_at: string | Date | null;
};

const mediaPath = (media: SitemapMedia) => {
  const section =
    media.type === "movie" ? "movies" :
    media.type === "tv" ? "tvshows" :
    media.type === "season" ? "seasons" : "episodes";

  return `/${section}/${encodeURIComponent(media.slug)}`;
};

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  const staticPages: MetadataRoute.Sitemap = [
    { url: SITE_URL, lastModified: now, changeFrequency: "daily", priority: 1 },
    { url: `${SITE_URL}/movies`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: `${SITE_URL}/tvshows`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: `${SITE_URL}/trending`, lastModified: now, changeFrequency: "daily", priority: 0.7 },
    { url: `${SITE_URL}/top-imdb`, lastModified: now, changeFrequency: "weekly", priority: 0.6 },
  ];

  try {
    const media = await query<SitemapMedia>(
      `SELECT type, slug, updated_at
       FROM media
       WHERE status = 'published'
         AND type IN ('movie', 'tv', 'season', 'episode')
         AND slug IS NOT NULL
         AND slug <> ''
       ORDER BY updated_at DESC NULLS LAST`,
    );

    const mediaPages: MetadataRoute.Sitemap = media.map((item) => ({
      url: `${SITE_URL}${mediaPath(item)}`,
      lastModified: item.updated_at ? new Date(item.updated_at) : now,
      changeFrequency: "weekly",
      priority: item.type === "movie" || item.type === "tv" ? 0.8 : 0.6,
    }));

    return [...staticPages, ...mediaPages];
  } catch (error) {
    console.error("Unable to load media URLs for sitemap:", error);
    return staticPages;
  }
}
