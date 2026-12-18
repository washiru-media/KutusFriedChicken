# Kutus Fried Chicken & Chips — Premium Website V2

A responsive, cinematic restaurant storefront with product filtering, shopping cart, WhatsApp checkout, cash payment instructions, delivery/collection choice, and an optional Supabase-powered admin dashboard.

## Included files
- `index.html` — public storefront
- `styles.css` — hybrid dark/light premium design and advanced motion
- `config.js` — restaurant details, WhatsApp and Supabase public config
- `menu.js` — proposed starter menu and suggested KSh prices
- `storefront.js` — menu, cart, WhatsApp checkout, optional order logging
- `admin.html`, `admin.css`, `admin.js` — private admin portal
- `supabase/schema.sql` — database tables and Row Level Security policies
- `vercel.json` — static deployment headers and routes

## Current restaurant settings
- WhatsApp: 0745710428 (configured as `254745710428`)
- Location: Kutus, Kirinyaga County, Kenya
- Ordering: WhatsApp handoff
- Fulfilment: home delivery and collection
- Payment: cash on delivery / collection
- Menu: proposed starter catalogue; prices must be approved by the restaurant before launch.

## Preview
Extract the ZIP and open `index.html` in a modern browser. Internet access is required for Google Fonts, Supabase CDN (when enabled), and the remote food photographs. For best testing, use a local static server or deploy to a temporary HTTPS preview.

## Configure Supabase and the admin dashboard
1. Create a Supabase project.
2. In Supabase SQL Editor, run `supabase/schema.sql`.
3. In Authentication > Users, create the restaurant admin user with a secure password.
4. Copy that user's UUID and run the final `insert into public.user_roles ...` statement from the SQL file after replacing the placeholder UUID.
5. In Supabase project settings, copy the Project URL and anon/public key.
6. Put those values in `config.js` (`supabaseUrl` and `supabaseAnonKey`). The anon key is intended for browser use only when RLS is correctly enabled.
7. Open `admin.html` on the deployed website and sign in with the admin user's email/password.
8. Add menu items through Menu Manager. The storefront loads available items from Supabase; if Supabase is not configured or has no rows, it uses the local `menu.js` catalogue.

**Never put the Supabase `service_role` key in `config.js`, HTML, JavaScript, GitHub, or any browser-accessible file.** Do not disable RLS. Use a strong unique admin password and enable MFA in Supabase where available.

## Order flow and important limitations
- Customers add products, provide their name and phone number, select home delivery or collection, and submit the order.
- The website optionally records the order in Supabase, then opens WhatsApp with the full pre-filled order text addressed to 0745710428. The customer must press Send in WhatsApp.
- Admin can view and update orders saved to Supabase.
- If Supabase is not configured, WhatsApp ordering still works, but the admin dashboard and order database do not.
- Public order inserts are allowed by the provided RLS policy; this basic setup is suitable for a starter deployment but should be strengthened with server-side validation, rate limiting, CAPTCHA/anti-spam and stricter field/quantity/price verification before high-volume production. Browser-submitted prices must not be treated as authoritative.
- Delivery charges are not calculated yet; the restaurant confirms delivery fee and final total on WhatsApp.
- No online payment is processed. Payment is cash on delivery or collection.
- Suggested menu prices and stock photos are illustrative. Confirm prices, portions, food imagery, opening hours, delivery zones and exact restaurant pin before launch.

## Deploy to Vercel
1. Upload/extract the project into a GitHub repository.
2. Import the repository in Vercel.
3. Framework preset: Other. Build command: leave empty. Output directory: `.` (project root).
4. Deploy. Connect a domain when ready.
5. Configure Supabase as above, then test a full WhatsApp order and admin sign-in on the deployed HTTPS site.

## Security notes
The admin interface is not secured by hiding its URL; access is enforced by Supabase Auth plus the `user_roles` admin check and database RLS. Review SQL policies before production. Do not store payment credentials or secret API keys in frontend files.
