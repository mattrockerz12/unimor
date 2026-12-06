# Unimor Furniture App — Project Overview

As of Dec 6, 2026

## Overview

Unimor is a furniture shopping app for iOS and Android. The Figma template has 40 screens across 4 flows: onboarding and auth, browsing, account, and cart to checkout. This outline turns those screens into a buildable project on the stack below.

**What the user can do (from the Figma):** sign up and sign in, verify a phone number by OTP, reset a password, browse categories and products, filter and sort, read and write reviews, keep a wishlist, manage cards and addresses, apply promocodes, check out, and track orders through 5 stages.

| Layer | Choice | Role in Unimor |
| --- | --- | --- |
| Mobile | React Native + Expo (SDK 58), TypeScript | App shell, Expo Router file-based navigation, EAS builds |
| State | Redux Toolkit + RTK Query | Auth session mirror, cart, filters, server cache |
| Local storage | Async Storage (+ Expo SecureStore for the session) | Onboarding flag, cart draft, recent searches, persisted Redux slices |
| API | Express (Node 22), TypeScript | REST under /api/v1, Stripe webhooks, upload signing |
| Auth | Better Auth + @better-auth/expo | Email/password, email reset, phone OTP, sessions |
| Database | Neon serverless PostgreSQL | Primary data store, branch per preview environment |
| ORM | Prisma 7 + @prisma/adapter-neon | Schema, migrations, typed queries |
| Files | Cloudflare R2 (S3-compatible) | Product images, review photos, avatars via presigned URLs |
| Payments | Stripe (PaymentSheet + webhooks) | Card, Apple Pay, Google Pay, saved cards |

Out of scope for v1: an admin web dashboard (products can be seeded by script first), multi-vendor stores, and live courier GPS. The tracking screen shows status steps, not a map.

## Design system

The screens use one navy brand color, a light grey-blue surface and the Mulish typeface. Every frame is 375 × 812 (iPhone X base), so lay out at 375 wide and scale with `useWindowDimensions`. Put these values in `src/theme/tokens.ts` and use no raw hex in components.

**Colors (counted from the Figma fills)**

| Token | Hex | Used for |
| --- | --- | --- |
| primary | #192639 | Buttons, active tab, headings, card background |
| text | #111111 | Body text and titles |
| textMuted | #626262 | Secondary text, placeholders |
| textSubtle | #50555C | Captions, meta lines |
| background | #FFFFFF | Screen background |
| surface | #F6F8FB | Fields, product image tiles, list rows |
| surfaceAlt | #F1F5FA | Chips, secondary panels |
| border | #DADADA | Dividers, field outlines |
| rating | #FFBE00 | Stars |
| success | #00824B | Order successful, "Shipping" status |
| danger | #F4303C | Order failed, "Canceled" status, sale tag |
| fresh | #9AC173 | "new" tag |

**Typography:** Mulish (Regular 400, SemiBold 600, Bold 700) via `@expo-google-fonts/mulish`. Scale: 36 / 32 / 22 / 20 / 18 / 16 / 14 / 13 / 12. Body is 14 or 16 Regular; buttons and labels are 16 SemiBold; screen titles are 22 Bold. The file also holds unused Hind, Inter and DM Sans styles from the template kit; ignore them.

**Radius:** 6 for buttons, fields and cards (most common); 4–5 for chips; 10 for sheets; 100 for avatars and round icon buttons.

**Reusable components (the Figma's own symbols → React Native components)**

| Figma symbol | Size | Component | Used on |
| --- | --- | --- | --- |
| btn | 255 × 50 | `Button` (primary, outline, text) | Every form and empty state |
| Field | 335 × 60 | `TextField` (label, error, secure toggle) | Auth, profile, address, card |
| Top Nav / Top bar | 375 × 42 | `ScreenHeader` (back, title, right action) | All inner screens |
| Tab bar | 375 × 53 | Custom tab bar for Expo Router `Tabs` | Home, Shop, Wishlist, Cart, Profile |
| Product big | 200 × 305 | `ProductCardLarge` | Home featured carousel |
| Product small / 1/2 | 138–160 × 225 | `ProductCard` | Best sellers, Shop grid, Wishlist |
| Product item list | 335 × 100 | `ProductRow` | Wishlist list mode |
| Product item cart list | 335 × 100 | `CartRow` (qty stepper, remove) | Order (cart) |
| Category | 70 × 93 | `CategoryTile` | Home, Categories |
| Review | 375 × 143 | `ReviewItem` | Product, Reviews |
| Address | 335 × 50 | `AddressRow` (radio) | My address, Shipping details |
| Order item list | 375 × 66 | `OrderRow` (status badge) | Order history |
| Promocode item | 375 × 104 | `PromoCard` | My promocodes |

Also build: `RatingStars`, `QuantityStepper`, `ColorSwatches`, `PriceRangeSlider`, `OtpInput`, `StatusBadge`, `EmptyState` (used by 4 screens), `ResultScreen` (success/failure), `ConfirmModal` (sign out), `CardPreview`.

## Screen inventory and routes

The 40 Figma frames collapse to 30 routes; the rest are states of one route (empty, success, modal). Routes use Expo Router groups: `(auth)` for signed-out users, `(tabs)` for the 5-tab shell, and stack screens above the tabs for detail flows.

| # | Figma frame | Route | Notes |
| --- | --- | --- | --- |
| 01 | Welcome | `app/index.tsx` | Splash; reads the onboarding flag and session, then redirects |
| 02–04 | Onboarding 1–3 | `(auth)/onboarding.tsx` | 3-page pager; sets `onboardingSeen` in Async Storage |
| 05 | Sign in | `(auth)/sign-in.tsx` | Email + password, Remember me |
| 06–07 | Forgot password, sent | `(auth)/forgot-password.tsx` | Sent state is a `ResultScreen` |
| 08 | New password | `(auth)/reset-password.tsx` | Opened from the email deep link with `?token=` |
| 09–10 | Sign up, account created | `(auth)/sign-up.tsx` | Created state, then on to phone |
| 11 | Verify your phone number | `(auth)/verify-phone.tsx` | Country code + number |
| 12 | Confirmation code | `(auth)/verify-code.tsx` | 6-digit `OtpInput`, Resend with 60 s cooldown |
| 13–14 | Home V1 / V2 | `(tabs)/index.tsx` | Pick one layout (V1: banner + categories; V2: two promo banners) |
| 15 | Categories | `categories.tsx` | Grid of 6 categories |
| 16 | Burger contacts | `(tabs)/_layout` drawer | Side menu: categories, Contact us, Track your order |
| 17 | Shop | `(tabs)/shop.tsx` | Grid, Sorting by, Filters; takes `?category=` |
| 22 | Filter | `filter.tsx` (modal) | Color, price $50–$1500, tags, brands |
| 18 | Product | `product/[id].tsx` | Gallery, color, qty, Add to cart, description, 3 reviews |
| 19 | Reviews | `product/[id]/reviews.tsx` | Paginated list |
| 20 | Leave a review | `review/[orderItemId].tsx` | Stars + comment; from Order history |
| 21 | Wishlist | `(tabs)/wishlist.tsx` | |
| 34–35 | Cart empty, Order | `(tabs)/cart.tsx` | Promocode field, subtotal, delivery, discount, total |
| 36 | Checkout | `checkout/index.tsx` | Shipping, payment, comment, order summary |
| 37 | Checkout: shipping | `checkout/address.tsx` | Pick saved address or use current location |
| 38 | Checkout: payment | `checkout/payment.tsx` | Saved cards, Apple Pay, PayPal, Cash |
| 39–40 | Order successful / failed | `checkout/result.tsx` | `?status=success` or `?status=failed` |
| 23 | Profile | `(tabs)/profile.tsx` | |
| 31 | Sign out popup | same route, `ConfirmModal` | |
| 24 | Edit profile | `profile/edit.tsx` | Avatar upload to R2 |
| 25 | Payment method | `profile/payment-methods.tsx` | Stripe saved cards |
| 26 | Add a new card | `profile/add-card.tsx` | Stripe CardField or SetupIntent sheet; never store numbers |
| 27 | My address | `profile/addresses.tsx` | |
| 28 | Add a new address | `profile/address-form.tsx` | `expo-location` for Use current location |
| 29 | Order history | `orders/index.tsx` | Leave a review, Repeat order |
| 30 | Track your order | `orders/[id]/track.tsx` | 5 steps, from the Burger menu too |
| 32–33 | My promocodes, empty | `profile/promocodes.tsx` | Current / Used tabs |

## Architecture and folder structure

One pnpm monorepo holds the app, the API and a shared types package, so request and response types are written once. The app never talks to Neon, R2 or Stripe secrets directly; everything goes through Express.

```
unimor/
├─ apps/
│  ├─ mobile/                      # Expo app
│  │  ├─ app/                      # Expo Router routes (see table above)
│  │  │  ├─ (auth)/  (tabs)/  product/  checkout/  orders/  profile/
│  │  │  └─ _layout.tsx             # Providers: Redux, Stripe, fonts, auth gate
│  │  ├─ src/
│  │  │  ├─ components/ui/          # Button, TextField, ScreenHeader, ...
│  │  │  ├─ components/product/     # ProductCard, ReviewItem, ColorSwatches, ...
│  │  │  ├─ features/               # auth, cart, catalog, checkout, orders, profile
│  │  │  ├─ store/                  # store.ts, api.ts (RTK Query), slices
│  │  │  ├─ lib/auth-client.ts      # Better Auth client + expoClient
│  │  │  ├─ lib/storage.ts          # Async Storage helpers
│  │  │  └─ theme/tokens.ts         # colors, type, radius, spacing
│  │  └─ app.json                   # scheme: "unimor", plugins
│  └─ api/                         # Express server
│     ├─ src/
│     │  ├─ index.ts                # app, CORS, raw body for /webhooks/stripe
│     │  ├─ auth.ts                 # betterAuth({ plugins: [expo(), phoneNumber()] })
│     │  ├─ db.ts                   # PrismaClient with PrismaNeon adapter
│     │  ├─ middleware/             # requireSession, validate (zod), errors
│     │  ├─ modules/                # catalog, cart, orders, reviews, wishlist,
│     │  │                          # addresses, payments, promos, uploads
│     │  │   └─ <module>/{router,service,schema}.ts
│     │  └─ lib/{stripe,r2,pricing}.ts
│     ├─ prisma/schema.prisma, seed.ts
│     └─ prisma.config.ts
└─ packages/
   └─ shared/                      # zod schemas + TS types used by both apps
```

**Rules of the road**

- Prices are stored in cents (`Int`) and computed on the server only. The cart total the app shows is a preview; the API recomputes it at checkout.
- Every request body is validated with zod schemas from `packages/shared`.
- The Stripe webhook route mounts `express.raw()` before `express.json()` so the signature check works.
- Better Auth mounts at `/api/auth/*`; the app's API lives at `/api/v1/*`.
- Hosting: any Node host for Express (Render, Railway, Fly.io); Neon branches give each preview its own database.

## Data model (Prisma on Neon)

Fifteen app models sit beside the four tables Better Auth owns (`User`, `Session`, `Account`, `Verification`). Generate the auth tables with `npx @better-auth/cli generate`, then add the relations below to `User`. In Prisma 7 the datasource has no `url`; the CLI reads it from `prisma.config.ts` and the client gets it through `PrismaNeon`.

```prisma
generator client {
  provider = "prisma-client"
  output   = "../src/generated/prisma"
}
datasource db { provider = "postgresql" }

// --- Better Auth (generated) + app relations ---
model User {
  id                  String   @id
  name                String
  email               String   @unique
  emailVerified       Boolean  @default(false)
  image               String?          // R2 key of avatar
  phoneNumber         String?  @unique // phoneNumber plugin
  phoneNumberVerified Boolean  @default(false)
  location            String?          // "Chicago, USA" on Edit profile
  stripeCustomerId    String?  @unique
  createdAt           DateTime @default(now())
  updatedAt           DateTime @updatedAt
  sessions  Session[]
  accounts  Account[]
  addresses Address[]
  cart      Cart?
  orders    Order[]
  reviews   Review[]
  wishlist  WishlistItem[]
  promos    UserPromo[]
}

model Category {
  id       String    @id @default(cuid())
  name     String    @unique   // Chairs, Tables, Bedding, Decor, Lightning, Accessories
  slug     String    @unique
  iconKey  String              // R2 key
  sortOrder Int      @default(0)
  products Product[]
}

model Brand {
  id       String    @id @default(cuid())
  name     String    @unique   // Ikea, Godrej Interio, Royaloak, ...
  products Product[]
}

enum ProductTag { SALE NEW TOP }

model Product {
  id            String   @id @default(cuid())
  name          String
  slug          String   @unique
  description   String
  priceCents    Int
  compareAtCents Int?             // shows the old price when on sale
  categoryId    String
  brandId       String?
  tags          ProductTag[]
  isFeatured    Boolean  @default(false)
  ratingAvg     Float    @default(0)  // denormalised, updated on review
  ratingCount   Int      @default(0)
  soldCount     Int      @default(0)  // drives "Best sellers"
  createdAt     DateTime @default(now())
  category  Category @relation(fields: [categoryId], references: [id])
  brand     Brand?   @relation(fields: [brandId], references: [id])
  variants  ProductVariant[]
  images    ProductImage[]
  reviews   Review[]
  @@index([categoryId])
}

model ProductVariant {           // one per color
  id        String  @id @default(cuid())
  productId String
  colorName String                // "brown", "grey"
  colorHex  String
  stock     Int     @default(0)
  sku       String  @unique
  product   Product @relation(fields: [productId], references: [id], onDelete: Cascade)
}

model ProductImage {
  id        String  @id @default(cuid())
  productId String
  r2Key     String
  sortOrder Int     @default(0)
  product   Product @relation(fields: [productId], references: [id], onDelete: Cascade)
}

model WishlistItem {
  userId    String
  productId String
  createdAt DateTime @default(now())
  user    User    @relation(fields: [userId], references: [id], onDelete: Cascade)
  product Product @relation(fields: [productId], references: [id], onDelete: Cascade)
  @@id([userId, productId])
}

model Cart {
  id        String     @id @default(cuid())
  userId    String     @unique
  promoCode String?
  items     CartItem[]
  user      User       @relation(fields: [userId], references: [id], onDelete: Cascade)
}

model CartItem {
  id        String @id @default(cuid())
  cartId    String
  variantId String
  quantity  Int
  cart      Cart           @relation(fields: [cartId], references: [id], onDelete: Cascade)
  variant   ProductVariant @relation(fields: [variantId], references: [id])
  @@unique([cartId, variantId])
}

enum AddressLabel { HOME WORK OTHER }

model Address {
  id        String       @id @default(cuid())
  userId    String
  label     AddressLabel
  title     String?              // custom name, e.g. "Mom"
  line1     String
  city      String
  region    String?
  postalCode String?
  country   String
  lat       Float?
  lng       Float?
  isDefault Boolean      @default(false)
  user      User         @relation(fields: [userId], references: [id], onDelete: Cascade)
}

enum PromoType { PERCENT FIXED }

model Promocode {
  id          String    @id @default(cuid())
  code        String    @unique   // "Promocode2023"
  type        PromoType
  value       Int                 // 10 = 10% or 1000 = $10.00
  issuer      String?             // "Abstergo Ltd." on the promo card
  expiresAt   DateTime?
  maxUses     Int?
  users       UserPromo[]
}

model UserPromo {                 // drives Current / Used tabs
  userId  String
  promoId String
  usedAt  DateTime?
  user    User      @relation(fields: [userId], references: [id], onDelete: Cascade)
  promo   Promocode @relation(fields: [promoId], references: [id])
  @@id([userId, promoId])
}

enum OrderStatus { PENDING_PAYMENT CREATED CONFIRMED SHIPPING DELIVERING RECEIVED CANCELED FAILED }
enum PaymentMethod { CARD APPLE_PAY GOOGLE_PAY PAYPAL CASH }

model Order {
  id             String        @id @default(cuid())
  number         Int           @unique @default(autoincrement()) // #100345
  userId         String
  status         OrderStatus   @default(PENDING_PAYMENT)
  paymentMethod  PaymentMethod
  stripePaymentIntentId String? @unique
  subtotalCents  Int
  deliveryCents  Int
  discountCents  Int
  totalCents     Int
  promoCode      String?
  comment        String?
  shippingAddress Json          // snapshot, not a relation
  estimatedAt    DateTime?
  createdAt      DateTime      @default(now())
  user    User          @relation(fields: [userId], references: [id])
  items   OrderItem[]
  events  OrderEvent[]
  @@index([userId, createdAt])
}

model OrderItem {                 // price + name snapshot at purchase
  id          String @id @default(cuid())
  orderId     String
  variantId   String
  productName String
  colorName   String
  unitCents   Int
  quantity    Int
  imageKey    String
  order   Order   @relation(fields: [orderId], references: [id], onDelete: Cascade)
  review  Review?
}

model OrderEvent {                // the 5 tracking steps
  id        String      @id @default(cuid())
  orderId   String
  status    OrderStatus
  note      String?
  createdAt DateTime    @default(now())
  order     Order       @relation(fields: [orderId], references: [id], onDelete: Cascade)
}

model Review {
  id          String   @id @default(cuid())
  userId      String
  productId   String
  orderItemId String?  @unique   // one review per purchased item
  rating      Int                  // 1-5
  comment     String
  createdAt   DateTime @default(now())
  user      User       @relation(fields: [userId], references: [id])
  product   Product    @relation(fields: [productId], references: [id], onDelete: Cascade)
  orderItem OrderItem? @relation(fields: [orderItemId], references: [id])
  @@index([productId, createdAt])
}
```

Add the back-relations Prisma asks for (`ProductVariant.cartItems`, `Product.wishlistedBy`) when you run `prisma format`. Saved cards are **not** a table: they live in Stripe under `stripeCustomerId` and are listed through the API.

## Express API

All app routes live under `/api/v1` and return JSON. "Session" in the Auth column means the route runs `requireSession`, which calls `auth.api.getSession({ headers })` and puts the user on `req.user`. Lists take `?cursor=&limit=` for infinite scroll.

| Method | Path | Auth | Screen | Does |
| --- | --- | --- | --- | --- |
| * | `/api/auth/*` | — | Auth flow | Better Auth handler: sign-up, sign-in, sign-out, reset, phone OTP |
| GET | `/home` | — | Home | Banners, categories, featured, best sellers in one call |
| GET | `/categories` | — | Categories, drawer | All categories |
| GET | `/products` | — | Shop | `category, q, colors, minPrice, maxPrice, tags, brands, sort` |
| GET | `/products/filters` | — | Filter | Available colors, brands, price bounds |
| GET | `/products/:id` | — | Product | Product, variants, images, first 3 reviews |
| GET | `/products/:id/reviews` | — | Reviews | Paginated reviews |
| POST | `/reviews` | Session | Leave a review | `{ orderItemId, rating, comment }`; only for a received order |
| GET / PUT / DELETE | `/wishlist`, `/wishlist/:productId` | Session | Wishlist, heart icons | List, add, remove |
| GET | `/cart` | Session | Order (cart) | Items + server-priced totals |
| POST / PATCH / DELETE | `/cart/items[/:id]` | Session | Product, cart | Add, change qty, remove |
| POST / DELETE | `/cart/promo` | Session | Cart | Apply or remove a promocode |
| POST | `/checkout/payment-sheet` | Session | Checkout | Creates the PENDING_PAYMENT order + PaymentIntent; returns sheet params |
| POST | `/checkout/cash` | Session | Checkout (Cash) | Creates the order with status CREATED |
| GET | `/orders` | Session | Order history | |
| GET | `/orders/:id` | Session | Track your order | Order + events |
| POST | `/orders/:id/repeat` | Session | Order history | Copies items back into the cart |
| GET / POST / PATCH / DELETE | `/addresses[/:id]` | Session | My address, checkout | CRUD, set default |
| GET | `/payment-methods` | Session | Payment method | Lists the customer's Stripe cards |
| POST | `/payment-methods/setup-intent` | Session | Add a new card | SetupIntent + ephemeral key |
| DELETE | `/payment-methods/:id` | Session | Payment method | Detach a card |
| GET | `/promocodes?state=current` or `used` | Session | My promocodes | |
| PATCH | `/me` | Session | Edit profile | Name, location, avatar key |
| POST | `/uploads/presign` | Session | Edit profile | `{ kind: "avatar", contentType }` → presigned PUT URL + key |
| POST | `/webhooks/stripe` | signature | — | `payment_intent.succeeded` → CONFIRMED; `payment_failed` → FAILED |

Errors share one shape: `{ error: { code, message, fields? } }`, so `TextField` can show field errors from the server.

## Client state

RTK Query owns everything that comes from the server. Plain slices hold only what the server does not know yet or the device should remember. This keeps one source of truth per piece of data.

**RTK Query API (`src/store/api.ts`)** — one `createApi` with `baseUrl: EXPO_PUBLIC_API_URL + "/api/v1"`. Its `prepareHeaders` attaches the Better Auth cookie from `authClient.getCookie()`. Tag types: `Product`, `Cart`, `Wishlist`, `Order`, `Address`, `PaymentMethod`, `Promo`, `Me`. Mutations invalidate tags, so adding to cart refreshes the cart badge without extra code.

| Slice | Holds | Persisted to Async Storage |
| --- | --- | --- |
| `app` | `onboardingSeen`, `rememberMe`, home layout choice | Yes |
| `auth` | Mirror of the Better Auth session (`user`, `status`) for selectors | No (session lives in SecureStore) |
| `cart` | Guest cart lines before sign-in; merged into the server cart after sign-in | Yes |
| `filters` | Shop sort, colors, price range, tags, brands | Yes |
| `checkout` | Chosen address id, payment method, comment during checkout | No |
| `search` | Recent search terms (last 10) | Yes |

**Persistence:** use `redux-persist` with `@react-native-async-storage/async-storage` as storage and a `whitelist` of `app`, `cart`, `filters`, `search`. Never persist the RTK Query cache or the `auth` slice.

**Secrets rule:** Async Storage is unencrypted. The session token goes in Expo SecureStore (the `expoClient` plugin does this for you). Card data never touches the device store; Stripe's SDK handles it.

**Typed hooks:** export `useAppDispatch` and `useAppSelector` from `src/store/hooks.ts` and use them everywhere.

## Integrations

All three services are called from Express only; the app gets short-lived tokens or URLs. Stripe and Apple Pay need a development build (`eas build --profile development`), not Expo Go.

### Better Auth

- **Server (`apps/api/src/auth.ts`):** `betterAuth({ database: prismaAdapter(prisma, { provider: "postgresql" }), emailAndPassword: { enabled: true, sendResetPassword }, plugins: [expo(), phoneNumber({ sendOTP })], trustedOrigins: ["unimor://"] })`. Mount with `app.all("/api/auth/*", toNodeHandler(auth))` before `express.json()`.
- **Client (`apps/mobile/src/lib/auth-client.ts`):** `createAuthClient({ baseURL, plugins: [expoClient({ scheme: "unimor", storagePrefix: "unimor", storage: SecureStore }), phoneNumberClient()] })`.
- **Screen mapping:** Sign up → `signUp.email`; Sign in → `signIn.email` with `rememberMe`; Forgot password → `requestPasswordReset` with `redirectTo: "unimor://reset-password"`; New password → `resetPassword({ newPassword, token })`; Verify phone → `phoneNumber.sendOtp`; Confirmation code → `phoneNumber.verify`.
- **Providers to add:** an email sender for reset links (Resend or Postmark) and an SMS sender for OTP (Twilio or Semaphore for PH numbers).
- **Route guard:** in `app/_layout.tsx`, read `authClient.useSession()` and use `Stack.Protected` (or a redirect) to keep signed-out users in `(auth)`.

### Stripe

- Packages: `stripe` on the server; `@stripe/stripe-react-native` in the app with its Expo config plugin (`merchantIdentifier` for Apple Pay, `enableGooglePay`).
- On first checkout, create a Stripe Customer and save `stripeCustomerId` on the user.
- **Checkout flow:**
    1. App calls `POST /checkout/payment-sheet` with address id, comment and method.
    2. API reprices the cart, applies the promo, creates the `Order` as PENDING_PAYMENT, and creates a PaymentIntent with `metadata.orderId`.
    3. API returns `paymentIntent` client secret, `ephemeralKey` and `customer`.
    4. App runs `initPaymentSheet` then `presentPaymentSheet` (cards, saved cards, Apple Pay, Google Pay).
    5. Webhook `payment_intent.succeeded` marks the order CONFIRMED, adds an `OrderEvent`, decrements stock, clears the cart and marks the promo used.
    6. App routes to `checkout/result?status=success` (or `failed` on sheet error), then refetches the order.
- **Saved cards (Payment method, Add a new card):** a SetupIntent with the same customer; list with `paymentMethods.list({ customer, type: "card" })`. The card graphic in the Figma shows brand and last 4 only.
- **Cash:** skips Stripe and creates the order as CREATED.

### Cloudflare R2

- Server uses `@aws-sdk/client-s3` and `@aws-sdk/s3-request-presigner` with `region: "auto"` and `endpoint: https://<ACCOUNT_ID>.r2.cloudflarestorage.com`.
- **Uploads (avatar, later review photos):** `POST /uploads/presign` returns a 5-minute presigned PUT URL and an object key such as `avatars/<userId>/<uuid>.jpg`. The app picks with `expo-image-picker`, resizes with `expo-image-manipulator`, PUTs the file, then `PATCH /me { image: key }`.
- **Reads:** serve product images from a public bucket on a custom domain (`cdn.unimor.app`) and render them with `expo-image` for caching. The API returns full URLs, so the app never builds keys.

### Environment variables

| App (`EXPO_PUBLIC_*`, public) | API (secret) |
| --- | --- |
| `EXPO_PUBLIC_API_URL` | `DATABASE_URL` (Neon pooled), `DIRECT_URL` (migrations) |
| `EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY` | `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL` |
| `EXPO_PUBLIC_CDN_URL` | `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` |
| | `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET` |
| | `RESEND_API_KEY`, `SMS_API_KEY` |

## Build phases

Build in six phases, in this order, because each one needs the last: checkout needs a cart, the cart needs products, and products need auth for wishlists and reviews. End every phase with a dev build you can run on a phone.

1. **Foundation** — Monorepo, Expo app, Express; Neon + Prisma schema, seed; theme tokens, UI components; CI: typecheck and lint.
2. **Auth** — Better Auth email + password; reset via deep link; phone OTP verify; onboarding, route guard.
3. **Catalog** — Home, Categories, Shop; filters, sort, product page; reviews list, wishlist; R2 images through the CDN.
4. **Cart and checkout** — Cart, promocodes, totals; addresses + current location; Stripe PaymentSheet, Cash; webhook, result screens.
5. **Account and orders** — Edit profile, avatar to R2; saved cards (SetupIntent); order history, tracking; leave a review, repeat order.
6. **Polish and release** — Empty, loading, error states; final copy, accessibility; EAS builds, store assets; TestFlight, Play internal test.

Phase 4 is the riskiest: test it with Stripe test keys and the Stripe CLI (`stripe listen --forward-to localhost:4000/api/v1/webhooks/stripe`) before moving on.

## Gaps in the design and decisions to make

The Figma covers the happy path well but leaves these open. Decide each before the phase that needs it.

| Gap | Why it matters | Suggested default |
| --- | --- | --- |
| Home V1 or V2 | Two layouts for one tab | Ship V1; keep V2 banners as a server-driven variant |
| PayPal and Payoneer on Payment method | Stripe offers PayPal only in some regions; Payoneer is not a checkout method | Hide both in v1; show cards, Apple Pay, Google Pay, Cash |
| Phone verification placement | Figma puts it after sign-up; SMS costs money per send | Make it required before first checkout, not at sign-up |
| No search screen | Shop has sort and filters but no search field | Add a search bar to Shop using `q` |
| No admin or product upload screens | Someone must add products and update order status | Seed script first; a small admin web app later |
| Delivery fee rules | Order shows "Free" with no rule | Free over a threshold, flat fee under it, set in config |
| Social sign-in | Brand colors for Facebook, Twitter, Google appear in the file but no screen uses them | Leave out of v1 |
| Order status changes after CONFIRMED | Nothing in the app moves an order to Shipping or Delivering | Admin endpoint or manual DB update; push notification later |
| Placeholder copy | Onboarding and empty states use lorem ipsum; "Lightning" should read "Lighting" | Write final copy before Phase 6 |
| Currency and locale | All prices are USD with US addresses | Confirm market (US vs PH) before Stripe setup |
