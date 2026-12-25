# APLEX MOVIES — Movie & Subtitle Hub

A Next.js application backed by TMDB for movie metadata and Neon PostgreSQL for persistent movie records, subtitle links, and movie download links.

See **README_SI.md** for setup and deployment instructions in Sinhala.

## Quick start

```bash
cp .env.example .env.local
# Fill in the environment variables
npm install
npm run dev
```

Open `http://localhost:3000`; the admin panel is at `/dbadmin`.

Run `neon/database.sql` on your Neon PostgreSQL database before saving movies.

## Environment

See `.env.example`. Do not expose the TMDB credential, Neon database connection string, admin password, or session secret with a `NEXT_PUBLIC_` prefix.
