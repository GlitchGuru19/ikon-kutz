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

### Private admin address (optional)

Set `VITE_ADMIN_PATH` (for example `kutz-7f3q9x`) in `.env.local`, and in the hosting
settings, to move the admin area away from `/admin`. Then `/admin` shows "page not found"
and the barber signs in at `/kutz-7f3q9x`. Use your own random value and do not commit it.
This is an extra layer only; sign-in and the database rules are what protect the data.

## Admin passwords

- **Change password:** signed-in admins open the **Account** tab, enter the current password, then the new one.
- **Forgot password:** the sign-in page has a "Forgot password?" link that emails a reset link to the admin's own email. The link opens `<admin path>/reset-password`.
- **Supabase setting required:** Authentication > URL Configuration > Redirect URLs must include your site address with `/**` on the end (for local testing `http://localhost:5173/**`; later your live address).
- Supabase's built-in email is rate-limited and may land in spam. Connecting a custom sender (such as Resend with a verified domain) under Authentication > SMTP fixes this without code changes.
