-- Pre-deployment hardening.
-- Public signup can create player/owner profiles only. Admin roles must be assigned manually by a trusted admin.

create or replace function public.create_profile_for_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  requested_role text;
  safe_role public.user_role;
begin
  requested_role := new.raw_user_meta_data ->> 'role';
  safe_role := case when requested_role = 'owner' then 'owner'::public.user_role else 'player'::public.user_role end;

  insert into public.profiles (id, full_name, phone, email, role)
  values (
    new.id,
    new.raw_user_meta_data ->> 'full_name',
    new.raw_user_meta_data ->> 'phone',
    new.email,
    safe_role
  )
  on conflict (id) do update set
    full_name = excluded.full_name,
    phone = excluded.phone,
    email = excluded.email,
    role = case
      when public.profiles.role = 'admin' then public.profiles.role
      else excluded.role
    end,
    updated_at = now();

  return new;
end;
$$;

create unique index if not exists bookings_one_active_request_per_slot_idx
on public.bookings(slot_id)
where booking_status in ('pending_payment', 'confirmed');
