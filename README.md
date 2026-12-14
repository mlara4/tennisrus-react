# TennisRus React

React + Vite conversion of the supplied TennisRus Angular application.

## Included functionality

- Public photo gallery reads published rows from the existing Supabase `photos` table.
- Gallery lightbox with previous/next and keyboard controls.
- Administrator sign-in through Supabase Auth, with the same `app_metadata.role === 'admin'` authorization check.
- Administrator dashboard to upload, publish/unpublish, and delete photos.
- Uses the existing Supabase Storage bucket `tennisrus-photos` and existing `photos` table.
- Contact form posts to the existing Vercel `/api/contact` Resend serverless function.

## Run locally

1. Install Node.js (Node 24 is suitable).
2. Run `npm install`.
3. Copy `.env.example` to `.env.local`.
4. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` to the existing project's URL and publishable/anon key from Supabase Dashboard → Project Settings → API.
5. Set `RESEND_API_KEY` and `CONTACT_EMAIL` for the Vercel serverless contact endpoint. Keep the Resend key server-side; never use a `VITE_` prefix for it.
6. Run `npm run dev`.

## Supabase resources reused

- Project URL: read from environment; do not create a new Supabase project.
- Database table: `photos`.
- Storage bucket: `tennisrus-photos`.
- Expected columns used by the Angular source: `id`, `title`, `description`, `image_url`, `storage_path`, `uploaded_by`, `is_published`, `created_at`.
- Admin role: `user.app_metadata.role` must equal `admin`.

No schema migrations or database writes are run automatically by this frontend. Existing Supabase RLS policies must continue to allow public reads of published photos and admin-only changes/uploads/deletions.

## Deployment

Deploy the React project as its own Vercel project first, with the environment variables above. Keep the current Angular deployment/domain unchanged until the React build has been tested. Vercel should serve the `api/contact.js` serverless function and use `vercel.json` SPA routing for client-side routes.
