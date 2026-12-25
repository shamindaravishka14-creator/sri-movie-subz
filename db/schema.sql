-- SRI MOVIE CAFE - Neon PostgreSQL schema
-- Run once in the Neon SQL Editor (see README.md).

CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS media (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  type TEXT NOT NULL CHECK (type IN ('movie','tv','season','episode')),
  tmdb_id BIGINT,
  imdb_id TEXT,
  parent_id UUID REFERENCES media(id) ON DELETE CASCADE,
  slug TEXT NOT NULL,
  title TEXT NOT NULL,
  original_title TEXT,
  overview TEXT,
  tagline TEXT,
  poster_path TEXT,
  backdrop_path TEXT,
  release_date DATE,
  runtime INTEGER,
  vote_average NUMERIC(4,1) DEFAULT 0,
  vote_count INTEGER DEFAULT 0,
  user_rating_average NUMERIC(4,1) DEFAULT 0,
  user_rating_count INTEGER DEFAULT 0,
  popularity NUMERIC(12,3) DEFAULT 0,
  season_number INTEGER,
  episode_number INTEGER,
  status TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('draft','published','archived')),
  featured BOOLEAN NOT NULL DEFAULT FALSE,
  trailer_key TEXT,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(type, tmdb_id),
  UNIQUE(type, slug)
);
CREATE INDEX IF NOT EXISTS media_type_status_idx ON media(type, status);
CREATE INDEX IF NOT EXISTS media_release_date_idx ON media(release_date DESC);
CREATE INDEX IF NOT EXISTS media_popularity_idx ON media(popularity DESC);
CREATE INDEX IF NOT EXISTS media_rating_idx ON media(vote_average DESC);
CREATE INDEX IF NOT EXISTS media_parent_idx ON media(parent_id);
CREATE INDEX IF NOT EXISTS media_title_search_idx ON media USING GIN (to_tsvector('simple', title));

CREATE TABLE IF NOT EXISTS genres (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tmdb_id INTEGER UNIQUE,
  name TEXT NOT NULL UNIQUE,
  slug TEXT NOT NULL UNIQUE
);
CREATE TABLE IF NOT EXISTS media_genres (
  media_id UUID NOT NULL REFERENCES media(id) ON DELETE CASCADE,
  genre_id UUID NOT NULL REFERENCES genres(id) ON DELETE CASCADE,
  PRIMARY KEY(media_id, genre_id)
);

CREATE TABLE IF NOT EXISTS media_links (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  media_id UUID NOT NULL REFERENCES media(id) ON DELETE CASCADE,
  kind TEXT NOT NULL CHECK (kind IN ('subtitle','video','trailer','external')),
  label TEXT NOT NULL,
  url TEXT NOT NULL,
  language TEXT,
  quality TEXT,
  server_name TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS media_links_media_idx ON media_links(media_id, kind, sort_order);

CREATE TABLE IF NOT EXISTS members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  username TEXT NOT NULL UNIQUE,
  email TEXT NOT NULL UNIQUE,
  display_name TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'member' CHECK (role IN ('member','admin')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS favorites (
  member_id UUID NOT NULL REFERENCES members(id) ON DELETE CASCADE,
  media_id UUID NOT NULL REFERENCES media(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY(member_id, media_id)
);
CREATE TABLE IF NOT EXISTS ratings (
  member_id UUID NOT NULL REFERENCES members(id) ON DELETE CASCADE,
  media_id UUID NOT NULL REFERENCES media(id) ON DELETE CASCADE,
  rating SMALLINT NOT NULL CHECK (rating BETWEEN 1 AND 10),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY(member_id, media_id)
);
CREATE TABLE IF NOT EXISTS comments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  media_id UUID NOT NULL REFERENCES media(id) ON DELETE CASCADE,
  member_id UUID REFERENCES members(id) ON DELETE SET NULL,
  author_name TEXT NOT NULL,
  body TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS media_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tmdb_id BIGINT,
  media_type TEXT NOT NULL CHECK (media_type IN ('movie','tv')),
  title TEXT NOT NULL,
  poster_path TEXT,
  requested_by UUID REFERENCES members(id) ON DELETE SET NULL,
  requester_name TEXT,
  note TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','imported','rejected')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS media_requests_status_idx ON media_requests(status, created_at DESC);

CREATE TABLE IF NOT EXISTS site_settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
INSERT INTO site_settings(key, value) VALUES
  ('site_name','SRI MOVIE CAFE'),
  ('site_tagline','Your world of movies and series'),
  ('announcement','Welcome to SRI MOVIE CAFE')
ON CONFLICT (key) DO NOTHING;
