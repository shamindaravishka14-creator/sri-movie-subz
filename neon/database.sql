-- SRI MOVIE CAFE - Neon PostgreSQL schema
create extension if not exists pgcrypto;

create table if not exists public.movies (
  id uuid primary key default gen_random_uuid(),
  tmdb_id bigint not null unique,
  title text not null,
  original_title text not null default '',
  overview text not null default '',
  poster_path text,
  backdrop_path text,
  release_date date,
  vote_average numeric(4,2) not null default 0,
  runtime integer not null default 0,
  genres jsonb not null default '[]'::jsonb,
  original_language text not null default '',
  tagline text not null default '',
  subtitle_links jsonb not null default '[]'::jsonb,
  download_links jsonb not null default '[]'::jsonb,
  tmdb_data jsonb not null default '{}'::jsonb,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists movies_is_published_created_at_idx on public.movies (is_published, created_at desc);
create index if not exists movies_title_idx on public.movies using gin (to_tsvector('simple', title));
