# Unimor

Unimor is a native mobile shopping application for furniture and home furnishings. Customers can discover products, review details and variations, save favorites, manage a cart, complete checkout, and manage orders and account information.

## Context Files

Read the following to get the full context of the project:

- @context/project-overview.md
- @context/ai-interaction.md
- @context/current-feature.md

## Commands

The project uses npm (`package-lock.json`), so use `npx`.

```bash
npx expo start              # dev server (also: npm run android / ios / web)
npx expo lint               # lint (no ESLint config or lint deps are installed yet; expo lint will offer to set it up)
npx tsc --noEmit            # typecheck (no script defined in package.json)
npx expo install <package>  # always use this to add dependencies, not npm install
npx expo-doctor             # diagnose dependency/config issues
```