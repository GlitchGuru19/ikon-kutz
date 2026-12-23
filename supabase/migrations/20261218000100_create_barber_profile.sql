-- Public business details with writes restricted to Supabase Auth admins.
create table if not exists public.barber_profile (
  id boolean primary key default true check (id),
  years_experience integer check (years_experience is null or years_experience >= 0),
  rating numeric(2, 1) check (rating is null or (rating >= 0 and rating <= 5)),
  cuts_completed integer check (cuts_completed is null or cuts_completed >= 0),
  instagram_url text,
  tiktok_url text,
  whatsapp_phone text,
  opening_hours_text text,
  updated_at timestamptz not null default now()
);

insert into public.barber_profile (id)
values (true)
on conflict (id) do nothing;

alter table public.barber_profile enable row level security;

grant select on public.barber_profile to anon, authenticated;
grant insert, update on public.barber_profile to authenticated;

create policy "Anyone can read the public barber profile"
  on public.barber_profile
  for select
  to anon, authenticated
  using (true);

create policy "Admins can insert the barber profile"
  on public.barber_profile
  for insert
  to authenticated
  with check ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

create policy "Admins can update the barber profile"
  on public.barber_profile
  for update
  to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

create or replace function public.set_barber_profile_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger set_barber_profile_updated_at
  before update on public.barber_profile
  for each row execute function public.set_barber_profile_updated_at();