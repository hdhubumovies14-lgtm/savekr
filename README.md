# AI Shopping Assistant Phase 1 MVP

A production-shaped MVP for an AI-powered affiliate shopping platform. It includes a premium Next.js storefront, product search, AI-style recommendations, product comparison, coupons, affiliate redirect tracking, analytics endpoints, admin APIs, Prisma models, PostgreSQL setup, SEO metadata, structured data, and PWA basics.

## Stack

- Frontend: Next.js, React, TypeScript, Tailwind CSS
- Backend: Node.js, Express, TypeScript
- Database: PostgreSQL
- ORM: Prisma
- Security: Helmet, CORS allowlist, rate limiting, Zod validation, admin token guard, CSRF guard for admin mutations

## Quick Start

```bash
npm install
cp .env.example .env
npm run dev
```

Open:

- Storefront: http://localhost:3000
- API health: http://localhost:4000/health

The UI ships with seeded catalog data so it is useful before connecting a database. The API is ready for PostgreSQL through Prisma.

## Database Setup

```bash
docker compose up -d
npm run prisma:generate
npm run prisma:migrate
npm run seed
```

## Environment Variables

Affiliate identifiers are intentionally environment-driven. Keep real values in `.env` or your hosting provider secrets.

Required for production:

- `DATABASE_URL`
- `ADMIN_API_TOKEN`
- `ADMIN_CSRF_SECRET`
- `WEB_ORIGIN`
- Store-specific affiliate IDs such as `AMAZON_AFFILIATE_TAG` and `FLIPKART_AFFILIATE_ID`
- Admitad credentials such as `ADMITAD_CLIENT_ID`, `ADMITAD_CLIENT_SECRET`, `ADMITAD_BASE_HEADER`, and optionally `ADMITAD_WEBSITE_ID`

## Live Admitad Data

The homepage includes a live Admitad India deals section backed by:

- `GET /api/live/admitad/status`
- `GET /api/live/deals?region=IN&limit=8`
- `GET /api/live/programs?productsOnly=true`

Admitad coupons can load with client credentials and the `coupons` scope. Store product feeds usually require your Admitad ad space ID in `ADMITAD_WEBSITE_ID`, active program approval for that ad space, and programs with product feeds enabled.

## Architecture

```text
apps/
  web/        Next.js customer experience and admin dashboard shell
  api/        Express API, Prisma schema, affiliate redirect tracking
```

The MVP keeps user accounts, cashback, wallets, referrals, notifications, and advanced personalization out of scope, but the API boundaries leave room for those modules later.

## API Overview

- `GET /health`
- `GET /api/products`
- `GET /api/products/:slug`
- `GET /api/search?q=...`
- `POST /api/assistant/query`
- `GET /api/coupons`
- `GET /api/affiliate/redirect`
- `POST /api/affiliate/click`
- `POST /api/analytics/search`
- `POST /api/analytics/product-view`
- `GET /api/admin/summary`
- `POST /api/admin/products`

Admin routes require:

```text
Authorization: Bearer <ADMIN_API_TOKEN>
x-csrf-token: <ADMIN_CSRF_SECRET>
```

## Production Notes

- Put the web and API on separate free-tier services if needed.
- Use managed PostgreSQL for `DATABASE_URL`.
- Configure image domains if product media moves to a CDN.
- Add a real AI provider in `apps/api/src/services/assistant.ts`; the deterministic fallback keeps cost and latency low for the MVP.
- Add authentication before exposing admin UI publicly.
