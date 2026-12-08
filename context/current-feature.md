# Current Feature

<!-- Feature Name -->

## Status

<!-- Not Started|In Progress|Completed -->

Not Started

## Goals

<!-- Goals & requirements -->

## Notes

<!-- Any extra notes -->

## History

<!-- Keep this updated. Earliest to latest -->

- Project setup and boilerplate cleanup
- Initial commit (`chore: initial commit`), branch renamed from `master` to `main`, and pushed to GitHub at `mattrockerz12/unimor`
- Prisma + Neon PostgreSQL setup: new standalone `apps/api` package (npm, ESM) with Prisma 7.10.1 and `@prisma/adapter-neon`; initial schema with Better Auth models (User, Session, Account, Verification) plus all app models, indexes and cascade deletes; `prisma.config.ts` (migrations via `DIRECT_URL`, falling back to `DATABASE_URL`); `init` migration applied to the Neon `development` branch; root `tsconfig.json` excludes `apps/`
- Seed data: idempotent `apps/api/prisma/seed.ts` (`npm run db:seed`, registered in `prisma.config.ts`); demo user `demo@example.com` with a Better Auth scrypt-hashed credential account; 6 categories, 5 brands, 24 products with variants, placeholder R2 images, tags and featured flags; 36 reviews from 4 reviewer users with denormalised ratings; 3 promocodes (2 current, 1 used); wishlist, 2 addresses and empty cart for the demo user; `better-auth` added to `apps/api`; seeded on the Neon `development` branch
- Auth Phase 1: Better Auth 1.7.30 with `@better-auth/prisma-adapter`, email/password and GitHub OAuth (social sign-in added to v1 per spec); minimal Express 5 server in `apps/api` (`src/index.ts`, `src/auth.ts`, Better Auth at `/api/auth/{*any}` before `express.json()`, port 4000, `npm run dev`); Expo plugin with `unimor://` trusted origin; root Expo app gets `src/lib/auth-client.ts` (expoClient + SecureStore), placeholder `(auth)/sign-in` screen and a `Stack.Protected` route guard in `src/app/_layout.tsx`; `.env.example` files for API and app; GitHub OAuth app still needed for a real GitHub login. Routing fix: removed a React Navigation setup (`App.tsx`, `src/app/src/`, `@react-navigation/native-stack`) that clashed with Expo Router; Hind fonts and icons moved to `assets/`; placeholder `(auth)/onboarding` route (signed-out entry, leads to sign-in); root layout loads fonts behind the splash screen. Open follow-ups: dev-origin check fails open when `NODE_ENV` is unset, GitHub credentials are required to start the API, CORS origin is hard-coded, Hind fonts used where the overview specifies Mulish
