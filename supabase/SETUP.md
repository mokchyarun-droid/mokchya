# Supabase setup

1. Create a Supabase project. In SQL Editor run migrations/001_mokchya.sql once on a fresh project.
2. Copy .env.example to .env.local and fill in the project URL, anon key and service_role key from project settings. Keep the service role key on the server only.
3. Restart the development server after setting environment variables.
4. In Table Editor create run_events. Set published to true to display an event. Set registration_status to Open, fee_npr to the amount, and qr_image to a publicly accessible image URL to enable registration. Set route_map_image, bib_collection and inclusions as needed.
5. Add runners with public_profile enabled only for runners who agree to public display. Add run_results with publication_status set to published to display records.
6. Review registrations and membership_requests in the private Table Editor. Verify payments manually by changing payment_status. No payment provider verification is integrated.

Upload QR codes and route maps to a public Storage bucket for public event images, or use a trusted image host. Never upload medical or personal registration data to a public bucket.

Without environment variables the public pages show sample data. Registration, membership submissions and the admin dashboard require Supabase.

Before public launch, configure abuse protection and rate limiting on the two submission endpoints, and establish a retention policy for contact and optional injury information. Use a persistent server runtime with the environment variables configured.

## Admin access

Run migrations/002_admin.sql after 001_mokchya.sql. In Authentication > Users create a confirmed email/password user. Set its app_metadata role to admin using the Supabase admin API or SQL Editor:

    update auth.users
    set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role":"admin"}'::jsonb
    where id = 'REPLACE_WITH_AUTH_USER_UUID';

Use the circle icon in the navbar to sign in. Admin access is checked against the authenticated user's app_metadata on every request. Sign in again when the session expires. The dashboard supports event, runner and result editing, registration search, payment verification and timing publication. Obtain the runner's consent before publishing their name and result.

## Leaderboard divisions
Run migrations/003_runner_divisions.sql. In Admin > Runners, set each runner's chosen division to female or male. Unspecified runners appear in Overall only.

## Event image uploads
Run migrations/005_event_images.sql. In Admin > Events, upload PNG, JPEG or WebP images up to 5 MB for the payment QR and route map. Save the event after upload. Images are stored publicly in the mokchya-event-images bucket. Admin distance fields use kilometres, converted to metres for storage.

## Member management and payment screenshots

Run migrations/007_members_and_payment_screenshots.sql in the Supabase SQL Editor before using the updated dashboard and registration form. Deleting an event also deletes its registrations and results. The Members tab supports creating, editing and deleting membership requests. New payment screenshots are stored in the private mokchya-payment-screenshots bucket and can be viewed from registration details while signed in as an admin. Existing payment references remain available for older registrations.

## Search settings
Set NEXT_PUBLIC_SITE_URL in .env.local and your hosting environment to the full public HTTPS domain. This sets canonical URLs, social previews and sitemap addresses.
