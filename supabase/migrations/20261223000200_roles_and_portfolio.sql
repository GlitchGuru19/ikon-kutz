-- Roles: one helper decides who counts as an admin. A future 'superadmin' also passes.
create schema if not exists private;
grant usage on schema private to authenticated;

create or replace function private.is_admin()
returns boolean language sql stable set search_path = ''
as $$ select coalesce((auth.jwt() -> 'app_metadata' ->> 'role') in ('admin', 'superadmin'), false); $$;

create or replace function private.is_superadmin()
returns boolean language sql stable set search_path = ''
as $$ select coalesce((auth.jwt() -> 'app_metadata' ->> 'role') = 'superadmin', false); $$;

revoke all on function private.is_admin(), private.is_superadmin() from public;
grant execute on function private.is_admin(), private.is_superadmin() to authenticated;

-- Existing admin policies now use the helper.
drop policy if exists "Admins can read bookings" on public.bookings;
drop policy if exists "Admins can update booking status" on public.bookings;
create policy "Admins can read bookings" on public.bookings
  for select to authenticated using (private.is_admin());
create policy "Admins can update booking status" on public.bookings
  for update to authenticated using (private.is_admin()) with check (private.is_admin());

drop policy if exists "Admins can insert the barber profile" on public.barber_profile;
drop policy if exists "Admins can update the barber profile" on public.barber_profile;
create policy "Admins can insert the barber profile" on public.barber_profile
  for insert to authenticated with check (private.is_admin());
create policy "Admins can update the barber profile" on public.barber_profile
  for update to authenticated using (private.is_admin()) with check (private.is_admin());

-- Gallery: past work the barber uploads. Visitors only see items marked visible.
create table public.portfolio_items (
  id uuid primary key default gen_random_uuid(),
  image_path text not null unique,
  caption text check (caption is null or char_length(caption) <= 120),
  consent_confirmed boolean not null default false,
  is_visible boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.portfolio_items enable row level security;

grant select on public.portfolio_items to anon, authenticated;
grant insert, update, delete on public.portfolio_items to authenticated;

create policy "Anyone can see visible portfolio items" on public.portfolio_items
  for select to anon, authenticated using (is_visible = true or private.is_admin());
create policy "Admins can add portfolio items" on public.portfolio_items
  for insert to authenticated with check (private.is_admin() and consent_confirmed);
create policy "Admins can edit portfolio items" on public.portfolio_items
  for update to authenticated using (private.is_admin()) with check (private.is_admin());
create policy "Admins can delete portfolio items" on public.portfolio_items
  for delete to authenticated using (private.is_admin());

-- Storage bucket: public to view, image files only, 5 MB max, admin-only writes.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('portfolio', 'portfolio', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

create policy "Admins can upload portfolio images" on storage.objects
  for insert to authenticated with check (bucket_id = 'portfolio' and private.is_admin());
create policy "Admins can change portfolio images" on storage.objects
  for update to authenticated using (bucket_id = 'portfolio' and private.is_admin());
create policy "Admins can delete portfolio images" on storage.objects
  for delete to authenticated using (bucket_id = 'portfolio' and private.is_admin());
