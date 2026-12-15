# TennisRus React

React + Vite version of the supplied TennisRus Angular application, extended with a player directory, player profile pages, and upcoming events.

## Pages
- `/` — Home
- `/players` — Search/filter public player directory
- `/players/:id` — Public player profile
- `/events` — Upcoming published tennis events
- `/gallery` — Existing Supabase photo gallery
- `/contact` — Existing Resend-powered contact form
- `/admin/login` and `/admin/dashboard` — Administrator photo, player-profile, and event management

## Existing Supabase resources reused
- Existing project URL and publishable/anon key via `.env.local`
- Existing `photos` table
- Existing `tennisrus-photos` Storage bucket
- Existing Supabase Auth administrator login and `app_metadata.role === 'admin'`

## Add player and event tables
The additive SQL migration is at `supabase/migrations/202612130001_create_players_and_events.sql`.

1. Open your existing Supabase project → SQL Editor.
2. Review the migration, then run it.
3. This creates `public.players` and `public.events`, enables RLS, and adds public-read/admin-write policies for events. It does not drop or modify the existing photos table or Storage bucket.
4. After applying the migration, use the Administrator Dashboard to add player profiles and tennis events. Set profiles to Published and events to Published with a future start time when they are ready for visitors.

### Player fields
`display_name`, `city`, `state`, `zip_code`, `ntrp_rating`, `playing_style`, `preferred_format` (`Singles`, `Doubles`, or `Both`), `bio`, `photo_url`, `is_public`, optional `user_id`.

### Event fields
`title`, `description`, `event_type`, `starts_at`, optional `ends_at`, `venue_name`, `address`, `city`, `state`, `zip_code`, `skill_level`, `max_players`, `registration_url`, `status` (`draft`, `published`, `cancelled`), optional `organizer_id`.

Player directory pages are public read-only in this first phase. Only administrators whose Supabase Auth `app_metadata.role` is `admin` can create, update, or delete player profiles and events. Public visitors can read only published profiles and events. Player registration and self-service editing are intentionally not supported.

## Local setup
1. `npm install`
2. Copy `.env.example` to `.env.local`.
3. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` from the existing Supabase project.
4. Set `RESEND_API_KEY` and `CONTACT_EMAIL` in Vercel for the serverless contact endpoint. Never expose the Resend key with a `VITE_` prefix.
5. `npm run dev`

## Deploy
Vercel build command: `npm run build`; output directory: `dist`. Keep the current Angular deployment/domain unchanged until this React version is verified.

## Video gallery setup

The video gallery supports MP4 uploads (maximum 100 MB) and YouTube URLs.

1. In Supabase Dashboard, open **SQL Editor**.
2. Run the SQL in `supabase/migrations/202612140001_create_videos.sql`.
   This creates the `videos` table, row-level security policies, and the public
   `tennisrus-videos` Storage bucket. Only users with
   `app_metadata.role = 'admin'` can add, change, or delete videos.
3. Deploy the updated React project. The public Gallery has All, Photos, and
   Videos filters. The Admin Dashboard has a Videos tab.

The existing `photos` table and `tennisrus-photos` bucket are unchanged.

MP4 upload size is limited to 100 MB in both the client and Storage bucket.
YouTube links accepted include `youtube.com/watch?v=...`, `youtu.be/...`,
`youtube.com/shorts/...`, and `youtube.com/embed/...`.
