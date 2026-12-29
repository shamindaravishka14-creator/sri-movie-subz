export type MediaType = "movie" | "tv" | "season" | "episode";

export type Media = {
  id: string;
  type: MediaType;
  tmdb_id: number | null;
  imdb_id: string | null;
  parent_id: string | null;
  slug: string;
  title: string;
  original_title: string | null;
  overview: string | null;
  tagline: string | null;
  poster_path: string | null;
  backdrop_path: string | null;
  release_date: string | null;
  runtime: number | null;
  vote_average: number | string | null;
  vote_count: number | null;
  user_rating_average?: number | string | null;
  user_rating_count?: number | null;
  popularity: number | string | null;
  season_number: number | null;
  episode_number: number | null;
  status: "draft" | "published" | "archived";
  featured: boolean;
  trailer_key: string | null;
  metadata: Record<string, unknown>;
  has_subtitles?: boolean;
  created_at?: string;
};

export type MediaLink = {
  id: string;
  media_id: string;
  kind: "subtitle" | "video" | "trailer" | "external";
  label: string;
  url: string | null;
  language: string | null;
  quality: string | null;
  server_name: string | null;
  is_active: boolean;
};

export type TmdbSearchResult = {
  id: number;
  title?: string;
  name?: string;
  overview?: string;
  poster_path: string | null;
  backdrop_path: string | null;
  release_date?: string;
  first_air_date?: string;
  vote_average?: number;
};
