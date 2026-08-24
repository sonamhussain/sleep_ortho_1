# SLEEP ORTHO — Project Context

Last updated: 2026-08-24. This file reflects the actual, verified state of the codebase — not
aspirational status. When you change architecture, update this file in the same change.

## 1. Project Overview

SLEEP ORTHO is a premium mattress e-commerce storefront with a Master Admin dashboard for
product, order, review, discount/offer, advertisement, and audit-log management. Built on
TanStack Start (React 19), Prisma, and Stripe.

## 2. Tech Stack

- **Frontend**: React 19, TanStack Router (file-based routing), Vite 8, Tailwind CSS v4,
  shadcn/ui (Radix primitives), TanStack Query, Zustand-style Context store (`src/lib/store.tsx`)
- **Backend**: TanStack Start server routes (`server: { handlers }` on `createFileRoute`) and
  server functions (`createServerFn`), running on Node via Nitro
- **Database**: Prisma ORM. **Dev**: SQLite (`prisma/dev.db`). **Production**: switch to
  Postgres (see §11).
- **Auth**: JWT stored in an httpOnly session cookie (not localStorage)
- **Payments**: Stripe (PaymentIntents API + webhook)
- **Validation/rate limiting**: hand-written (`src/backend/middleware.ts`, `rateLimit.ts`)

## 3. Critical Framework Convention — Read This First

This project's Vite config (`@lovable.dev/vite-tanstack-config`) enforces an **import-protection
rule that denies any client-reachable file from importing anything under a directory literally
named `server/`**. This is why server-only code lives in **`src/backend/`**, not `src/server/`.

- `src/backend/*` — server-only modules (Prisma client, auth, session cookies, rate limiting,
  audit logging, Stripe helpers, validators). **Never** import these from a route component or
  loader directly — the dev server throws a build error if you do.
- `src/fns/*` — `createServerFn()` wrappers around `src/backend/*` logic, meant to be called from
  an isomorphic route `loader`/`beforeLoad` (these run on both server and client, so they can't
  import Prisma directly; `createServerFn` handles the client/server split). Example:
  `src/fns/product.fn.ts`, `src/fns/session.fn.ts`.
- `src/routes/api/*` — REST-style HTTP endpoints using the `server: { handlers: { GET, POST, ... } }`
  property on `createFileRoute`. These power `fetch()` calls from client components/hooks.

Two other easy-to-miss conventions:
- A route file **must** `export const Route = createFileRoute(...)`. A `.ts`/`.tsx` file under
  `src/routes/` that doesn't export `Route` is silently excluded from the route tree (the old
  `onRequestGet`/`onRequestPost`-style files this project originally shipped with were dead code
  for exactly this reason — never wired up, never executed).
- SQLite (the dev datasource) supports neither native enums nor `String[]`/`Json` columns.
  Roles/statuses are plain `String` columns validated against TS union types in
  `src/backend/types.ts`; array-ish fields (`firmness`, `sizes`, `images`, `features`, `positions`)
  are `String` columns holding `JSON.stringify`'d arrays, parsed via `parseJsonArray`/`toJsonArray`
  in `types.ts`. Switching to Postgres in production lets these become real `enum`/`String[]`
  columns without touching application code — see §11.

## 4. Folder Structure

```
prisma/
  schema.prisma       # SQLite dev datasource; see §11 for Postgres migration
  seed.ts              # npm run db:seed — seeds products, master admin, hero images
  migrations/
src/
  backend/             # server-only: db.ts, auth.ts, session.ts, auth-guard.ts, audit.ts,
                        # payment.ts, rateLimit.ts, middleware.ts, serializers.ts, types.ts
  fns/                 # createServerFn wrappers callable from route loaders (product.fn.ts,
                        # session.fn.ts)
  routes/
    api/                # REST endpoints (products, reviews, orders, discounts, offers,
                        # advertisements, hero-images, customers, audit-logs, contact,
                        # auth.login/register/logout/me, webhooks.stripe)
    admin.tsx           # Master Admin layout + beforeLoad session guard
    admin.*.tsx         # Admin pages: index (dashboard), products(+new/$id), reviews, orders,
                        # discounts, advertisements, customers, audit-logs, login
    index.tsx           # Homepage (dynamic hero, Sleep Better, Featured/Recent/Mid-Range rails)
    mattresses.index.tsx, mattresses.$slug.tsx
    checkout.tsx, account.tsx, wishlist.tsx, finder.tsx
    contact.tsx, faq.tsx, shipping.tsx, returns.tsx, warranty.tsx, mattress-trial.tsx,
    materials.tsx, sustainability.tsx, journal.tsx, story.tsx
  components/           # site-header, site-footer, cart-drawer, hero-carousel, product-card,
                        # filter-panel, review-form, admin/product-form, ui/* (shadcn)
  lib/store.tsx          # cart + wishlist context (localStorage-persisted)
  data/products.ts       # Type/constant exports only now (SIZES, TYPES, formatINR, etc.) — the
                        # hardcoded product ARRAY is no longer imported anywhere except as the
                        # source `prisma/seed.ts` was written from
  start.ts                # global middleware: error handling, CSRF, security headers
```

## 5. Authentication

- `POST /api/auth/register` — creates a `CUSTOMER` user, bcrypt (12 rounds), issues session cookie
- `POST /api/auth/login` — verifies via bcrypt with a dummy-hash timing-safety comparison
  (defeats email-enumeration by timing), issues session cookie
- `POST /api/auth/logout`, `GET /api/auth/me`
- Session = JWT (7-day expiry) in an httpOnly, `SameSite=Lax` cookie
  (`sleeportho_session`, see `src/backend/session.ts`); **Secure** flag is set when
  `NODE_ENV=production`.
- **The real security boundary is server-side.** Every admin API handler calls
  `requireAdmin()`/`requireMasterAdmin()`/`requireSession()` from `src/backend/auth-guard.ts`
  independently. `/admin`'s `beforeLoad` (via `src/fns/session.fn.ts`) is a **UX** gate only — it
  prevents the admin UI flashing before redirecting to `/admin/login`, it does not by itself
  protect any data.
- Roles: `CUSTOMER`, `STAFF`, `ADMIN`, `MASTER_ADMIN`. Only `MASTER_ADMIN` can change another
  user's role (`PUT /api/customers/:id`) — prevents privilege escalation by a plain admin.
- **Known limitation**: sessions are stateless JWTs, not DB-backed. Changing a user's role does
  not invalidate their existing session token — they keep the old role's claims until the cookie
  expires (≤7 days) or they log out. Acceptable for now; a production hardening pass should add a
  session table or short-lived tokens + refresh.

## 6. Product System

- `Product` model (`prisma/schema.prisma`): pricing in **paise** (INR smallest unit),
  `isFeatured`/`isNewArrival`/`isMidRange` booleans drive the three homepage rails,
  `displayOrder` controls manual ordering within the Featured rail.
- `GET /api/products` — public storefront shape (`toViewProduct` in `serializers.ts`, matches the
  `Product` type in `src/data/products.ts` so `ProductCard`/`FilterPanel` needed no changes).
  Pass `?admin=true` (requires admin session) for the raw admin-management shape
  (`toAdminProduct`/`toAdminProductDetail`) — inventory, paise pricing, inactive products included.
- `POST/PUT/DELETE /api/products(/:id)` — admin only, validated via `parseProductInput`, every
  mutation audit-logged (price/discount changes are logged as `PRODUCT_PRICE_CHANGED`
  specifically).
- Admin UI: `/admin/products` (list + delete), `/admin/products/new`, `/admin/products/$id`
  (edit), all backed by `src/components/admin/product-form.tsx`.

## 7. Reviews

- `POST /api/reviews` — public, rate-limited (5/day/IP via `SUBMISSION` limit), creates a
  `PENDING` review. `PUT/DELETE /api/reviews/:id` — admin only (approve/reject/delete); approving
  recalculates the product's `rating`/`reviewCount`.
- `ReviewForm` component (`src/components/review-form.tsx`) is wired into the mattress detail
  page next to that product's reviews — this is where "Add a Review" lives, since a review is
  always attached to one product.
- Admin moderation UI: `/admin/reviews`.

## 8. Orders & Payments (Stripe)

- `POST /api/orders` — requires a session; **`userId` always comes from the session, never the
  request body**; **item prices are re-fetched from the DB, never trusted from the client**;
  discount codes are re-validated server-side (active window, usage limits, min order value).
- `POST /api/orders/:id/payment` — creates a Stripe PaymentIntent, returns only the
  `client_secret` (never a secret key) to the frontend.
- `POST /api/orders/:id/confirm-payment` — **re-fetches the PaymentIntent status directly from
  Stripe's API**; never trusts a client-supplied "success" flag.
- `POST /api/webhooks/stripe` — the authoritative source of truth for payment status. Verifies
  `Stripe-Signature` against the raw body before trusting anything in the payload. Idempotent
  (`processPaymentSuccess` short-circuits if already `COMPLETED`). Excluded from the CSRF
  middleware in `start.ts` (legitimate cross-site POST from Stripe, authenticated by signature
  instead).
- Checkout UI: `src/routes/checkout.tsx`, using `@stripe/react-stripe-js`'s `PaymentElement`.
- **Payments are OFF by default** (`ENABLE_PAYMENT_GATEWAY=false`, no Stripe keys configured).
  With the gateway disabled, checkout still creates a real `PENDING` order, then shows a
  "payment isn't configured yet" message rather than faking a success — see §12 for what's
  needed to turn this on for real.

## 9. Admin Panel

Route: `/admin` (guarded, see §5). Sidebar: Dashboard, Products, Offers & Discounts, Orders,
Reviews, Advertisements, Customers, Audit Logs.

- **Dashboard** (`/admin`): live stats from `GET /api/admin-stats` — product/order/customer
  counts, revenue (sum of `COMPLETED` orders), recent orders/reviews/audit activity.
- **Orders** (`/admin/orders`): search (customer/email/order id), status filter, pagination,
  status update modal.
- **Discounts & Offers** (`/admin/discounts`): two tabs over the `Discount` and `Offer` models —
  create/toggle/delete. Discount math is always recomputed server-side at order creation.
- **Advertisements** (`/admin/advertisements`): banner CRUD with placement
  (hero/homepage/product_listing/promotional) and a date window.
- **Customers** (`/admin/customers`): search, deactivate/reactivate (`isActive` flag on `User`);
  role changes require `MASTER_ADMIN`.
- **Audit Logs** (`/admin/audit-logs`): search by admin email, filter by entity type and date
  range, sort newest/oldest, paginated. Append-only — no edit/delete API exists for this model on
  purpose.
- **Hero/marquee images**: managed via `GET/POST /api/hero-images` and
  `PUT/DELETE /api/hero-images/:id` (no dedicated admin page yet — see §14 remaining work).

## 10. Homepage Dynamic Sections

- **Hero**: `HeroCarousel` (`src/components/hero-carousel.tsx`) rotates through admin-managed
  `HeroImage` rows (`GET /api/hero-images?active=true`, respecting each image's optional
  start/end window). Default rotation: 60s, crossfade transition, pause-safe (rotation is a plain
  `setInterval`, no reliance on the tab staying focused). Falls back to a static banner if no
  images are configured.
- **Scroll button**: real `<button onClick>` inside `HeroCarousel` that calls
  `window.scrollBy({ top: innerHeight * 0.92, behavior: "smooth" })` — no page reload, works with
  keyboard/screen readers (it's a real button, not a decorative `<div>`).
- **Sleep Better. Live Better.**: renders immediately after the hero, before "Shop the house".
- **Product rails**: Featured / Recently Added / Mid-Range, each backed by
  `useProducts({ featured | take | midRange })` — see §6.

## 11. Database: SQLite (dev) → Postgres (production)

To move to Postgres:
1. In `prisma/schema.prisma`, change `datasource db { provider = "sqlite" }` to
   `provider = "postgresql"`.
2. Restore native types where the SQLite workaround comments note it: turn the `role`/`status`
   `String` fields back into real `enum`s (`UserRole`, `ReviewStatus`, `OrderStatus`,
   `PaymentStatus` — see the comment block near the top of `schema.prisma` for the exact values),
   and the JSON-string array fields (`firmness`, `sizes`, `images`, `features`, `positions`) back
   into `String[]`.
3. Update the corresponding `parseJsonArray`/`toJsonArray` call sites (`src/backend/types.ts` and
   every place that imports them) to pass arrays straight through instead of stringifying —
   search for `parseJsonArray(` and `toJsonArray(`.
4. Set `DATABASE_URL` to the Postgres connection string, run `npx prisma migrate deploy`.

## 12. Environment Variables

See `.env.example` for the full annotated list. Highlights:

| Variable | Required for | Notes |
|---|---|---|
| `DATABASE_URL` | Everything | `file:./prisma/dev.db` in dev |
| `JWT_SECRET` | Auth | Change in production |
| `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` | Payments | Server-only, never expose |
| `VITE_STRIPE_PUBLISHABLE_KEY` | Payments (checkout UI) | Safe to expose; **must** carry the `VITE_` prefix or Vite won't bundle it client-side |
| `ENABLE_PAYMENT_GATEWAY` | Payments | Must be `"true"` in addition to the keys above |
| `SENDGRID_API_KEY`, `ENABLE_EMAIL_NOTIFICATIONS` | Order/review emails | Not yet implemented (see §14) |
| `ADMIN_EMAIL`, `MASTER_ADMIN_PASSWORD` | `prisma/seed.ts` | Creates/updates the initial Master Admin account |

## 13. Local Development

```bash
npm install
npm run db:migrate   # first time only, or after a schema.prisma change
npm run db:seed       # creates the master admin + 12 seed products + hero images
npm run dev            # http://localhost:8080
```

Master admin (dev): `admin@dev.sleeportho.com` / `dev-password-123` (from `.env` — change before
using a real database).

## 14. Known Limitations / Remaining Work

- **Payment gateway** needs real Stripe keys to actually process a payment (see §12); the full
  order → PaymentIntent → webhook pipeline is implemented and tested end-to-end in
  `ENABLE_PAYMENT_GATEWAY=false` mode (order is created and left `PENDING`).
- **Email notifications** (order confirmation, password reset) are not implemented —
  `ENABLE_EMAIL_NOTIFICATIONS` exists as a flag but nothing sends yet. Needs a SendGrid (or
  similar) integration in `src/backend/`.
- **No password-reset flow** — login/register/logout exist; "forgot password" does not.
- **Session rotation on role change** is not implemented (§5).
- **Hero images / advertisements** have working APIs but hero images have no dedicated admin UI
  yet (managed via API only) — advertisements do have one (`/admin/advertisements`).
- **File uploads**: product/hero/ad images are plain URL strings (pointing at `/public/*` or any
  external URL) — there's no image upload endpoint. `AWS_S3_BUCKET`/`AWS_ACCESS_KEY_ID` env vars
  are present for this but unused; wiring an upload endpoint is the natural next step.
- **Rate limiting is in-memory** (`src/backend/rateLimit.ts`) — resets on server restart and
  doesn't share state across multiple server instances. Fine for a single-instance deployment;
  swap for Redis before scaling horizontally.
- Two `npm audit` vulnerabilities (1 high, 1 critical) exist in the dependency tree as of this
  writing — run `npm audit` for details before shipping to production.

## 15. Adding a New Feature — Checklist

1. Schema change? Edit `prisma/schema.prisma`, run `npm run db:migrate`, regenerate the client
   (`npm run db:generate` — `migrate dev` does this automatically).
2. New server-only logic → `src/backend/`. New logic an isomorphic `loader` needs → `src/fns/`.
3. New REST endpoint → `src/routes/api/your-thing.ts`, `export const Route = createFileRoute(...)`
   with a `server.handlers` object. Call `requireAdmin()`/`requireSession()` at the top of any
   handler touching private or mutable data — this is the actual security boundary, not the route
   guard.
4. New admin page → `src/routes/admin.your-thing.tsx`, add a nav entry in `ADMIN_NAV` in
   `src/routes/admin.tsx`.
5. Touching pricing, discounts, or anything money-related → recompute server-side, never trust a
   client-supplied amount (see `src/routes/api/orders.ts` for the pattern).
