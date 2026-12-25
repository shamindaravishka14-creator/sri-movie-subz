# SRI MOVIE CAFE — Vercel Edition

A fresh Vercel-compatible rebuild of the main DooPlay movie/TV portal workflows. This is a Next.js App Router application with Neon PostgreSQL storage and server-side TMDB integration. It does **not** require WordPress or PHP.

## Stack

- Next.js 16 App Router + React 19 + TypeScript
- Vercel serverless route handlers (Node.js runtime where needed)
- Neon PostgreSQL using `@neondatabase/serverless`
- TMDB API requests from the server only
- Signed, HTTP-only admin and member session cookies

Next.js currently requires Node.js 20.9 or newer. Use Node 22.x for local development and the Vercel project runtime.

## Features included

### Public website
- Dark cinematic responsive layout for desktop and mobile.
- Featured title hero, latest movies, TV shows and trending titles.
- Movies, TV Shows, Trending, Top IMDb, member ratings and local catalogue search pages.
- Movie/TV/season/episode detail pages with poster, backdrop, synopsis, runtime, year, TMDB score, genre metadata and imported cast details.
- YouTube trailer embed when TMDB provides a trailer.
- Separate subtitle download links and video/external links with language, quality and server labels.
- Title request form.
- Member registration and login, favorites list and 1–10 ratings.

### Admin website
- Private admin sign-in using environment credentials and a signed HTTP-only cookie.
- Dashboard counts and latest imported content.
- TMDB search/import for movies and TV shows, plus direct import by TMDB ID.
- Imports core metadata, poster/backdrop references, genres, cast/crew, IMDb ID, trailer key and TV season records.
- TV season episode import action from the TV title's management page.
- Edit title, overview, publication status and featured status.
- Add/remove subtitle, video, trailer and external links with language, quality and server labels.
- Review incoming title requests and approve or reject them from the admin dashboard.
- Edit site name, tagline and announcement bar.

## Important: the ZIP is a theme conversion, not a WordPress theme upload

The supplied `dooplay.zip` is DooPlay 2.5.5, a WordPress/PHP theme. Its public pages and data operations depend on WordPress hooks, custom post types, `admin-ajax.php`, WordPress authentication, PHP theme functions, and the WordPress database. Those parts cannot run on Vercel as-is.

This project replaces those dependencies with Next.js pages, API route handlers, SQL tables, and signed sessions. It is a new implementation of the core movie-catalogue workflows, not a byte-for-byte copy of the licensed theme.

The source theme's `style.css` declares **License Limited**. For that reason, this package does not redistribute the original theme PHP, proprietary CSS, theme framework code, updater code, or its `dooplay.conf`. The `dooplay.conf` file also contains configuration/credential-like values, so none of those values are reused. The bundled frontend is newly written.

## First-time setup

### 1. Install dependencies

```bash
npm install
```

### 2. Create the Neon database tables

1. Open your Neon project and open **SQL Editor**.
2. Paste the complete contents of `db/schema.sql`.
3. Run it once.
4. Copy the Neon connection string from **Connect**. Use the pooled connection string if your Neon screen offers one.

The app expects a `DATABASE_URL` connection string. The schema creates the media, genres, media links, members, favorites, ratings, comments, requests and site settings tables.

### 3. Configure TMDB

Create/use your own TMDB API credentials and set either:

- `TMDB_API_KEY` (v3 API key), or
- `TMDB_API_READ_ACCESS_TOKEN` (API read access token).

The TMDB credential is only read by server code. Do not put it in a `NEXT_PUBLIC_` variable or frontend JavaScript.

### 4. Create the admin password hash

Run:

```bash
npm run make-admin-hash -- 'Your-Strong-Password-Here'
```

Use the generated bcrypt hash as `ADMIN_PASSWORD_HASH`. Use a password with at least 12 characters. Set `ADMIN_USERNAME` to the username you want.

Generate two different session secrets (each at least 32 characters). For example:

```bash
openssl rand -base64 48
openssl rand -base64 48
```

Use one for `ADMIN_SESSION_SECRET` and the other for `AUTH_SECRET`. Never use the sample strings from `.env.example` in production.

### 5. Local development

Copy `.env.example` to `.env.local` and fill in:

```env
DATABASE_URL="your-neon-connection-string"
TMDB_API_KEY="your-own-tmdb-key"
ADMIN_USERNAME="your-admin-name"
ADMIN_PASSWORD_HASH="the-bcrypt-hash-output"
ADMIN_SESSION_SECRET="a-long-random-secret"
AUTH_SECRET="a-different-long-random-secret"
NEXT_PUBLIC_SITE_URL="http://localhost:3000"
```

Then run:

```bash
npm run dev
```

Open `http://localhost:3000`. Admin sign-in and dashboard are both accessed through `/admin`.

## Deploy to Vercel

1. Put this project folder in a GitHub repository.
2. In Vercel, choose **Add New → Project** and import that repository.
3. Keep the project root at the folder containing `package.json`.
4. Add the same environment variables from `.env.local` under **Project → Settings → Environment Variables**. Add them to Production and Preview as appropriate.
5. Set the Node.js runtime to Node 22.x in Project Settings if the runtime selector is shown.
6. Deploy.
7. Visit `/admin` to sign in, then import your first title using its TMDB ID or title search.

Vercel detects Next.js automatically; no custom PHP runtime, WordPress server, or `vercel.json` rewrite configuration is required.

## Routes

| Route | Purpose |
|---|---|
| `/` | Home / featured content |
| `/movies` | Movie library |
| `/tvshows` | TV library |
| `/trending` | Popular catalogue titles |
| `/top-imdb` | Highest-rated local titles (TMDB score) |
| `/ratings` | Highest-rated titles by member ratings |
| `/search?q=...` | Search local library |
| `/movies/[slug]` | Movie details, trailers and links |
| `/tvshows/[slug]` | TV details and seasons |
| `/seasons/[slug]` | Season details and episodes |
| `/episodes/[slug]` | Episode details |
| `/requests` | Public title requests |
| `/login`, `/register`, `/account`, `/favorites` | Member area |
| `/admin` | Admin sign-in when logged out; dashboard when logged in |
| `/admin/import` | TMDB importer |
| `/admin/media` | Catalogue management |
| `/admin/requests` | Request moderation |
| `/admin/settings` | Site title/tagline/announcement |

## Source-to-Vercel conversion notes

| DooPlay / WordPress feature | Vercel Edition implementation |
|---|---|
| `movies`, `tvshows`, `seasons`, `episodes` custom post types | `media` table with a `type` and parent relationship |
| DooPlay TMDB importer | Server route `/api/admin/tmdb/import` |
| TMDB TV season/episode generation | TV season metadata import + season episode importer |
| `dt_links` video/subtitle records | `media_links` table and admin link manager |
| `requests` post type | `media_requests` table and moderation UI |
| WordPress user login/register | `members` table + signed HTTP-only cookies |
| Favorites / Starstruck rating workflows | `favorites` and `ratings` tables and API routes |
| Home modules / featured titles | Featured, latest, trending homepage sections |
| Trending / Top IMDb pages | Local database ranking pages |
| WordPress theme options | Small site settings table and Vercel environment variables |

## Items that are not a 1:1 port

The uploaded ZIP only contained theme code and bundled assets, not a WordPress database export or an uploads folder. Existing WordPress posts, member accounts, comments, uploaded posters, and stored video/subtitle links therefore have **not** been migrated. They require a separate WordPress database/content export.

Some theme/plugin-specific features do not have a direct equivalent in this clean rebuild and are not enabled in this first package: Elementor/Page Builder integration, the original JW Player licence/player configuration, the original Google Drive integration and credentials, WordPress widget/sidebar builder, original ad-slot script manager, blog editor, social-login integrations, WordPress comment moderation, original theme updater/licence checks, and some WordPress-specific SEO/customizer controls. Generic external video/subtitle URLs work as link records; YouTube trailers are embedded. These features need separate Vercel-native implementations if they are required.

## Security notes

- Never commit `.env.local` or paste the Neon password/TMDB key/admin password into source files.
- Admin pages and API routes check a signed admin session; the password itself is not stored in this project. The admin entry point is `/admin` and is excluded from search engine indexing. The public homepage and footer do not expose an admin link.
- TMDB requests happen server-side.
- External media URLs are restricted to `http` and `https` on save.
- Update dependencies regularly and review Vercel deployment logs after deploying.


## Build validation note

The source files were checked for TypeScript errors and local import-path issues. A full `npm install` / `next build` could not be run in the packaging environment because the npm registry was unreachable. Run `npm install` and `npm run build` locally or let the Vercel deployment build validate the installed package versions.
