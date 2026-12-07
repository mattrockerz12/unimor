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
