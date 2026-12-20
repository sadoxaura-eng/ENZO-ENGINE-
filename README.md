# ENZO ENGINE X — Cloudflare starter

Starter foundation for an independent digital marketplace. No Vercel dependency.

## Stack
- Cloudflare Pages (static frontend)
- Cloudflare Worker (API)
- Cloudflare D1 (products database)
- Cloudflare R2 (product assets; binding prepared)
- Cloudflare Access (protect `/admin/*` and Worker admin routes)
- Turnstile (anti-bot; site key placeholder in frontend)

## Important
This is a starter, not a deployed or production-ready store. Payments, customer accounts,
order fulfillment, email delivery, tax/legal pages and full admin workflows must be added
and tested before accepting real orders. Never put secrets in frontend files.

## Setup
1. Create a new GitHub repository named `ENZO-ENGINE-X`.
2. Upload this folder's contents to the repository root.
3. In Cloudflare, create a Pages project connected to that repository.
4. Create a D1 database named `enzo-engine-x-db`, then run `schema.sql`.
5. Create an R2 bucket named `enzo-engine-x-assets`.
6. Create a Worker and configure bindings from `wrangler.toml`.
7. Set `ADMIN_EMAIL` and `CF_ACCESS_TEAM_DOMAIN` as Worker secrets/vars.
8. Configure Cloudflare Access to require your email for `/admin/*` and `/api/admin/*`.
9. Add the Turnstile site key to `public/config.js` and the secret as Worker secret `TURNSTILE_SECRET`.
10. Deploy Pages and Worker, then set `API_BASE` in `public/config.js` to the Worker URL.

Do not enable public admin access. Do not add payment keys until a trusted payment provider
and server-side webhook verification are implemented.
