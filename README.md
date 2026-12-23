# ikon-kutz


## Local setup

1. Install dependencies: `pnpm install`
2. Copy `.env.example` to `.env.local` and add your Supabase project URL and publishable key.
3. Start the dev server: `pnpm dev`

The database is defined by the SQL files in `supabase/migrations/`. Admin pages live under `/admin` and need a Supabase Auth user whose `app_metadata.role` is `admin` or `superadmin`.
