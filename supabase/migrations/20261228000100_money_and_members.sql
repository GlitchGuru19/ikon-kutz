-- Money and members (admin only).
-- Sales and expenses let the barber see what he earned and spent.
-- Monthly plans and members track "pay at the start of the month for N cuts".
-- Nothing here is readable or writable by customers or logged-out visitors.

-- ---------- tables ----------
create table public.membership_plans (
  id             uuid primary key default gen_random_uuid(),
  name           text not null check (char_length(btrim(name)) between 1 and 60),
  cuts_per_month int  not null check (cuts_per_month between 1 and 60),
  price          numeric(10,2) not null check (price >= 0 and price <= 100000),
  is_active      boolean not null default true,
  created_at     timestamptz not null default now()
);

create table public.members (
  id             uuid primary key default gen_random_uuid(),
  name           text not null check (char_length(btrim(name)) between 1 and 80),
  phone          text not null check (char_length(phone) between 9 and 16),
  plan_id        uuid references public.membership_plans(id) on delete set null,
  -- Copied from the plan when the member joins, so changing a plan later
  -- never silently changes what an existing member pays or gets.
  cuts_per_month int  not null check (cuts_per_month between 1 and 60),
  monthly_price  numeric(10,2) not null check (monthly_price >= 0 and monthly_price <= 100000),
  period_start   date,           -- start of the current paid period
  paid_until     date,           -- renewal is due on this day; null = never paid
  is_active      boolean not null default true,
  notes          text check (char_length(notes) <= 300),
  created_at     timestamptz not null default now()
);
create index members_phone_idx on public.members (phone);

create table public.sales (
  id          uuid primary key default gen_random_uuid(),
  sold_at     timestamptz not null default now(),
  amount      numeric(10,2) not null check (amount > 0 and amount <= 1000000),
  method      text not null check (method in ('cash', 'mobile_money', 'card', 'other')),
  kind        text not null default 'service' check (kind in ('service', 'membership', 'other')),
  description text check (char_length(description) <= 120),
  booking_id  uuid references public.bookings(id) on delete set null,
  member_id   uuid references public.members(id) on delete set null,
  created_by  uuid default auth.uid(),
  created_at  timestamptz not null default now()
);
-- A booking can be recorded as a sale only once.
create unique index sales_one_per_booking on public.sales (booking_id) where booking_id is not null;
create index sales_sold_at_idx on public.sales (sold_at desc);

create table public.expenses (
  id         uuid primary key default gen_random_uuid(),
  spent_on   date not null default ((now() at time zone 'Africa/Lusaka')::date),
  amount     numeric(10,2) not null check (amount > 0 and amount <= 1000000),
  category   text not null check (category in ('products', 'supplies', 'transport', 'equipment', 'other')),
  note       text check (char_length(note) <= 120),
  created_by uuid default auth.uid(),
  created_at timestamptz not null default now()
);
create index expenses_spent_on_idx on public.expenses (spent_on desc);

-- ---------- security: admins only ----------
alter table public.membership_plans enable row level security;
alter table public.members          enable row level security;
alter table public.sales            enable row level security;
alter table public.expenses         enable row level security;

revoke all on public.membership_plans, public.members, public.sales, public.expenses from public, anon;
grant select, insert, update         on public.membership_plans to authenticated;
grant select, insert, update         on public.members          to authenticated;
grant select, insert, update, delete on public.sales            to authenticated;
grant select, insert, update, delete on public.expenses         to authenticated;

create policy "Admins manage plans"    on public.membership_plans for all to authenticated
  using (private.is_admin()) with check (private.is_admin());
create policy "Admins manage members"  on public.members for all to authenticated
  using (private.is_admin()) with check (private.is_admin());
create policy "Admins manage sales"    on public.sales for all to authenticated
  using (private.is_admin()) with check (private.is_admin());
create policy "Admins manage expenses" on public.expenses for all to authenticated
  using (private.is_admin()) with check (private.is_admin());

-- ---------- record a monthly payment (one step: extend the plan and log the sale) ----------
-- Rules:
--  * Each payment starts a new period today (or on the date given) and covers one month.
--  * Paying on time extends from the due date; paying late starts from the payment date.
--  * Renewing more than 7 days before the due date is refused, to avoid double payments.
create or replace function public.record_member_payment(
  p_member_id uuid,
  p_method    text,
  p_amount    numeric default null,
  p_paid_on   date default null
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_today  date := (now() at time zone 'Africa/Lusaka')::date;
  v_on     date := coalesce(p_paid_on, (now() at time zone 'Africa/Lusaka')::date);
  v_m      public.members%rowtype;
  v_amount numeric;
  v_base   date;
  v_until  date;
begin
  if not private.is_admin() then
    raise exception 'Only the barber can do this.' using errcode = 'IK030';
  end if;
  if v_on > v_today then
    raise exception 'The payment date cannot be in the future.' using errcode = 'IK052';
  end if;
  if p_method is null or p_method not in ('cash', 'mobile_money', 'card', 'other') then
    raise exception 'Choose how it was paid.' using errcode = 'IK054';
  end if;

  select * into v_m from public.members where id = p_member_id for update;
  if not found then
    raise exception 'Member not found.' using errcode = 'IK050';
  end if;
  if not v_m.is_active then
    raise exception 'This member is archived. Reactivate them first.' using errcode = 'IK053';
  end if;
  if v_m.paid_until is not null and (v_m.paid_until - v_on) > 7 then
    raise exception 'Already paid until %. You can renew in the last 7 days.', to_char(v_m.paid_until, 'DD Mon YYYY')
      using errcode = 'IK051';
  end if;

  v_amount := coalesce(p_amount, v_m.monthly_price);
  if v_amount <= 0 then
    raise exception 'The amount must be more than zero.' using errcode = 'IK055';
  end if;

  v_base  := greatest(coalesce(v_m.paid_until, v_on), v_on);
  v_until := (v_base + interval '1 month')::date;

  update public.members set period_start = v_on, paid_until = v_until where id = v_m.id;

  insert into public.sales (sold_at, amount, method, kind, description, member_id)
  values (
    case when v_on = v_today then now()
         else ((v_on::timestamp + time '12:00') at time zone 'Africa/Lusaka') end,
    v_amount, p_method, 'membership', 'Monthly plan: ' || v_m.name, v_m.id
  );

  return jsonb_build_object('period_start', v_on, 'paid_until', v_until, 'amount', v_amount);
end;
$$;
revoke all on function public.record_member_payment(uuid, text, numeric, date) from public, anon;
grant execute on function public.record_member_payment(uuid, text, numeric, date) to authenticated;
