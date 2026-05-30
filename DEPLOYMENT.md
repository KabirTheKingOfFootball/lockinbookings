# Lock-in Bookings Deployment Guide

This guide prepares the Lock-in Bookings website for first real deployment with Supabase accounts.

Lock-in Bookings is a sports venue booking website. Razorpay Standard Checkout support is built in, but the website can run in demo booking request mode until Razorpay keys are configured. Do not enable messaging APIs, SMS/OTP, owner mutation actions, or native mobile features for this launch.

## 1. Create a Supabase Project

1. Go to Supabase and create a new project.
2. Choose the region closest to your first users in India.
3. Save the project URL and anon public key from Project Settings -> API.
4. Save the service role key only when you are ready to test real Razorpay payment verification. Never expose it in client code.

## 1A. Check Your Local Tools

Run these from the project folder:

```bash
node -v
npm -v
npm pkg get scripts
```

Recommended:

- Node.js 20 or newer.
- Use `npx supabase` so you do not need to install Supabase CLI globally.

Check Supabase CLI:

```bash
npx supabase --version
```

If this command asks to install Supabase CLI, approve it.

## 2. Environment Variables

Required for real Supabase data/auth:

```bash
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
```

Optional until Razorpay payment launch:

```bash
SUPABASE_SERVICE_ROLE_KEY=
NEXT_PUBLIC_RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=
RAZORPAY_WEBHOOK_SECRET=
```

Local setup:

1. Copy `.env.example` to `.env.local`.
2. Paste your Supabase project URL into `NEXT_PUBLIC_SUPABASE_URL`.
3. Paste your Supabase anon public key into `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
4. Leave Razorpay/service-role vars blank until payment testing.
5. Restart `npm run dev` after changing env vars.

Hosting setup:

1. Open your hosting provider dashboard, for example Vercel project settings.
2. Add the same variables under Environment Variables.
3. Add them for Production, Preview, and Development if your host separates environments.
4. Redeploy after saving env vars.

Important:

- `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `NEXT_PUBLIC_RAZORPAY_KEY_ID` are safe public browser settings.
- `SUPABASE_SERVICE_ROLE_KEY`, `RAZORPAY_KEY_SECRET`, and `RAZORPAY_WEBHOOK_SECRET` are server-only secrets.
- Do not put secret values in `NEXT_PUBLIC_` variables.
- If env vars are missing, public pages fall back to local mock data for development.
- If Razorpay env vars are missing, checkout uses demo booking request mode and never fakes payment success.

## 2A. Supabase Auth URL Settings

Set these in Supabase Dashboard -> Authentication -> URL Configuration before testing signup.

Local development:

```text
Site URL:
http://localhost:3001

Redirect URL / Additional Redirect URLs:
http://localhost:3001/auth/callback
```

After deployment, add your production website URL too:

```text
https://YOUR-DOMAIN.com/auth/callback
```

Important:

- Remove old Lock-in Talks URLs from Site URL, Redirect URLs, and any custom email templates.
- The website signup code sends confirmation emails to `/auth/callback`, but Supabase will still use Dashboard URL Configuration and email template settings.
- If confirmation emails still redirect to Lock-in Talks, the problem is in Supabase Dashboard URL Configuration or the Supabase email template, not the Lock-in Bookings website code.

## 3. Apply Supabase Migrations

Run these SQL files in this exact order:

```text
1. supabase/migrations/0001_initial_schema.sql
2. supabase/migrations/0002_seed_bengaluru_and_rls.sql
3. supabase/migrations/0003_prelaunch_hardening.sql
4. supabase/migrations/0004_razorpay_payments.sql
5. supabase/migrations/0005_payment_indexes.sql
```

### Option A: Use Supabase CLI

Log in:

```bash
npx supabase login
```

Link this local project to your Supabase project:

```bash
npx supabase link --project-ref YOUR_PROJECT_REF
```

Your project ref is the short ID in your Supabase project URL:

```text
https://YOUR_PROJECT_REF.supabase.co
```

Push migrations:

```bash
npx supabase db push
```

Check migration status:

```bash
npx supabase migration list
```

### Option B: Use Supabase SQL Editor

1. Open Supabase Dashboard -> SQL Editor.
2. Open `0001_initial_schema.sql`, paste it, and run it.
3. Open `0002_seed_bengaluru_and_rls.sql`, paste it, and run it.
4. Open `0003_prelaunch_hardening.sql`, paste it, and run it.
5. Open `0004_razorpay_payments.sql`, paste it, and run it.
6. Open `0005_payment_indexes.sql`, paste it, and run it.
7. Do not skip `0003_prelaunch_hardening.sql`, `0004_razorpay_payments.sql`, or `0005_payment_indexes.sql`.

What they do:

- `0001_initial_schema.sql`: creates tables, enums, indexes, and base RLS.
- `0002_seed_bengaluru_and_rls.sql`: adds Bengaluru seed venues, sports, courts, slots, policies, amenities, media placeholders, reviews, and stronger RLS.
- `0003_prelaunch_hardening.sql`: prevents public signup from creating admin accounts and adds duplicate active booking protection per slot.
- `0004_razorpay_payments.sql`: adds Razorpay order/payment fields and internal accounting amounts.
- `0005_payment_indexes.sql`: recreates the active-booking-per-slot index after the new enum value is committed.

After running migrations, check that these tables exist:

- `profiles`
- `owners`
- `sports`
- `venues`
- `courts`
- `slots`
- `bookings`
- `payments`
- `reviews`

## 4. Seed Bengaluru Data

The Bengaluru seed data is included in `0002_seed_bengaluru_and_rls.sql`.

After running it, verify:

1. `sports` has football, cricket, badminton, basketball, tennis, padel, box cricket, and multi-sport.
2. `venues` has the seeded Bengaluru venues.
3. `courts` and `slots` are populated.
4. Public pages show venue cards when env vars are configured.

## 4B. Razorpay Test Mode Setup

Skip this section until you have Razorpay keys. Without these keys, checkout still works in demo booking request mode.

Use Razorpay Test Mode first.

1. Create a Razorpay account and switch to Test Mode.
2. Copy the Key ID into `NEXT_PUBLIC_RAZORPAY_KEY_ID`.
3. Copy the Key Secret into `RAZORPAY_KEY_SECRET`.
4. Add `SUPABASE_SERVICE_ROLE_KEY` as a server-only env var so verified payments can update bookings safely.
5. Do not expose the Key Secret or service role key in browser code or `NEXT_PUBLIC_` env vars.
6. Add this webhook endpoint in Razorpay after local tunnelling or deployment:

```text
https://YOUR-DOMAIN.com/api/razorpay/webhook
```

For local webhook testing, use a tunnel URL and point Razorpay to:

```text
https://YOUR-TUNNEL-DOMAIN.com/api/razorpay/webhook
```

Enable at least these webhook events:

```text
payment.captured
payment.failed
refund.processed
```

Set the same webhook secret in Razorpay and `RAZORPAY_WEBHOOK_SECRET`.

Internal accounting note:

- The customer only sees the total payable amount.
- The internal fee split is stored in the `payments` table as `platform_fee_amount` and `venue_share_amount`.
- Do not show fee percentages, owner share, or platform split in public checkout UI.

## 4C. Demo Mode Without Razorpay

Use this while Razorpay is pending:

1. Start the dev server.
2. Open `/search`.
3. Select a venue.
4. Select an available slot.
5. Open checkout.
6. Click `Send booking request`.
7. Confirm the confirmation page says booking request sent and online payment was not collected.
8. Open `/bookings` and check the request appears for the logged-in player.

Later payment mode:

1. Add Razorpay env vars.
2. Add `SUPABASE_SERVICE_ROLE_KEY`.
3. Restart the server.
4. Test Razorpay checkout.
5. Confirm bookings are marked confirmed only after payment verification.

## 4A. SQL Snippets To Verify Setup

Run these in Supabase SQL Editor.

Verify profiles table:

```sql
select column_name, data_type
from information_schema.columns
where table_schema = 'public' and table_name = 'profiles'
order by ordinal_position;
```

Verify venues were seeded:

```sql
select slug, name, city, area, status, verified, featured
from public.venues
order by name;
```

Verify owners exist:

```sql
select id, business_name, contact_name, profile_id, status
from public.owners
order by business_name;
```

Check player profile:

```sql
select id, email, full_name, phone, role
from public.profiles
where email = 'player@example.com';
```

Check owner profile:

```sql
select id, email, full_name, phone, role
from public.profiles
where email = 'owner@example.com';
```

Manually assign admin safely:

```sql
update public.profiles
set role = 'admin'
where email = 'admin@example.com'
  and role <> 'admin';
```

Verify admin:

```sql
select id, email, role
from public.profiles
where email = 'admin@example.com';
```

Connect owner profile to seeded owner:

```sql
update public.owners
set profile_id = (
  select id from public.profiles where email = 'owner@example.com'
)
where id = 'OWNER_UUID_FROM_PUBLIC_OWNERS_TABLE';
```

Verify owner connection:

```sql
select o.id, o.business_name, p.email, p.role
from public.owners o
left join public.profiles p on p.id = o.profile_id
where p.email = 'owner@example.com';
```

Basic RLS visibility check for approved public venue data:

```sql
select name, status, verified
from public.venues
where status = 'approved'
order by name;
```

## 5. Create Test Accounts

Create these accounts through the website signup form or Supabase Auth dashboard:

### Player Test Account

- Role selected on website: `Player`
- Use this account to test public booking requests.

Flow:

```text
Login -> Home -> Search -> Venue -> Request slot -> Confirmation -> My booking requests
```

### Owner Test Account

- Role selected on website: `Owner`
- Use this account to test protected owner pages.

Flow:

```text
Login -> /owner -> /owner/venue -> /owner/slots -> /owner/bookings
```

### Admin Test Account

Do not create admin through public signup. Public signup is intentionally limited to player/owner.

Create a normal account first, then manually assign admin role in Supabase.

Flow:

```text
Login -> /admin
```

## 6. Manually Assign Admin Safely

Only do this for a trusted internal account.

In Supabase SQL editor, replace the email and run:

```sql
update public.profiles
set role = 'admin'
where email = 'admin@example.com';
```

Then verify:

```sql
select id, email, role
from public.profiles
where email = 'admin@example.com';
```

Admin role should never be selectable from public signup.

## 7. Connect Owner Profile to Seeded Owner Record

Seeded owner records exist without real auth profile links. To connect an owner login to a seeded owner row:

1. Sign up as owner on the website.
2. Find the owner profile:

```sql
select id, email, role
from public.profiles
where email = 'owner@example.com';
```

3. Pick a seeded owner:

```sql
select id, business_name, profile_id
from public.owners
order by business_name;
```

4. Connect the profile:

```sql
update public.owners
set profile_id = 'PROFILE_UUID_FROM_STEP_2'
where id = 'OWNER_UUID_FROM_STEP_3';
```

5. Log in as that owner and visit `/owner`.

## 8. Test the Main Flows

### Public Visitor

```text
Home -> Search -> Venue -> Select slot -> Checkout -> Razorpay payment -> Booking confirmation
```

Check:

- Website purpose is clear.
- Venue cards are clickable.
- Slots can be selected.
- Checkout shows total payable and Razorpay-powered payment CTA.
- Confirmation says booking confirmed only after server-side verification.
- Public checkout does not show internal fee split.

### Player

```text
Signup/Login -> Pay for slot -> Confirmation -> /bookings
```

Check:

- User sees only their own booking requests.
- Empty state is helpful if no bookings exist.

### Owner

```text
Login -> /owner -> /owner/venue -> /owner/slots -> /owner/bookings
```

Check:

- Owner sees only connected venue records.
- Placeholder action buttons are disabled.
- Payment wording shows payment status and settlement placeholders only.

### Admin

```text
Login as manually assigned admin -> /admin
```

Check:

- Non-admin users cannot access `/admin`.
- Admin page is internal and safe.
- Dangerous actions are disabled.

## 9. Deploy to a Web Host

Recommended simple path:

1. Push the repository to GitHub.
2. Import the project into Vercel or another Next.js host.
3. Set Supabase and Razorpay environment variables.
4. Deploy.
5. Open the deployed URL and run the test flows above.

Build command:

```bash
npm run build
```

Start command for hosts that need it:

```bash
npm run start
```

## 10. Do Not Enable Yet

Do not enable these for first launch:

- Messaging API integrations
- SMS/OTP login
- Owner mutation actions
- Native mobile product features

## 11. Do Not Launch Publicly Until

- All migrations are applied in order.
- `0003_prelaunch_hardening.sql`, `0004_razorpay_payments.sql`, and `0005_payment_indexes.sql` are applied.
- RLS is verified in the Supabase dashboard.
- Public signup cannot create admin users.
- Admin role is assigned manually only.
- Owner test account is linked to a seeded owner record.
- Support contact details are updated.
- Mobile layouts are tested.
- Razorpay test payment success and failure are checked.
- No internal fee split appears in public UI.
- Domain and deployment are configured.
- Terms, Privacy, and Policies pages are reviewed.

## 12. Final Commands

Run before deployment:

```bash
npm install
npm run lint
npm run build
npm run dev
```

There is currently no separate `typecheck` script. `npm run build` runs Next.js TypeScript checks.
