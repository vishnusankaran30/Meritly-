# Meritly

*Your merit, your post.* A PWA for TNPSC aspirants built on the Samacheer Kalvi textbooks.

**Status:** Phase 2 of 6 (library, content pipeline, offline downloads).

## Run it

```bash
npm install
cp .env.example .env.local   # then fill in the two Supabase values
npm run dev                  # development: http://localhost:3000 (no service worker)
npm run build && npm start   # production: needed to test install and offline
npm test                     # unit tests for text extraction rules
```

## Supabase setup

1. Create a project at <https://supabase.com> (region: Mumbai).
2. **SQL Editor:** run the files in `supabase/migrations` in order (`0001`, `0002`, `0003`).
3. **Project Settings → API:** copy the project URL and publishable (anon) key into `.env.local`.
4. **Authentication → URL Configuration:** set the Site URL, and add
   `http://localhost:3000/auth/callback` and `https://YOUR-DOMAIN/auth/callback` as redirect URLs.
5. **Authentication → Sign In / Providers → Phone:** enable it and configure an SMS provider.
   For development, add test numbers with fixed codes (for example `919999999999=123456`).
6. **Google provider:** in Google Cloud, create an OAuth client (type: Web application) whose
   authorised redirect URI is `https://YOUR-PROJECT-REF.supabase.co/auth/v1/callback`, then paste
   the client ID and secret into Supabase.

## Adding textbooks

1. Make your account an admin (SQL Editor; use your own sign-in phone or email):

   ```sql
   update public.profiles set role = 'admin'
   where id in (select id from auth.users where phone = '919999999999');
   ```

2. Open `/admin`, upload one PDF per chapter and keep the tab open until it shows **Ready**.
3. Use **View text** to spot-check Tamil. If it looks wrong, **Re-process with OCR**.

Text extraction and OCR run in the admin's browser, so no server time limit applies. The first
OCR run downloads the Tamil and English language data.

## Environment variables

| Name | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Publishable / anon key (safe in the browser; RLS protects data) |
| `VOYAGE_API_KEY` | Server only. Embeddings for answer search (Phase 4) |

## Deploy (Vercel)

Import the repository, add the two variables above, deploy, then add the deployed
`/auth/callback` URL in Supabase.

## Layout

| Path | What |
| --- | --- |
| `src/app/(app)` | Signed-in screens inside the app shell |
| `src/app/login`, `onboarding`, `auth/callback` | Sign-in flow |
| `src/proxy.ts` | Session refresh and route protection |
| `src/lib/supabase` | Browser and server clients |
| `public/sw.js` | Service worker |
| `supabase/migrations` | Database schema and RLS |
| `scripts/generate-icons.mjs` | `npm run icons` regenerates icons from `public/logo.svg` |
