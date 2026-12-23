-- Fix: visitors must never be asked to run the admin check on the gallery.
drop policy if exists "Anyone can see visible portfolio items" on public.portfolio_items;
create policy "Anyone can see visible portfolio items" on public.portfolio_items
  for select to anon, authenticated using (is_visible = true);
create policy "Admins can see every portfolio item" on public.portfolio_items
  for select to authenticated using (private.is_admin());

-- ADMIN: working hours, days off and settings.
grant select, update on public.weekly_hours to authenticated;
grant select, insert, update, delete on public.schedule_exceptions to authenticated;
grant select, update on public.business_settings to authenticated;

create policy "Admins read weekly hours" on public.weekly_hours
  for select to authenticated using (private.is_admin());
create policy "Admins update weekly hours" on public.weekly_hours
  for update to authenticated using (private.is_admin()) with check (private.is_admin());

create policy "Admins read days off" on public.schedule_exceptions
  for select to authenticated using (private.is_admin());
create policy "Admins add days off" on public.schedule_exceptions
  for insert to authenticated with check (private.is_admin());
create policy "Admins edit days off" on public.schedule_exceptions
  for update to authenticated using (private.is_admin()) with check (private.is_admin());
create policy "Admins remove days off" on public.schedule_exceptions
  for delete to authenticated using (private.is_admin());

create policy "Admins read settings" on public.business_settings
  for select to authenticated using (private.is_admin());
create policy "Admins update settings" on public.business_settings
  for update to authenticated using (private.is_admin()) with check (private.is_admin());

-- ADMIN: services (add and edit; never delete, so booking history stays intact).
grant insert, update on public.services to authenticated;
create policy "Admins read all services" on public.services
  for select to authenticated using (private.is_admin());
create policy "Admins add services" on public.services
  for insert to authenticated with check (private.is_admin());
create policy "Admins edit services" on public.services
  for update to authenticated using (private.is_admin()) with check (private.is_admin());

alter table public.services
  add constraint services_name_length check (char_length(btrim(name)) between 2 and 80),
  add constraint services_price_range check (price >= 0 and price <= 100000),
  add constraint services_duration_range check (duration_minutes between 5 and 480);

-- SERVICE PHOTOS: up to 4 per service, stored in the 'portfolio' storage bucket.
create table public.service_images (
  id uuid primary key default gen_random_uuid(),
  service_id uuid not null references public.services(id) on delete cascade,
  image_path text not null unique,
  created_at timestamptz not null default now()
);
create index service_images_service_idx on public.service_images (service_id);

alter table public.service_images enable row level security;
grant select on public.service_images to anon, authenticated;
grant insert, delete on public.service_images to authenticated;

create policy "Anyone can see service photos" on public.service_images
  for select to anon, authenticated using (true);
create policy "Admins add service photos" on public.service_images
  for insert to authenticated with check (private.is_admin());
create policy "Admins remove service photos" on public.service_images
  for delete to authenticated using (private.is_admin());

create or replace function private.limit_service_images()
returns trigger language plpgsql set search_path = ''
as $$
begin
  if (select count(*) from public.service_images where service_id = new.service_id) >= 4 then
    raise exception 'A service can have at most 4 photos.' using errcode = 'IK040';
  end if;
  return new;
end;
$$;
create trigger limit_service_images before insert on public.service_images
  for each row execute function private.limit_service_images();

-- CUSTOMER: cancel their own booking with reference + phone (no login needed).
create or replace function public.cancel_booking(p_reference text, p_phone text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_ref   text := upper(btrim(coalesce(p_reference, '')));
  v_phone text := regexp_replace(btrim(coalesce(p_phone, '')), '[\s\-\(\)]', '', 'g');
  v_b     public.bookings%rowtype;
begin
  select * into v_b from public.bookings
   where reference = v_ref and customer_phone = v_phone;

  if not found then
    raise exception 'We could not find a booking with that reference and phone number.' using errcode = 'IK020';
  end if;
  if v_b.status not in ('pending', 'confirmed') then
    raise exception 'This booking cannot be cancelled.' using errcode = 'IK021';
  end if;
  if v_b.starts_at < now() + interval '2 hours' then
    raise exception 'It is too close to your appointment to cancel online. Please call the barber.' using errcode = 'IK022';
  end if;

  update public.bookings set status = 'cancelled' where id = v_b.id;

  return jsonb_build_object(
    'reference', v_b.reference,
    'service_name', v_b.service_name,
    'date', to_char(v_b.starts_at at time zone 'Africa/Lusaka', 'YYYY-MM-DD'),
    'time', to_char(v_b.starts_at at time zone 'Africa/Lusaka', 'HH24:MI')
  );
end;
$$;
revoke all on function public.cancel_booking(text, text) from public;
grant execute on function public.cancel_booking(text, text) to anon, authenticated;

-- ADMIN: add a walk-in or phone booking at any time inside working hours.
create or replace function public.admin_create_booking(
  p_service_id uuid, p_date date, p_time time, p_customer_name text, p_customer_phone text
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_tz      text;
  v_service public.services%rowtype;
  v_open    boolean; v_from time; v_to time;
  v_name    text := btrim(regexp_replace(coalesce(p_customer_name, ''), '\s+', ' ', 'g'));
  v_phone   text := regexp_replace(btrim(coalesce(p_customer_phone, '')), '[\s\-\(\)]', '', 'g');
  v_ls timestamp; v_le timestamp; v_b public.bookings%rowtype;
begin
  if not private.is_admin() then
    raise exception 'Not allowed.' using errcode = 'IK030';
  end if;
  if char_length(v_name) < 2 or char_length(v_name) > 80 then
    raise exception 'Please enter the customer''s name.' using errcode = 'IK001';
  end if;
  if v_phone !~ '^\+?[0-9]{7,15}$' then
    raise exception 'Please enter a valid phone number.' using errcode = 'IK001';
  end if;

  select timezone into v_tz from public.business_settings where id = true;
  select * into v_service from public.services where id = p_service_id;
  if not found then raise exception 'Service not found.' using errcode = 'IK002'; end if;

  if p_date < (now() at time zone v_tz)::date then
    raise exception 'That date has passed.' using errcode = 'IK003';
  end if;

  select not e.is_closed, e.open_time, e.close_time into v_open, v_from, v_to
    from public.schedule_exceptions e where e.exception_date = p_date;
  if not found then
    select w.is_open, w.open_time, w.close_time into v_open, v_from, v_to
      from public.weekly_hours w where w.weekday = extract(isodow from p_date)::int;
  end if;
  if v_open is distinct from true then
    raise exception 'The barber is not working that day.' using errcode = 'IK004';
  end if;

  v_ls := p_date + p_time;
  v_le := v_ls + (v_service.duration_minutes * interval '1 minute');
  if v_ls < (p_date + v_from) or v_le > (p_date + v_to) then
    raise exception 'That time is outside working hours or runs past closing.' using errcode = 'IK005';
  end if;

  begin
    insert into public.bookings (customer_name, customer_phone, service_id, service_name, price,
                                 duration_minutes, starts_at, ends_at, status)
    values (v_name, v_phone, v_service.id, v_service.name, v_service.price, v_service.duration_minutes,
            v_ls at time zone v_tz, v_le at time zone v_tz, 'confirmed')
    returning * into v_b;
  exception when exclusion_violation then
    raise exception 'That time overlaps another booking.' using errcode = 'IK007';
  end;

  return jsonb_build_object('reference', v_b.reference, 'service_name', v_b.service_name,
    'date', to_char(v_ls, 'YYYY-MM-DD'), 'time', to_char(v_ls, 'HH24:MI'));
end;
$$;
revoke all on function public.admin_create_booking(uuid, date, time, text, text) from public, anon;
grant execute on function public.admin_create_booking(uuid, date, time, text, text) to authenticated;
