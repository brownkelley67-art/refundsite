# ChargeBack

ChargeBack is a scam-response guidance website for people affected by online fraud. It explains immediate steps, evidence preservation, account security, and ways to contact banks, platforms, or official reporting channels.

## Development

```sh
cp .env.example .env
npm install
npm run dev:api
```

In another terminal, run `npm run dev` for the Vite frontend. The Vite dev server proxies `/api` requests to Express on port 3001. Run `npm test` for API tests, `npm run build` to create the production frontend bundle, and `npm run preview` to serve it locally.

## Current limits

- The contact form stores submissions in the configured Supabase project.
- Registration and login are frontend previews; they do not create accounts or submit claims.
- Case tracking and newsletter signup are not connected to a service.
- The site cannot reverse payments or guarantee a recovery.
- Contact a bank or payment provider through its official channel if a payment has just been made.

## Backend service

The backend is an Express REST API backed by Supabase Postgres. `POST /api/contact` validates and stores contact messages. `GET /api/health` is a basic health check. Vercel exposes these routes as serverless functions from `api/`. Apply `supabase/schema.sql` to your Supabase project before starting the API.

Copy `.env.example` to `.env` and configure:

- `SUPABASE_URL`: your Supabase project URL.
- `SUPABASE_SERVICE_ROLE_KEY`: the server-only service role key. Never expose it to frontend code or commit it.
- `CLIENT_ORIGIN`: exact frontend origin allowed by CORS (for local development, `http://localhost:5173`).
- `PORT`: optional Express port (defaults to `3001`).

Deploy the Vite frontend and Express API together in the existing Vercel project. Add `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, and `CLIENT_ORIGIN` to the Vercel environment variables. Leave `VITE_API_BASE_URL` empty so the frontend calls the same-origin `/api` routes. Vercel builds the frontend and runs the Express API as functions.

### Technology options and recommendations

- **Chosen stack:** React + Vite, Express on Node.js, Supabase Postgres, and Supabase's server-side client library.
- **Next:** Supabase Auth is a good fit if you later enable account registration and login. Add per-user authorization and a separate case table before enabling private case tracking.
- **Alternatives:** Fastify instead of Express for a lean API, or a managed form/email service if you only need inbox delivery and not stored submissions. If you later split the backend into another project, keep the API origin in `VITE_API_BASE_URL` and restrict CORS to the frontend origin.
- **Privacy:** define retention, access controls, encryption, and consent before collecting detailed case data. Never request passwords, one-time codes, full card numbers, or wallet recovery phrases.
