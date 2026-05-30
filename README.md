# Lock-in Bookings

Lock-in Bookings is a mobile-first sports venue booking website for India. The MVP helps users discover verified venues in Bengaluru, compare live slots, and send booking requests. Razorpay online payment support is built in, but it is optional until keys are configured.

This is a website/platform project, not a native mobile product.

## Run Locally

```bash
npm install
npm run dev
```

Open `http://localhost:3001` if you are testing the configured Supabase auth redirect, or use the port printed by Next.js and update Supabase Auth URLs to match.

## Environment Variables

Copy `.env.example` to `.env.local`.

Required for real Supabase data/auth:

```bash
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
```

Optional for future Razorpay payment launch:

```bash
NEXT_PUBLIC_RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=
RAZORPAY_WEBHOOK_SECRET=
SUPABASE_SERVICE_ROLE_KEY=
```

Only `NEXT_PUBLIC_*` variables are sent to the browser. Keep `SUPABASE_SERVICE_ROLE_KEY`, `RAZORPAY_KEY_SECRET`, and `RAZORPAY_WEBHOOK_SECRET` server-only.

## Supabase Setup

Run migrations in order:

```bash
supabase/migrations/0001_initial_schema.sql
supabase/migrations/0002_seed_bengaluru_and_rls.sql
supabase/migrations/0003_prelaunch_hardening.sql
supabase/migrations/0004_razorpay_payments.sql
supabase/migrations/0005_payment_indexes.sql
```

If Supabase public env vars are missing, public venue pages keep working with local mock fallback data. If Razorpay keys are missing, checkout uses demo booking request mode and does not fake payment success.

For step-by-step deployment instructions, see [DEPLOYMENT.md](./DEPLOYMENT.md).

## Payments

- Razorpay orders are created server-side.
- Users enter card/UPI details only inside Razorpay managed checkout.
- Razorpay signatures are verified server-side before a booking becomes confirmed.
- If Razorpay env vars are missing, users can still send a booking request without online payment.
- Internal fee split is stored in `payments.platform_fee_amount` and `payments.venue_share_amount` for admin/accounting, but public users only see total payable.

## Auth and Roles

- Users can sign up/login with Supabase email/password.
- Profiles are created automatically.
- Public signup supports player and owner only.
- Admin role is manual-only in Supabase.
- Owner pages are protected for owner/admin roles.
- Admin page is protected for admin role.

## Booking Flow

Demo mode:

Home/Search -> Venue -> Select slot -> Checkout -> Send booking request -> Confirmation -> My bookings

Payment mode later:

Home/Search -> Venue -> Select slot -> Checkout -> Razorpay payment -> Server verification -> Confirmation -> My bookings

## Intentionally Not Included Yet

- WhatsApp/SMS APIs
- Real OTP/SMS login
- Native mobile product
- Owner mutation actions
- Production legal review

## Launch Checklist

- Env vars set
- Supabase migrations applied through `0005_payment_indexes.sql`
- RLS checked in Supabase
- Bengaluru seed data loaded
- Razorpay test mode keys configured before payment launch
- Razorpay webhook configured before payment launch
- Build passes
- Mobile checked
- Protected pages checked
- No internal fee split appears in public checkout
- Support contact updated
- Domain and deployment configured

## Commands

```bash
npm run lint
npm run build
```
