-- Lets the barber's admin login read bookings and change ONLY the status column.
-- "Admin" = a Supabase Auth user whose app_metadata.role is 'admin'. app_metadata can
-- only be set server-side (dashboard or service role), never by the user themselves.

grant select on public.bookings to authenticated;
grant update (status) on public.bookings to authenticated;

create policy "Admins can read bookings"
  on public.bookings
  for select
  to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

create policy "Admins can update booking status"
  on public.bookings
  for update
  to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
