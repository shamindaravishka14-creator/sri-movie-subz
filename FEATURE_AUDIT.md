# DooPlay 2.5.5 source audit

Input examined: `dooplay.zip` (617 archive entries; WordPress theme PHP files, theme modules, CSS, JavaScript libraries and bundled media assets).

## Architecture found in the upload

- Theme metadata: DooPlay version 2.5.5; `style.css` explicitly labels the theme licence as **License Limited**.
- Runtime: PHP executed inside WordPress; depends on WordPress functions, hooks, admin screens, post metadata, taxonomies, WP users, WP cron, WP database, `admin-ajax.php`, widgets and theme options.
- Custom post types: `movies`, `tvshows`, `seasons`, `episodes`, `requests`, and `dt_links`.
- Taxonomies: genres, quality, cast, director, creator, studio, networks and year.
- Movie metadata: TMDB/IMDb IDs, title, original title, poster, backdrop, gallery, trailer key, IMDb rating/votes, content rating, country, release date, runtime, vote average/count, tagline, cast/director and featured flag.
- TV metadata: TMDB ID, poster/backdrop/gallery, trailer, episode/season counts, original name, IMDb rating/votes, runtime, first/last air dates, cast/creator and genres.
- Season metadata: TMDB/parent series references, season number, poster, air date and episode generation metadata.
- Episode metadata: TMDB/parent season references, season/episode numbers, air date, episode name, backdrop/gallery.
- Link metadata: URL, link type, language, size and quality; pending/published moderation states.
- Public templates/pages include home modules, movie/TV archives and details, seasons, episodes, search, trending, ratings, top IMDb, account, favorites, requests and blog.
- Admin modules include TMDB importers, content metaboxes, request inbox, link manager, database tools, theme options, ads and update/licence handling.

## Rebuild mappings

| Source concern | New implementation |
|---|---|
| PHP templates and WordPress page routing | Next.js App Router pages |
| WordPress custom post types/postmeta | Normalized Neon `media` and `media_links` tables |
| WordPress genres taxonomy | `genres` and `media_genres` tables; TMDB genre metadata is saved |
| Admin AJAX endpoints | Protected Next.js route handlers under `/api/admin/*` |
| WordPress user sessions | Signed HTTP-only admin/member cookies |
| WordPress favorites/ratings | Neon `favorites` and `ratings` tables |
| Request posts/inbox | Neon `media_requests` + admin moderation |
| TMDB helper/service | `lib/tmdb.ts`; API keys only in server environment variables |
| Theme style files and scripts | Newly authored responsive dark UI; original theme CSS/JS is not redistributed |

## Not present in the input archive

No WordPress SQL/database dump, media uploads directory, external player credentials, Google Drive OAuth configuration or site-specific environment file was supplied. This ZIP was therefore not enough to move any existing production catalogue data or secret-backed external integrations.
