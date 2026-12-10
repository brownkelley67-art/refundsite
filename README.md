# ChargeBack

ChargeBack is a scam-response guidance website for people affected by online fraud. It explains immediate steps, evidence preservation, account security, and ways to contact banks, platforms, or official reporting channels.

## Development

```sh
cp .env.example .env
npm install
npm run dev
```

`npm run dev` starts both Express and Vite; the Vite server proxies `/api` requests to Express on port 3001. Run `npm test` for API tests, `npm run build` to create the production frontend bundle, and `npm run preview` to serve it locally.

If Vite is already running on port 5173, start only the API with `npm run dev:api` in another terminal instead of launching a second Vite process.

## Current limits

- The contact form stores submissions in the configured Supabase project.
- Registration and login use Supabase Auth; signed-in users can create and view their own case records.
- Signed-in users can submit account requests for transfers, deposits, currency swaps, simulated card applications, loans, tax refunds, and grants. Staff may issue a display-only simulated card for an application; it has no payment credentials or payment capability. The site does not move money, issue real cards, file returns, or approve loans or grants.
- The dashboard securely collects KYC and employment details, including the selected identity-document type and encrypted front/back, selfie, and passport-photograph uploads. Government IDs and uploaded images are encrypted before storage; only staff IDs explicitly allowlisted on the server can review them.
- Claim filing and newsletter signup are not connected to a service.
- The site cannot reverse payments or guarantee a recovery.
- Contact a bank or payment provider through its official channel if a payment has just been made.

## Backend service

The backend is an Express REST API backed by Supabase Auth and Postgres. It provides `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`, `PATCH /api/auth/profile`, `GET /api/cases`, `POST /api/cases`, `GET /api/requests`, `POST /api/requests`, `GET /api/kyc`, `POST /api/kyc/uploads`, `DELETE /api/kyc/uploads`, `POST /api/kyc/submit`, `DELETE /api/kyc`, `GET /api/demo-account`, `GET /api/demo-cards`, `POST /api/contact`, staff-only `/api/admin` review and demo-ledger endpoints, and `GET /api/health`. Profile updates are limited to the authenticated user’s name, username, and optional phone; email, password, and MFA settings are not editable in this interface. User endpoints derive ownership from the verified session; admin endpoints separately check the server-side staff UUID allowlist. Vercel exposes these routes as serverless functions from `api/`. Apply the updated `supabase/schema.sql` before using these features.

Case statuses are displayed in the user dashboard and can be updated by allowlisted staff in `/staff/console`. Staff notes are private to the admin API. Do not collect passwords, one-time codes, complete card or account numbers, or wallet recovery phrases in case descriptions.

Account requests are private to each user and stored in `account_requests`; allowlisted staff can update their review status, add private notes, and issue one simulated card for an in-review card application. Staff-entered display numbers must start with `DEMO-`, display codes must be `DEMO` or `N/A`, and expiry dates must use `MM/YY`; the API rejects ordinary card-number/CVV formats. The private `demo_virtual_cards` table stores only these display labels, status, and request linkage. The applicant sees those labels, the staff-entered expiry date, their profile name, and a non-sensitive reference. No issuer, real card credentials, spendable balance, or payment capability is connected. Issuance is audited and marks the application resolved. Local/international transfers, currency swaps, and cryptocurrency withdrawals are inquiry records only: the app does not connect to banks, wallets, or payment services and cannot move funds. The currency-swap estimate uses an illustrative, non-live demo rate. Other request forms do not issue real cards, process tax refunds, or approve lending or grant applications. Do not include passwords, one-time codes, full card or account numbers, wallet addresses, private keys, or recovery phrases in request descriptions.

After KYC submission, the API creates a `demo_accounts` record with zero-valued sample balances. The dashboard reads that user's demo account and demo transactions from `GET /api/demo-account`; only allowlisted staff can set the displayed USD/BTC values and limit, add sample transactions, or change their statuses. These records are simulated display data only: they are not funds, payments, recoveries, or money owed, and the API cannot move money. Staff access and changes are audited in `admin_audit_log`.

KYC submissions store the requested personal, address, next-of-kin, employment, and income details, the selected identity-document type, an explicit consent timestamp, and a `pending_review` status in `kyc_submissions`. The four required images (front/back document, selfie, and passport photograph) are encrypted in the browser with per-image AES-256-GCM keys before direct signed upload to the private `kyc-id-images` Supabase Storage bucket. The API wraps each per-image key with the stable `KYC_ENCRYPTION_KEY`, verifies the uploaded ciphertext and image signature before finalizing a submission, and lets authorized staff decrypt images while supporting legacy submissions. JPEG, PNG, WebP, GIF, and BMP are accepted at up to 10 MiB per image and 40 MiB total; image bytes bypass the Vercel function request-size limit. The browser receives only short-lived signed upload tokens and the Supabase anon key, never the service-role key. Staged uploads expire after 24 hours and are removed by the daily KYC cleanup; submitted records and images expire after 365 days. Users can request earlier KYC deletion, but the submission and images remain stored until an allowlisted staff member approves the request in the staff console; staff can also deny it. Both decisions are recorded in `admin_audit_log`. The unlinked `/staff/console` route is protected by server-side checks on every admin API request; only Supabase Auth user IDs listed in `ADMIN_USER_IDS` can access it. Authorized staff can view decrypted KYC IDs/images, manually review submissions, mark the verification status, review cases, account requests, and contact records, and add internal notes. Sensitive record access and staff changes are written to `admin_audit_log`; notes are stored in the private `admin_notes` table. Staff can update statuses and add notes, but cannot edit user-submitted details. Identity decisions are made by staff; no external identity verification provider is connected. Users can view submission status and request deletion of their KYC submission. Apply `supabase/schema.sql` to create/update the private bucket and staff tables. Configure a strong `CRON_SECRET`, a stable `KYC_ENCRYPTION_KEY`, and `ADMIN_USER_IDS` in Vercel. Generate a 32-byte encryption key with `node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"`; a 64-character hexadecimal encoding is also accepted. Keep the key stable and do not rotate or lose it without migrating existing encrypted values.

To authorize staff, create their Supabase Auth accounts and set `ADMIN_USER_IDS` to a comma-separated list of their immutable Auth user UUIDs (from Supabase Dashboard → Authentication → Users). Do not use email addresses or client-controlled user metadata as the allowlist. Signup currently auto-confirms emails, so email-only admin checks would allow account impersonation. The staff route is intentionally omitted from public navigation, but obscurity is not a security boundary; server-side UUID authorization is mandatory.

Copy `.env.example` to `.env` and configure:

- `SUPABASE_URL`: your Supabase project URL.
- `SUPABASE_ANON_KEY`: Supabase's anon/publishable key, used server-side for Auth requests.
- `SUPABASE_SERVICE_ROLE_KEY`: the server-only service role key. Never expose it to frontend code or commit it.
- `CRON_SECRET`: a strong random secret used to authorize the scheduled KYC-retention cleanup.
- `KYC_ENCRYPTION_KEY`: a stable, base64-encoded 32-byte key used to encrypt government IDs and uploaded ID images. The KYC submit endpoint returns an error if it is missing or invalid.
- `ADMIN_USER_IDS`: comma-separated Supabase Auth user UUIDs allowed to access the staff dashboard and admin API. Leave empty to disable staff access.
- `CLIENT_ORIGIN`: exact frontend origin allowed by CORS (for local development, `http://localhost:5173`).
- `PORT`: optional Express port (defaults to `3001`).

Deploy the Vite frontend and Express API together in the existing Vercel project. Add `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `CRON_SECRET`, `KYC_ENCRYPTION_KEY`, and `CLIENT_ORIGIN` to the Vercel environment variables. Leave `VITE_API_BASE_URL` empty so the frontend calls the same-origin `/api` routes. Vercel builds the frontend, runs the Express API as functions, and invokes the KYC cleanup once daily.

Registration uses the server-only Supabase Admin API to mark new users as confirmed and signs them in immediately; no confirmation email is sent. This means signup does not verify control of the email address, so do not treat it as verified identity. Registration creates a private profile row from validated Auth metadata; users can read only their own profile, case records, account requests, and KYC submission under Row Level Security.

### Technology options and recommendations

- **Chosen stack:** React + Vite, Express on Node.js, Supabase Postgres, and Supabase's server-side client library.
- **Next:** Define case-data retention and add a staff workflow for reviewing cases and updating statuses.
- **Alternatives:** Fastify instead of Express for a lean API, or a managed form/email service if you only need inbox delivery and not stored submissions. If you later split the backend into another project, keep the API origin in `VITE_API_BASE_URL` and restrict CORS to the frontend origin.
- **Privacy:** define retention, access controls, encryption, and consent before collecting detailed case data. Never request passwords, one-time codes, full card numbers, or wallet recovery phrases.
