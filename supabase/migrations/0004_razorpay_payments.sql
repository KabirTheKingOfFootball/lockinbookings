-- Razorpay payment support.
-- Internal fee split is stored for accounting, but should not be displayed to public users.

alter type public.payment_status add value if not exists 'created';
alter type public.booking_status add value if not exists 'payment_pending';
alter type public.payment_method add value if not exists 'razorpay';

alter table public.payments
  add column if not exists razorpay_order_id text,
  add column if not exists razorpay_payment_id text,
  add column if not exists razorpay_signature text,
  add column if not exists amount_total integer,
  add column if not exists platform_fee_amount integer not null default 0,
  add column if not exists venue_share_amount integer not null default 0,
  add column if not exists currency text not null default 'INR';

update public.payments
set amount_total = amount
where amount_total is null;

alter table public.payments
  alter column amount_total set not null;

create unique index if not exists payments_razorpay_order_id_idx
on public.payments(razorpay_order_id)
where razorpay_order_id is not null;

create unique index if not exists payments_razorpay_payment_id_idx
on public.payments(razorpay_payment_id)
where razorpay_payment_id is not null;

-- The active-booking partial index is recreated in 0005.
-- Postgres does not allow a newly added enum value to be used in an index
-- predicate inside the same transaction that adds it.
