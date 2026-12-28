# ikon-kutz


## Local setup

1. Install dependencies: `pnpm install`
2. Copy `.env.example` to `.env.local` and add your Supabase project URL and publishable key.
3. Start the dev server: `pnpm dev`

The database is defined by the SQL files in `supabase/migrations/`. Admin pages live under `/admin` and need a Supabase Auth user whose `app_metadata.role` is `admin` or `superadmin`.

### Analytics (optional)

Visitor statistics use PostHog. Add `VITE_POSTHOG_KEY` (and `VITE_POSTHOG_HOST` if
your project is in the EU) to `.env.local` to turn it on. With no key the app sends
nothing and PostHog is never downloaded. Only anonymous events are sent
(page views, booking steps reached, booking confirmed/failed/cancelled); names and
phone numbers are never sent, and anyone signed in as admin is excluded.
