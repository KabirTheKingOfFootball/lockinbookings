# Supabase Data Model Plan

This website is prepared for real Supabase data while keeping the current UI working on seed data when Supabase env vars are missing.

## Current Phase

- Real schema lives in `supabase/migrations/0001_initial_schema.sql`.
- Bengaluru seed data and first-pass production RLS live in `supabase/migrations/0002_seed_bengaluru_and_rls.sql`.
- Prelaunch auth/booking hardening lives in `supabase/migrations/0003_prelaunch_hardening.sql`.
- TypeScript table contracts live in `src/lib/db/schema.ts`.
- Read/query adapters live in `src/lib/db/queries.ts`.
- UI can keep rendering from seed data until `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` are configured.
- Payments are intentionally not implemented. The `payments` table is only a future-proof ledger shell.
- Auth is email/password through Supabase for now. Phone OTP can be added after SMS provider configuration.

## Core Tables

- `profiles`: Auth-linked users for players, parents, coaches, owners, admins, and support.
- `owners`: Venue operator accounts with owner status, subscription plan, and 7.7% platform commission in basis points.
- `sports`: Master sports catalog.
- `venues`: Venue listing, trust status, verification, location, ratings, and owner response metadata.
- `venue_sports`: Many-to-many venue sport support.
- `venue_amenities`: Searchable amenity records.
- `venue_policies`: Versioned cancellation, rain, lateness, rules, junior notes, and safety notes.
- `media_assets`: Future Supabase Storage references for real venue photos.
- `courts`: Bookable courts/grounds/nets under a venue.
- `slots`: Time inventory with available, held, booked, blocked, and cancelled states.
- `bookings`: Player/guest booking record with policy acknowledgement, convenience fee, deposit, status, and venue-side commission.
- `payments`: Future gateway ledger. No payment collection is implemented yet.
- `reviews`: Verified-play reviews tied to completed bookings.
- `support_cases`: Grievance and support ticket flow.
- `admin_controls`: Approval/rejection/feature toggles and admin workflow.
- `admin_audit_logs`: Admin action history.

## Money Model

- User-side convenience fee: `17` rupees, stored on `bookings.convenience_fee`.
- Venue-side Lock-in commission: `770` basis points, which equals `7.7%`.
- `bookings.platform_commission_amount` is generated from slot amount and basis points.
- Payment gateway execution will come later through hosted checkout and webhooks.

## Production Steps Next

1. Create Supabase project.
2. Run `supabase/migrations/0001_initial_schema.sql`.
3. Run `supabase/migrations/0002_seed_bengaluru_and_rls.sql`.
4. Run `supabase/migrations/0003_prelaunch_hardening.sql`.
5. Add env vars from `.env.example`.
6. Create test users for player and owner roles.
7. Assign admin role manually in Supabase for trusted internal users only.
8. Connect real owner profiles to seeded owner records where needed.
9. Add hosted payment gateway only after slot locking and webhook validation are ready.
