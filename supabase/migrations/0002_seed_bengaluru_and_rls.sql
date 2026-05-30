-- Production-readiness step 2: Bengaluru seed data and complete first-pass RLS.

create or replace function public.current_user_role()
returns public.user_role
language sql
security definer
stable
set search_path = public
as $$
  select role from public.profiles where id = auth.uid()
$$;

create or replace function public.is_admin()
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select coalesce(public.current_user_role() = 'admin', false)
$$;

create or replace function public.is_owner_of_venue(target_venue_id uuid)
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1
    from public.venues v
    join public.owners o on o.id = v.owner_id
    where v.id = target_venue_id
      and o.profile_id = auth.uid()
  )
$$;

create or replace function public.is_owner_of_court(target_court_id uuid)
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1
    from public.courts c
    where c.id = target_court_id
      and public.is_owner_of_venue(c.venue_id)
  )
$$;

create or replace function public.create_profile_for_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, phone, email, role)
  values (
    new.id,
    new.raw_user_meta_data ->> 'full_name',
    new.raw_user_meta_data ->> 'phone',
    new.email,
    coalesce((new.raw_user_meta_data ->> 'role')::public.user_role, 'player')
  )
  on conflict (id) do update set
    full_name = excluded.full_name,
    phone = excluded.phone,
    email = excluded.email,
    role = excluded.role,
    updated_at = now();

  return new;
end;
$$;

drop trigger if exists on_auth_user_created_create_profile on auth.users;
create trigger on_auth_user_created_create_profile
after insert on auth.users
for each row execute function public.create_profile_for_new_user();

drop policy if exists "Users can read own payments" on public.payments;

create policy "Users can insert own profile" on public.profiles
for insert with check (auth.uid() = id);

create policy "Admins can manage profiles" on public.profiles
for all using (public.is_admin()) with check (public.is_admin());

create policy "Users can create own bookings" on public.bookings
for insert with check (auth.uid() = user_id);

create policy "Users can update own cancellable bookings" on public.bookings
for update using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "Admins can manage owners" on public.owners
for all using (public.is_admin()) with check (public.is_admin());

create policy "Owners can update own owner row" on public.owners
for update using (profile_id = auth.uid()) with check (profile_id = auth.uid());

create policy "Owners can create owner row" on public.owners
for insert with check (profile_id = auth.uid());

create policy "Admins can manage sports" on public.sports
for all using (public.is_admin()) with check (public.is_admin());

create policy "Admins can manage venues" on public.venues
for all using (public.is_admin()) with check (public.is_admin());

create policy "Owners can insert own venues" on public.venues
for insert with check (
  exists (select 1 from public.owners o where o.id = owner_id and o.profile_id = auth.uid())
);

create policy "Owners can update own venues" on public.venues
for update using (
  exists (select 1 from public.owners o where o.id = owner_id and o.profile_id = auth.uid())
) with check (
  exists (select 1 from public.owners o where o.id = owner_id and o.profile_id = auth.uid())
);

create policy "Admins can manage venue sports" on public.venue_sports
for all using (public.is_admin()) with check (public.is_admin());

create policy "Owners can manage own venue sports" on public.venue_sports
for all using (public.is_owner_of_venue(venue_id)) with check (public.is_owner_of_venue(venue_id));

create policy "Admins can manage amenities" on public.venue_amenities
for all using (public.is_admin()) with check (public.is_admin());

create policy "Owners can manage own amenities" on public.venue_amenities
for all using (public.is_owner_of_venue(venue_id)) with check (public.is_owner_of_venue(venue_id));

create policy "Admins can manage policies" on public.venue_policies
for all using (public.is_admin()) with check (public.is_admin());

create policy "Owners can manage own policies" on public.venue_policies
for all using (public.is_owner_of_venue(venue_id)) with check (public.is_owner_of_venue(venue_id));

create policy "Admins can manage media" on public.media_assets
for all using (public.is_admin()) with check (public.is_admin());

create policy "Owners can manage own media" on public.media_assets
for all using (venue_id is not null and public.is_owner_of_venue(venue_id))
with check (venue_id is not null and public.is_owner_of_venue(venue_id));

create policy "Admins can manage courts" on public.courts
for all using (public.is_admin()) with check (public.is_admin());

create policy "Owners can manage own courts" on public.courts
for all using (public.is_owner_of_venue(venue_id)) with check (public.is_owner_of_venue(venue_id));

create policy "Admins can manage slots" on public.slots
for all using (public.is_admin()) with check (public.is_admin());

create policy "Owners can manage own slots" on public.slots
for all using (public.is_owner_of_venue(venue_id)) with check (public.is_owner_of_venue(venue_id));

create policy "Admins can manage bookings" on public.bookings
for all using (public.is_admin()) with check (public.is_admin());

create policy "Owners can update own venue bookings" on public.bookings
for update using (public.is_owner_of_venue(venue_id))
with check (public.is_owner_of_venue(venue_id));

create policy "Admins can manage reviews" on public.reviews
for all using (public.is_admin()) with check (public.is_admin());

create policy "Users can create own verified review" on public.reviews
for insert with check (
  user_id = auth.uid()
  and exists (
    select 1 from public.bookings b
    where b.id = booking_id and b.user_id = auth.uid() and b.booking_status = 'completed'
  )
);

create policy "Owners can respond to own venue reviews" on public.reviews
for update using (public.is_owner_of_venue(venue_id))
with check (public.is_owner_of_venue(venue_id));

create policy "Users can create support cases" on public.support_cases
for insert with check (auth.uid() = user_id or user_id is null);

create policy "Users can read own support cases" on public.support_cases
for select using (auth.uid() = user_id);

create policy "Admins can manage support cases" on public.support_cases
for all using (public.is_admin()) with check (public.is_admin());

create policy "Admins can manage admin controls" on public.admin_controls
for all using (public.is_admin()) with check (public.is_admin());

create policy "Admins can read audit logs" on public.admin_audit_logs
for select using (public.is_admin());

create policy "Admins can insert audit logs" on public.admin_audit_logs
for insert with check (public.is_admin());

create policy "Admins can read protected payments" on public.payments
for select using (public.is_admin());

-- Seed owners without auth profile links; real owner accounts can be connected later.
insert into public.owners (id, business_name, contact_name, phone, email, status, subscription_plan, platform_commission_bps, approved_at) values
  ('10000000-0000-0000-0000-000000000001', 'Lock-in Arena HSR LLP', 'Arena Manager', '+91 98765 43001', 'hsr@lockinbookings.in', 'approved', 'free_mvp', 770, now()),
  ('10000000-0000-0000-0000-000000000002', 'Striker Turf Sports', 'Striker Desk', '+91 98765 43002', 'indiranagar@lockinbookings.in', 'approved', 'free_mvp', 770, now()),
  ('10000000-0000-0000-0000-000000000003', 'Box Cricket Zone', 'BCZ Team', '+91 98765 43003', 'whitefield@lockinbookings.in', 'approved', 'free_mvp', 770, now()),
  ('10000000-0000-0000-0000-000000000004', 'Night Kick Sports', 'Night Kick Desk', '+91 98765 43004', 'koramangala@lockinbookings.in', 'approved', 'free_mvp', 770, now()),
  ('10000000-0000-0000-0000-000000000005', 'Smash Badminton Club', 'Smash Desk', '+91 98765 43005', 'jpnagar@lockinbookings.in', 'approved', 'free_mvp', 770, now()),
  ('10000000-0000-0000-0000-000000000006', 'Padel Pulse India', 'Padel Desk', '+91 98765 43006', 'sarjapur@lockinbookings.in', 'approved', 'free_mvp', 770, now()),
  ('10000000-0000-0000-0000-000000000007', 'Boundary Nets', 'Boundary Desk', '+91 98765 43007', 'marathahalli@lockinbookings.in', 'approved', 'free_mvp', 770, now()),
  ('10000000-0000-0000-0000-000000000008', 'MultiSport Hub', 'Hub Desk', '+91 98765 43008', 'yelahanka@lockinbookings.in', 'approved', 'free_mvp', 770, now())
on conflict (id) do nothing;

insert into public.venues (
  id, owner_id, slug, name, city, area, address, latitude, longitude, map_url, description,
  status, verified, featured, rating, review_count, owner_response_minutes, emergency_contact,
  last_details_verified_at, approved_at
) values
  ('20000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001', 'lockin-arena-hsr', 'Lock-in Arena HSR', 'Bengaluru', 'HSR Layout', '27th Main Road, Sector 2, HSR Layout', 12.9116, 77.6389, '#', 'Flagship verified arena with FIFA-style turf, floodlights, cafe seating, and fast confirmation for evening games.', 'approved', true, true, 4.9, 418, 8, '+91 98765 43001', now(), now()),
  ('20000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000002', 'striker-turf-indiranagar', 'Striker Turf Indiranagar', 'Bengaluru', 'Indiranagar', '12th Main, HAL 2nd Stage', 12.9784, 77.6408, '#', 'Fast 5-a-side turf with bright lights, clean washrooms, and prime after-office slots.', 'approved', true, true, 4.7, 302, 12, '+91 98765 43002', now(), now()),
  ('20000000-0000-0000-0000-000000000003', '10000000-0000-0000-0000-000000000003', 'box-cricket-zone-whitefield', 'Box Cricket Zone Whitefield', 'Bengaluru', 'Whitefield', 'ITPL Main Road, near Graphite India', 12.9698, 77.7499, '#', 'Netted box cricket arena with scoreboard, umpire add-on, and team booking support.', 'approved', true, false, 4.6, 221, 15, '+91 98765 43003', now(), now()),
  ('20000000-0000-0000-0000-000000000004', '10000000-0000-0000-0000-000000000004', 'night-kick-turf-koramangala', 'Night Kick Turf Koramangala', 'Bengaluru', 'Koramangala', '5th Block, near Forum signal', 12.9352, 77.6245, '#', 'Late-night football and half-court basketball with premium lighting and snack counter.', 'approved', true, true, 4.8, 366, 5, '+91 98765 43004', now(), now()),
  ('20000000-0000-0000-0000-000000000005', '10000000-0000-0000-0000-000000000005', 'smash-badminton-jp-nagar', 'Smash Badminton JP Nagar', 'Bengaluru', 'JP Nagar', '24th Main, 6th Phase', 12.9063, 77.5857, '#', 'Indoor wooden courts with coaching batches, shoe rental, and parent-friendly waiting zone.', 'approved', true, false, 4.7, 188, 20, '+91 98765 43005', now(), now()),
  ('20000000-0000-0000-0000-000000000006', '10000000-0000-0000-0000-000000000006', 'padel-pulse-sarjapur', 'Padel Pulse Sarjapur', 'Bengaluru', 'Sarjapur', 'Sarjapur Main Road, near Wipro gate', 12.9111, 77.6856, '#', 'Glass padel courts with racket rental, beginner sessions, and slick evening lighting.', 'approved', true, true, 4.8, 144, 10, '+91 98765 43006', now(), now()),
  ('20000000-0000-0000-0000-000000000007', '10000000-0000-0000-0000-000000000007', 'boundary-nets-marathahalli', 'Boundary Nets Marathahalli', 'Bengaluru', 'Marathahalli', 'Outer Ring Road service lane', 12.9569, 77.7011, '#', 'Bowling-machine compatible cricket nets for practice, coaching, and academy batches.', 'approved', false, false, 4.5, 97, 35, '+91 98765 43007', now(), now()),
  ('20000000-0000-0000-0000-000000000008', '10000000-0000-0000-0000-000000000008', 'multisport-hub-yelahanka', 'MultiSport Hub Yelahanka', 'Bengaluru', 'Yelahanka', 'New Town main road', 13.1007, 77.5963, '#', 'Large multi-sport campus for families, teams, coaches, tournaments, and weekend play.', 'approved', true, true, 4.6, 253, 18, '+91 98765 43008', now(), now())
on conflict (id) do nothing;

update public.venues
set location = st_setsrid(st_makepoint(longitude, latitude), 4326)::geography
where location is null and latitude is not null and longitude is not null;

insert into public.venue_sports (venue_id, sport_id)
select v.id, s.id
from (values
  ('lockin-arena-hsr', 'football'), ('lockin-arena-hsr', 'box-cricket'), ('lockin-arena-hsr', 'multi-sport'),
  ('striker-turf-indiranagar', 'football'),
  ('box-cricket-zone-whitefield', 'box-cricket'), ('box-cricket-zone-whitefield', 'cricket'),
  ('night-kick-turf-koramangala', 'football'), ('night-kick-turf-koramangala', 'basketball'),
  ('smash-badminton-jp-nagar', 'badminton'),
  ('padel-pulse-sarjapur', 'padel'), ('padel-pulse-sarjapur', 'tennis'),
  ('boundary-nets-marathahalli', 'cricket'),
  ('multisport-hub-yelahanka', 'multi-sport'), ('multisport-hub-yelahanka', 'football'), ('multisport-hub-yelahanka', 'tennis'), ('multisport-hub-yelahanka', 'basketball')
) as links(venue_slug, sport_slug)
join public.venues v on v.slug = links.venue_slug
join public.sports s on s.slug = links.sport_slug
on conflict do nothing;

insert into public.venue_amenities (venue_id, amenity_key, label)
select v.id, amenity_key, initcap(replace(amenity_key, '-', ' '))
from public.venues v
cross join (values
  ('floodlights'), ('parking'), ('washroom'), ('drinking water'), ('changing room'), ('seating')
) a(amenity_key)
where v.slug in ('lockin-arena-hsr', 'night-kick-turf-koramangala', 'multisport-hub-yelahanka')
on conflict (venue_id, amenity_key) do nothing;

insert into public.venue_amenities (venue_id, amenity_key, label)
select v.id, amenity_key, initcap(replace(amenity_key, '-', ' '))
from public.venues v
cross join (values ('floodlights'), ('parking'), ('washroom'), ('drinking water'), ('equipment rental')) a(amenity_key)
where v.slug in ('box-cricket-zone-whitefield', 'boundary-nets-marathahalli')
on conflict (venue_id, amenity_key) do nothing;

insert into public.venue_amenities (venue_id, amenity_key, label)
select v.id, amenity_key, initcap(replace(amenity_key, '-', ' '))
from public.venues v
cross join (values ('parking'), ('washroom'), ('drinking water'), ('changing room'), ('equipment rental'), ('coaching available')) a(amenity_key)
where v.slug in ('smash-badminton-jp-nagar', 'padel-pulse-sarjapur')
on conflict (venue_id, amenity_key) do nothing;

insert into public.venue_amenities (venue_id, amenity_key, label)
select v.id, amenity_key, initcap(replace(amenity_key, '-', ' '))
from public.venues v
cross join (values ('floodlights'), ('washroom'), ('drinking water'), ('seating'), ('parking')) a(amenity_key)
where v.slug = 'striker-turf-indiranagar'
on conflict (venue_id, amenity_key) do nothing;

insert into public.venue_policies (venue_id, cancellation_policy, rain_policy, lateness_policy, safety_notes, junior_booking_notes, rules)
select id,
  'Free cancellation up to 12 hours before play. Late cancellations convert deposit to venue credit.',
  'Rain-safe reschedule within 7 days if the venue marks the slot unplayable.',
  'Please arrive 10 minutes early. Slot time may not be extended for late arrivals.',
  'Emergency contact and venue rules are shown before confirmation.',
  'Junior groups should add a guardian contact before play.',
  array['Carry booking ID at entry', 'Respect venue staff', 'No unsafe play or property damage']
from public.venues
on conflict do nothing;

insert into public.media_assets (venue_id, storage_path, public_url, alt_text, sort_order, verified_real_photo)
select id,
  case slug
    when 'lockin-arena-hsr' then 'from-lime-300 via-emerald-400 to-sky-500'
    when 'striker-turf-indiranagar' then 'from-orange-300 via-rose-400 to-blue-500'
    when 'box-cricket-zone-whitefield' then 'from-yellow-300 via-orange-400 to-red-500'
    when 'night-kick-turf-koramangala' then 'from-fuchsia-400 via-blue-500 to-cyan-300'
    when 'smash-badminton-jp-nagar' then 'from-sky-300 via-indigo-400 to-violet-500'
    when 'padel-pulse-sarjapur' then 'from-cyan-300 via-lime-300 to-emerald-500'
    when 'boundary-nets-marathahalli' then 'from-green-300 via-emerald-500 to-slate-900'
    else 'from-blue-400 via-lime-300 to-orange-300'
  end,
  null,
  name || ' venue photo placeholder',
  10,
  false
from public.venues
on conflict do nothing;

insert into public.courts (id, venue_id, sport_id, name, surface_type, indoor_outdoor, price_per_hour, sort_order)
select gen_random_uuid(), v.id, s.id, c.name, c.surface_type, c.indoor_outdoor::public.indoor_outdoor, c.price, c.sort_order
from (values
  ('lockin-arena-hsr', 'football', 'Arena 1', 'Artificial turf', 'outdoor', 900, 10),
  ('lockin-arena-hsr', 'box-cricket', 'Arena 2', 'Artificial turf', 'outdoor', 1050, 20),
  ('striker-turf-indiranagar', 'football', 'Striker 5s', 'Artificial turf', 'outdoor', 1100, 10),
  ('box-cricket-zone-whitefield', 'box-cricket', 'Box Arena', 'Netted turf', 'covered', 800, 10),
  ('night-kick-turf-koramangala', 'football', 'Night Turf', 'Artificial turf', 'outdoor', 1000, 10),
  ('night-kick-turf-koramangala', 'basketball', 'Half Court', 'Acrylic', 'outdoor', 750, 20),
  ('smash-badminton-jp-nagar', 'badminton', 'Court 1', 'Wooden', 'indoor', 550, 10),
  ('padel-pulse-sarjapur', 'padel', 'Padel Glass 1', 'Glass court', 'outdoor', 1600, 10),
  ('boundary-nets-marathahalli', 'cricket', 'Net Lane 1', 'Practice net', 'covered', 500, 10),
  ('multisport-hub-yelahanka', 'multi-sport', 'Campus Arena', 'Multi surface', 'covered', 900, 10),
  ('multisport-hub-yelahanka', 'football', 'Football 5s', 'Artificial turf', 'outdoor', 1200, 20)
) c(venue_slug, sport_slug, name, surface_type, indoor_outdoor, price, sort_order)
join public.venues v on v.slug = c.venue_slug
join public.sports s on s.slug = c.sport_slug
where not exists (
  select 1 from public.courts existing where existing.venue_id = v.id and existing.name = c.name
);

insert into public.slots (venue_id, court_id, starts_at, ends_at, price, status, peak)
select c.venue_id,
  c.id,
  slot_start,
  slot_start + interval '1 hour',
  c.price_per_hour + case when extract(hour from slot_start) in (19, 20) then 250 else 0 end,
  case when extract(hour from slot_start) = 18 and c.sort_order = 10 then 'booked'::public.slot_status else 'available'::public.slot_status end,
  extract(hour from slot_start) in (19, 20)
from public.courts c
cross join generate_series(
  date_trunc('day', now()) + interval '18 hours',
  date_trunc('day', now()) + interval '2 days 21 hours',
  interval '1 hour'
) slot_start
where extract(hour from slot_start) between 18 and 21
on conflict do nothing;

insert into public.bookings (
  id, booking_code, guest_name, guest_phone, venue_id, court_id, slot_id, sport_id,
  starts_at, ends_at, players_count, amount, convenience_fee, deposit_amount,
  payment_mode, payment_status, booking_status, policy_acknowledged_at, venue_confirmed_at
)
select
  '30000000-0000-0000-0000-000000000001',
  'LIB-SEED-8841',
  'Aarav M',
  '+91 90000 12345',
  s.venue_id,
  s.court_id,
  s.id,
  c.sport_id,
  s.starts_at,
  s.ends_at,
  10,
  s.price,
  17,
  400,
  'deposit',
  'paid',
  'completed',
  now(),
  now()
from public.slots s
join public.courts c on c.id = s.court_id
join public.venues v on v.id = s.venue_id
where v.slug = 'lockin-arena-hsr'
limit 1
on conflict (id) do nothing;

insert into public.reviews (booking_id, venue_id, user_name, rating, comment, verified_play, published)
select id, venue_id, 'Rohan', 5, 'Slot was actually ready when we reached. Lights were elite.', true, true
from public.bookings
where booking_code = 'LIB-SEED-8841'
on conflict (booking_id) do nothing;
