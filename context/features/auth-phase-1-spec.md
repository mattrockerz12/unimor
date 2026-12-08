# Auth Setup - Better Auth + GitHub Provider

## Overview

Set up Better Auth with Prisma adapter and GitHub OAuth.

## Requirements

- Install Better Auth (`better-auth`) and `@better-auth/prisma-adapter`
- Add GitHub OAuth provider
- Redirect unauthenticated users to sign-in

## Files to Create

1. `src/auth.ts` - Full config with Prisma adapter and JWT strategy
2. `api/auth/[...all]/route.ts` - Export handlers from auth.ts