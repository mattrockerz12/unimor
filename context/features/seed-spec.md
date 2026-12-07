# Seed Data Specification

## Overview

Create a seed script (`apps/api/prisma/seed.ts`) to populate the Neon `development` branch with sample furniture data for development and demos. It should cover every screen that reads data in Phase 1–3 (Home, Categories, Shop, Filter, Product, Reviews, Wishlist, My promocodes).

## Requirements

### Setup

- Register the seed in `prisma.config.ts` (`migrations.seed: "tsx prisma/seed.ts"`) and add an `npm run db:seed` script
- Use the same `PrismaNeon` client as `src/db.ts`
- **Idempotent:** use `upsert` on unique fields (`email`, `slug`, `sku`, `code`, `name`) so running it twice does not duplicate data
- Never run against production; seed the `development` branch only
- Prices in cents (`Int`); image and icon fields hold R2 keys (placeholder keys are fine until R2 is set up)

### User

- **Email:** demo@example.com
- **Name:** Demo User
- **Password:** 12345678, hashed with Better Auth's own `hashPassword` from `better-auth/crypto` (scrypt), so `signIn.email` works later
- **emailVerified:** true
- **location:** Chicago, USA
- Create a matching `Account` row: `providerId: "credential"`, `accountId` = the user's `id`, `password` = the hash
- Add `better-auth` as a dependency of `apps/api` for the hash function

### Categories

6 categories, matching the Figma, with `slug`, `iconKey` and `sortOrder`:

- Chairs, Tables, Bedding, Decor, Lighting, Accessories

### Brands

5 brands (the Filter screen lists brands):

- Ikea, Godrej Interio, Royaloak, Urban Ladder, Nilkamal

### Products

About 24 products, 4 per category, spread across the brands:

- Prices between $50 and $1,500 (5,000–150,000 cents), matching the Filter price range
- Each product has:
  - 1–3 color variants (`colorName`, `colorHex`, `stock`, unique `sku`)
  - 2–3 images (`sortOrder` 0..n)
- Tags:
  - About 4 products `SALE`, each with a `compareAtCents` above `priceCents`
  - About 4 `NEW`
  - About 4 `TOP`
- About 4 products with `isFeatured: true`, for the Home carousel
- Varied `soldCount` values, so "Best sellers" sorts meaningfully

### Reviews

- 2–5 reviews on about half the products, rating 3–5, with short comments
- Reviews need users: create 3–4 extra reviewer users (no credential account needed)
- Leave `orderItemId` null; these are not tied to orders
- After inserting reviews, update each product's `ratingAvg` and `ratingCount` to match

### Promocodes

3 promocodes:

- `WELCOME10`: PERCENT 10, issuer "Unimor", no expiry
- `SAVE20`: FIXED 2000 ($20.00), issuer "Abstergo Ltd.", expires in 30 days
- `SPRING2026`: PERCENT 15, already expired

The demo user gets `WELCOME10` and `SAVE20` as unused (Current tab) and `SPRING2026` with a `usedAt` set (Used tab).

### Demo user extras

- 3 wishlist items
- 2 addresses:
  - HOME, default
  - WORK
- An empty `Cart`

### Out of scope

- Orders, order items and order events (Phase 4–5; they need checkout pricing rules)
- Uploading real images to R2
