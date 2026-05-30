-- Lock-in Bookings initial Supabase schema.
-- Payments are modeled for future gateway integration, but payment execution is not implemented yet.

create extension if not exists "pgcrypto";
create extension if not exists "postgis";

create type public.user_role as enum ('player', 'parent', 'coach', 'owner', 'admin', 'support');
create type public.owner_status as enum ('pending', 'approved', 'suspended');
create type public.venue_status as enum ('draft', 'pending_review', 'approved', 'rejected', 'suspended');
create type public.indoor_outdoor as enum ('indoor', 'outdoor', 'covered');
create type public.slot_status as enum ('available', 'held', 'booked', 'blocked', 'cancelled');
create type public.booking_status as enum ('draft', 'pending_payment', 'confirmed', 'completed', 'cancelled', 'reschedule_requested', 'no_show');
create type public.payment_status as enum ('not_started', 'pending', 'authorized', 'paid', 'failed', 'refunded', 'partially_refunded');
create type public.payment_mode as enum ('deposit', 'full_amount', 'pay_at_venue');
create type public.payment_method as enum ('upi', 'card', 'netbanking', 'wallet', 'cash_at_venue', 'mock');
create type public.support_status as enum ('open', 'in_progress', 'waiting_on_user', 'resolved', 'closed');
create type public.admin_action_status as enum ('pending', 'approved', 'rejected');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  phone text unique,
  email text,
  avatar_url text,
  role public.user_role not null default 'player',
  city text,
  area text,
  is_junior boolean not null default false,
  guardian_name text,
  guardian_phone text,
  marketing_opt_in boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.owners (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid references public.profiles(id) on delete set null,
  business_name text not null,
  contact_name text not null,
  phone text not null,
  email text,
  gstin text,
  pan_last4 text,
  bank_account_last4 text,
  status public.owner_status not null default 'pending',
  subscription_plan text not null default 'free_mvp',
  platform_commission_bps integer not null default 770,
  notes text,
  approved_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint owners_commission_range check (platform_commission_bps between 0 and 3000)
);

create table public.sports (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null unique,
  icon_name text,
  active boolean not null default true,
  sort_order integer not null default 100,
  created_at timestamptz not null default now()
);

create table public.venues (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.owners(id) on delete restrict,
  slug text not null unique,
  name text not null,
  city text not null,
  area text not null,
  address text not null,
  latitude numeric(10, 7),
  longitude numeric(10, 7),
  location geography(point, 4326),
  map_url text,
  description text,
  status public.venue_status not null default 'draft',
  verified boolean not null default false,
  featured boolean not null default false,
  rating numeric(2, 1) not null default 0,
  review_count integer not null default 0,
  owner_response_minutes integer,
  emergency_contact text,
  real_photo_required boolean not null default true,
  last_details_verified_at timestamptz,
  approved_at timestamptz,
  rejected_reason text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint venues_rating_range check (rating >= 0 and rating <= 5)
);

create index venues_city_area_idx on public.venues(city, area);
create index venues_status_verified_idx on public.venues(status, verified);
create index venues_location_idx on public.venues using gist(location);

create table public.venue_sports (
  venue_id uuid not null references public.venues(id) on delete cascade,
  sport_id uuid not null references public.sports(id) on delete restrict,
  primary key (venue_id, sport_id)
);

create table public.venue_amenities (
  id uuid primary key default gen_random_uuid(),
  venue_id uuid not null references public.venues(id) on delete cascade,
  amenity_key text not null,
  label text not null,
  active boolean not null default true,
  unique (venue_id, amenity_key)
);

create table public.venue_policies (
  id uuid primary key default gen_random_uuid(),
  venue_id uuid not null references public.venues(id) on delete cascade,
  cancellation_policy text not null,
  rain_policy text not null,
  lateness_policy text,
  safety_notes text,
  junior_booking_notes text,
  rules text[] not null default '{}',
  version integer not null default 1,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.media_assets (
  id uuid primary key default gen_random_uuid(),
  venue_id uuid references public.venues(id) on delete cascade,
  uploaded_by uuid references public.profiles(id) on delete set null,
  bucket text not null default 'venue-media',
  storage_path text not null,
  public_url text,
  alt_text text,
  asset_type text not null default 'photo',
  sort_order integer not null default 100,
  verified_real_photo boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.courts (
  id uuid primary key default gen_random_uuid(),
  venue_id uuid not null references public.venues(id) on delete cascade,
  sport_id uuid not null references public.sports(id) on delete restrict,
  name text not null,
  surface_type text,
  indoor_outdoor public.indoor_outdoor not null default 'outdoor',
  price_per_hour integer not null,
  active boolean not null default true,
  sort_order integer not null default 100,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint courts_price_positive check (price_per_hour >= 0)
);

create index courts_venue_idx on public.courts(venue_id);

create table public.slots (
  id uuid primary key default gen_random_uuid(),
  venue_id uuid not null references public.venues(id) on delete cascade,
  court_id uuid not null references public.courts(id) on delete cascade,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  price integer not null,
  status public.slot_status not null default 'available',
  peak boolean not null default false,
  hold_expires_at timestamptz,
  blocked_reason text,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint slots_time_valid check (ends_at > starts_at),
  constraint slots_price_positive check (price >= 0)
);

create index slots_search_idx on public.slots(venue_id, starts_at, status);
create unique index slots_no_duplicate_court_time_idx on public.slots(court_id, starts_at, ends_at);

create table public.bookings (
  id uuid primary key default gen_random_uuid(),
  booking_code text not null unique,
  user_id uuid references public.profiles(id) on delete set null,
  guest_name text not null,
  guest_phone text not null,
  venue_id uuid not null references public.venues(id) on delete restrict,
  court_id uuid not null references public.courts(id) on delete restrict,
  slot_id uuid not null references public.slots(id) on delete restrict,
  sport_id uuid not null references public.sports(id) on delete restrict,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  players_count integer not null default 1,
  amount integer not null,
  convenience_fee integer not null default 17,
  deposit_amount integer not null default 0,
  platform_commission_bps integer not null default 770,
  platform_commission_amount integer generated always as ((round(amount * platform_commission_bps / 10000.0))::integer) stored,
  payment_mode public.payment_mode not null default 'deposit',
  payment_status public.payment_status not null default 'not_started',
  booking_status public.booking_status not null default 'draft',
  policy_version integer,
  policy_acknowledged_at timestamptz,
  venue_confirmation_required boolean not null default true,
  venue_confirmed_at timestamptz,
  cancellation_reason text,
  reschedule_requested_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint bookings_players_positive check (players_count > 0),
  constraint bookings_amount_positive check (amount >= 0)
);

create index bookings_user_idx on public.bookings(user_id, created_at desc);
create index bookings_venue_idx on public.bookings(venue_id, starts_at desc);
create index bookings_slot_idx on public.bookings(slot_id);

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings(id) on delete cascade,
  amount integer not null,
  method public.payment_method not null default 'mock',
  status public.payment_status not null default 'not_started',
  gateway text,
  gateway_order_id text,
  gateway_payment_id text,
  transaction_id text,
  failure_reason text,
  metadata jsonb not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint payments_amount_positive check (amount >= 0)
);

create index payments_booking_idx on public.payments(booking_id);

create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null unique references public.bookings(id) on delete cascade,
  venue_id uuid not null references public.venues(id) on delete cascade,
  user_id uuid references public.profiles(id) on delete set null,
  user_name text not null,
  rating integer not null,
  comment text,
  verified_play boolean not null default true,
  owner_response text,
  owner_responded_at timestamptz,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  constraint reviews_rating_range check (rating between 1 and 5)
);

create index reviews_venue_idx on public.reviews(venue_id, created_at desc);

create table public.support_cases (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid references public.bookings(id) on delete set null,
  user_id uuid references public.profiles(id) on delete set null,
  user_name text not null,
  phone text not null,
  type text not null,
  message text not null,
  status public.support_status not null default 'open',
  assigned_admin_id uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.admin_controls (
  id uuid primary key default gen_random_uuid(),
  entity_type text not null,
  entity_id uuid not null,
  action text not null,
  status public.admin_action_status not null default 'pending',
  reason text,
  requested_by uuid references public.profiles(id) on delete set null,
  reviewed_by uuid references public.profiles(id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.admin_audit_logs (
  id uuid primary key default gen_random_uuid(),
  admin_id uuid references public.profiles(id) on delete set null,
  action text not null,
  entity_type text not null,
  entity_id uuid,
  before_data jsonb,
  after_data jsonb,
  created_at timestamptz not null default now()
);

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_touch_updated_at before update on public.profiles for each row execute function public.touch_updated_at();
create trigger owners_touch_updated_at before update on public.owners for each row execute function public.touch_updated_at();
create trigger venues_touch_updated_at before update on public.venues for each row execute function public.touch_updated_at();
create trigger venue_policies_touch_updated_at before update on public.venue_policies for each row execute function public.touch_updated_at();
create trigger courts_touch_updated_at before update on public.courts for each row execute function public.touch_updated_at();
create trigger slots_touch_updated_at before update on public.slots for each row execute function public.touch_updated_at();
create trigger bookings_touch_updated_at before update on public.bookings for each row execute function public.touch_updated_at();
create trigger payments_touch_updated_at before update on public.payments for each row execute function public.touch_updated_at();
create trigger support_cases_touch_updated_at before update on public.support_cases for each row execute function public.touch_updated_at();

alter table public.profiles enable row level security;
alter table public.owners enable row level security;
alter table public.sports enable row level security;
alter table public.venues enable row level security;
alter table public.venue_sports enable row level security;
alter table public.venue_amenities enable row level security;
alter table public.venue_policies enable row level security;
alter table public.media_assets enable row level security;
alter table public.courts enable row level security;
alter table public.slots enable row level security;
alter table public.bookings enable row level security;
alter table public.payments enable row level security;
alter table public.reviews enable row level security;
alter table public.support_cases enable row level security;
alter table public.admin_controls enable row level security;
alter table public.admin_audit_logs enable row level security;

create policy "Public can read active sports" on public.sports for select using (active = true);
create policy "Public can read approved venues" on public.venues for select using (status = 'approved');
create policy "Public can read approved venue sports" on public.venue_sports for select using (
  exists (select 1 from public.venues v where v.id = venue_id and v.status = 'approved')
);
create policy "Public can read active amenities" on public.venue_amenities for select using (active = true);
create policy "Public can read active policies" on public.venue_policies for select using (active = true);
create policy "Public can read venue media" on public.media_assets for select using (
  venue_id is not null and exists (select 1 from public.venues v where v.id = venue_id and v.status = 'approved')
);
create policy "Public can read active courts" on public.courts for select using (
  active = true and exists (select 1 from public.venues v where v.id = venue_id and v.status = 'approved')
);
create policy "Public can read available slots" on public.slots for select using (
  status in ('available', 'held', 'booked') and exists (select 1 from public.venues v where v.id = venue_id and v.status = 'approved')
);
create policy "Public can read published reviews" on public.reviews for select using (published = true);

create policy "Users can read own profile" on public.profiles for select using (auth.uid() = id);
create policy "Users can update own profile" on public.profiles for update using (auth.uid() = id);
create policy "Users can read own bookings" on public.bookings for select using (auth.uid() = user_id);
create policy "Users can read own payments" on public.payments for select using (
  exists (select 1 from public.bookings b where b.id = booking_id and b.user_id = auth.uid())
);

create policy "Owners can read own owner row" on public.owners for select using (profile_id = auth.uid());
create policy "Owners can read own venues" on public.venues for select using (
  exists (select 1 from public.owners o where o.id = owner_id and o.profile_id = auth.uid())
);
create policy "Owners can read own venue bookings" on public.bookings for select using (
  exists (
    select 1 from public.venues v
    join public.owners o on o.id = v.owner_id
    where v.id = venue_id and o.profile_id = auth.uid()
  )
);

-- Service-role server code handles writes for bookings, owner updates, admin approvals, and payments.
-- Add dedicated mutation policies later when auth roles are fully wired.

insert into public.sports (slug, name, sort_order) values
  ('football', 'Football', 10),
  ('cricket', 'Cricket', 20),
  ('badminton', 'Badminton', 30),
  ('basketball', 'Basketball', 40),
  ('tennis', 'Tennis', 50),
  ('padel', 'Padel', 60),
  ('box-cricket', 'Box Cricket', 70),
  ('multi-sport', 'Multi-sport', 80)
on conflict (slug) do nothing;
