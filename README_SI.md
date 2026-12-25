# APLEX MOVIES — Movies & Subtitles Website

මෙය Next.js + Neon PostgreSQL + TMDB භාවිතයෙන් සකස් කළ movie library website එකකි.

## Website එකේ තියෙන දේවල්

- TMDB Movie ID එකක් දුන්නාම movie title, poster, backdrop, overview, genres, release date, rating, runtime, original language, cast, trailer data වගේ විස්තර auto-load වෙනවා.
- Sinhala / English ඇතුළු subtitle download links කිහිපයක් add කරන්න පුළුවන්.
- Movie download links කිහිපයක් quality / label එක්ක add කරන්න පුළුවන්.
- Save කළාම movie එක database එකට save වෙනවා. Publish ON නම් public website එකේ පෙන්වනවා.
- Movie එක draft විදිහට save කිරීම, පසුව edit කිරීම, publish / unpublish කිරීම සහ delete කිරීම පුළුවන්.
- Responsive dark UI එකක්: mobile, tablet සහ desktop.
- TMDB API key, Neon PostgreSQL secret key, admin password browser එකට යන්නේ නැහැ. ඒවා server-side environment variables විදිහට තබා තිබෙනවා.

---

## 1. අවශ්‍ය දේවල්

1. Node.js 20.9 හෝ ඊට අලුත් version එකක්.
2. TMDB account එකක් සහ API credential එකක්.
3. Neon PostgreSQL account එකක් සහ project එකක්.
4. Vercel account එකක් (online publish කිරීමට).

## 2. Neon PostgreSQL database එක සකස් කිරීම

1. https://neon.tech වෙත ගොස් අලුත් project එකක් හදන්න.
2. Neon PostgreSQL Dashboard → SQL Editor → New query යන්න.
3. ZIP එකේ `neon/database.sql` file එකේ සම්පූර්ණ code එක copy කර SQL Editor එකට paste කර Run කරන්න.
4. Neon Dashboard → Connection Details වෙතින් PostgreSQL connection string එක copy කරන්න.
5. Connection string එක කිසිවිටෙක browser JavaScript, public repository හෝ `NEXT_PUBLIC_` variable එකකට දාන්න එපා.

## 3. TMDB API credential එක ගන්න

1. https://www.themoviedb.org/ account එකට sign in වෙන්න.
2. Settings → API යටතේ API credential එක request කරන්න.
3. මේ project එකට පහත දෙකෙන් එකක් පමණක් දාන්න ඇති:
   - TMDB v3 API Key → `TMDB_API_KEY`
   - API Read Access Token → `TMDB_READ_ACCESS_TOKEN`
4. API Read Access Token එක භාවිතා කරනවා නම් `.env.local` තුළ `TMDB_API_KEY` වෙනුවට `TMDB_READ_ACCESS_TOKEN` දාන්න.

Official docs: https://developer.themoviedb.org/docs

## 4. Local computer එකේ run කිරීම

1. ZIP එක extract කරන්න.
2. Project folder එක තුළ terminal එකක් open කරන්න.
3. `.env.example` file එක copy කර `.env.local` නමින් save කරන්න.
4. `.env.local` තුළ values පුරවන්න:

```env
TMDB_API_KEY=ඔයාගේ_TMDB_API_KEY
# නැත්නම් TMDB_READ_ACCESS_TOKEN=ඔයාගේ_TMDB_ACCESS_TOKEN

ADMIN_USERNAME=admin
ADMIN_PASSWORD=ඔයාගේ_දිග_ශක්තිමත්_password
ADMIN_SESSION_SECRET=අවම_අකුරු_32_ක්_තිබෙන_random_secret_එකක්

DATABASE_URL=ඔයාගේ_Neon_PostgreSQL_connection_string

NEXT_PUBLIC_SITE_NAME=APLEX MOVIES
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

5. Terminal එකේ මේ commands run කරන්න:

```bash
npm install
npm run dev
```

6. Browser එකෙන් `http://localhost:3000` open කරන්න.
7. Admin Panel එකට `http://localhost:3000/dbadmin` යන්න.

## 5. Admin Panel එක භාවිතා කරන විදිහ

1. `.env.local` / Vercel Environment Variables වල දාපු `ADMIN_USERNAME` සහ `ADMIN_PASSWORD` වලින් login වෙන්න.
2. TMDB වෙතින් movie ID එක copy කර `TMDB movie ID` field එකට paste කරන්න.
   - උදාහරණයක් ලෙස `https://www.themoviedb.org/movie/603-the-matrix` හි ID එක `603`.
3. `Fetch details` click කරන්න.
4. Movie details auto-load වුණාට පස්සේ subtitle links සහ movie download links add කරන්න.
5. `Publish on website` ON කර `Save & publish movie` click කරන්න.
6. Save වූ movie එක homepage එකේ පෙන්වනවා. Movie card එක click කළාම details, subtitles සහ download links පෙන්වනවා.
7. කලින් save කළ movie එක library එකෙන් select කරලා edit කරන්නත්, publish/unpublish කරන්නත්, delete කරන්නත් පුළුවන්.

**Link format:** `https://` හෝ `http://` URL පමණක් භාවිතා කරන්න. Drive / cloud links නම් ඒවා public access/download permission තියෙන ලෙස සකස් කරන්න. මේ website එක links පෙන්වනවා; file එක host කරන්නේ නැහැ.

## 6. Vercel එකට deploy කිරීම

1. Project folder එක local computer එකට extract කරන්න.
2. Vercel CLI install කර login වෙන්න (`npm i -g vercel` සහ `vercel login`).
3. Project folder එක තුළ `vercel` run කර existing `sri-movie-cafe-subtitles` project එක link කරන්න.
4. Vercel Project Settings → Environment Variables යටතේ මේ values add කරන්න:
   - `TMDB_API_KEY` **හෝ** `TMDB_READ_ACCESS_TOKEN`
   - `ADMIN_USERNAME`
   - `ADMIN_PASSWORD`
   - `ADMIN_SESSION_SECRET`
   - `DATABASE_URL`
   - `NEXT_PUBLIC_SITE_NAME`
   - `NEXT_PUBLIC_SITE_URL` (deploy කරන domain එක)
5. Deploy කරන්න.
6. Deploy අවසන් වූ පසු `https://your-domain/dbadmin` වෙත ගොස් login වෙන්න.

Environment variables වෙනස් කළොත් අලුත් deployment එකක් අවශ්‍ය විය හැකියි. Vercel dashboard එකෙන් redeploy කරන්න.

## ආරක්ෂාව පිළිබඳ සටහන්

- Admin session එක HTTP-only, signed cookie එකක් භාවිතා කරනවා.
- TMDB සහ Neon PostgreSQL secrets server-side පමණක් භාවිතා කරනවා.
- Database connection එක server-side පමණක් භාවිතා කරන නිසා browser එකට database credentials යන්නේ නැහැ.
- `ADMIN_PASSWORD` එක දිග, අනන්‍ය password එකක් කරන්න. `ADMIN_SESSION_SECRET` එක අවම වශයෙන් අකුරු 32ක් ඇති random value එකක් කරන්න.
- `.env.local` file එක GitHub එකට upload කරන්න එපා.
- Movie files distribute කිරීමට අවශ්‍ය නීතිමය අවසර සහිත links පමණක් දාන්න.

## TMDB attribution

මෙම product එක TMDB API භාවිතා කරයි; නමුත් TMDB විසින් අනුමත කර හෝ සහතික කර නැත. Website footer එකේ මෙම attribution එක දැනටමත් ඇතුළත් කර ඇත.

## සටහන

මෙම ZIP එක website source code + database SQL + setup instructions අඩංගු deployment-ready project එකකි. TMDB key, Neon PostgreSQL project credentials සහ admin password ඔයාගේම account වලින් ලබාගෙන environment variables තුළ දාන්න ඕන. ඒවා නොමැතිව online database save කිරීම සක්‍රීය වෙන්නේ නැහැ.
