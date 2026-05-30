-- Payment-related indexes that depend on enum values added in 0004.
-- Keep this separate so Postgres can commit the new enum labels first.

drop index if exists bookings_one_active_request_per_slot_idx;

create unique index if not exists bookings_one_active_request_per_slot_idx
on public.bookings(slot_id)
where booking_status in ('pending_payment', 'payment_pending', 'confirmed');
