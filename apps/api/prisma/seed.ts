import { randomUUID } from "node:crypto";
import { hashPassword } from "better-auth/crypto";
import { prisma } from "../src/db.js";
import { ProductTag } from "../src/generated/prisma/enums.js";

// Seeds the Neon *development* branch with demo data. Safe to re-run: every
// write is an upsert on a unique field, or a delete-then-create scoped to seed data.

if (process.env.NODE_ENV === "production") {
  throw new Error("Refusing to seed with NODE_ENV=production");
}

// ---------------------------------------------------------------------------
// Data
// ---------------------------------------------------------------------------

const DEMO_USER = {
  email: "demo@example.com",
  name: "Demo User",
  password: "12345678",
  location: "Chicago, USA",
};

const REVIEWERS = [
  { email: "anna.lee@example.com", name: "Anna Lee" },
  { email: "marcus.reid@example.com", name: "Marcus Reid" },
  { email: "priya.shah@example.com", name: "Priya Shah" },
  { email: "tom.becker@example.com", name: "Tom Becker" },
];

const CATEGORIES = ["Chairs", "Tables", "Bedding", "Decor", "Lighting", "Accessories"];

const BRANDS = ["Ikea", "Godrej Interio", "Royaloak", "Urban Ladder", "Nilkamal"];

const COLORS: Record<string, string> = {
  black: "#1E1E1E",
  white: "#F5F5F5",
  grey: "#8A8F98",
  brown: "#7B5236",
  beige: "#D9C7A7",
  navy: "#192639",
  oak: "#C49A6C",
  walnut: "#5C4033",
  sage: "#9CAF88",
  terracotta: "#C66B4E",
  gold: "#C9A14A",
  brass: "#B5A642",
  natural: "#CDB48B",
  mustard: "#D4A017",
  green: "#2F5D50",
  multicolor: "#6B7FD7",
};

type SeedProduct = {
  category: string;
  name: string;
  brand: string;
  price: number; // dollars
  compareAt?: number; // dollars, SALE only
  tags?: ProductTag[];
  featured?: boolean;
  sold: number;
  colors: string[];
  description: string;
};

const { SALE, NEW, TOP } = ProductTag;

const PRODUCTS: SeedProduct[] = [
  // Chairs
  { category: "Chairs", name: "Ekero Armchair", brand: "Ikea", price: 249, tags: [TOP], featured: true, sold: 820, colors: ["brown", "grey"], description: "A deep-seated armchair with a solid wood frame and plush cushions, made for long afternoons with a book." },
  { category: "Chairs", name: "Lounge Accent Chair", brand: "Urban Ladder", price: 389, compareAt: 459, tags: [SALE], sold: 310, colors: ["beige", "navy"], description: "Curved back, tapered legs and soft bouclé upholstery that adds a calm accent to any living room." },
  { category: "Chairs", name: "Nordic Dining Chair", brand: "Royaloak", price: 89, tags: [NEW], sold: 140, colors: ["white", "black", "oak"], description: "A light, stackable dining chair with a moulded seat and solid beech legs." },
  { category: "Chairs", name: "Ergo Office Chair", brand: "Godrej Interio", price: 329, sold: 560, colors: ["black", "grey"], description: "Adjustable lumbar support, breathable mesh back and 4D armrests for full workdays." },
  // Tables
  { category: "Tables", name: "Oslo Coffee Table", brand: "Ikea", price: 179, tags: [TOP], featured: true, sold: 640, colors: ["oak", "walnut"], description: "A low coffee table with rounded corners and an open shelf for magazines and baskets." },
  { category: "Tables", name: "Marble Dining Table", brand: "Royaloak", price: 1299, sold: 75, colors: ["white"], description: "Seats six around a polished marble top on a matte black steel base." },
  { category: "Tables", name: "Nesting Side Tables", brand: "Urban Ladder", price: 149, tags: [NEW], sold: 120, colors: ["black", "oak"], description: "A set of two side tables that tuck together to save space." },
  { category: "Tables", name: "Folding Study Desk", brand: "Nilkamal", price: 99, compareAt: 129, tags: [SALE], sold: 430, colors: ["white", "oak"], description: "A compact desk that folds flat against the wall when you are done for the day." },
  // Bedding
  { category: "Bedding", name: "Linen Duvet Cover", brand: "Ikea", price: 79, sold: 910, colors: ["white", "grey", "sage"], description: "Stonewashed linen that gets softer with every wash. Queen size, two pillowcases included." },
  { category: "Bedding", name: "Memory Foam Pillow", brand: "Godrej Interio", price: 55, tags: [TOP], sold: 1200, colors: ["white"], description: "Contoured memory foam that supports your neck in any sleeping position." },
  { category: "Bedding", name: "Upholstered Queen Bed", brand: "Royaloak", price: 1490, compareAt: 1690, tags: [SALE], featured: true, sold: 95, colors: ["grey", "navy"], description: "A tall channel-tufted headboard and a sturdy slatted base, no box spring needed." },
  { category: "Bedding", name: "Quilted Throw Blanket", brand: "Urban Ladder", price: 69, tags: [NEW], sold: 260, colors: ["beige", "terracotta"], description: "A lightweight cotton quilt for the end of the bed or the sofa." },
  // Decor
  { category: "Decor", name: "Ceramic Vase Set", brand: "Urban Ladder", price: 59, tags: [NEW], sold: 380, colors: ["white", "terracotta"], description: "Three hand-glazed vases in graduated heights." },
  { category: "Decor", name: "Round Wall Mirror", brand: "Ikea", price: 129, tags: [TOP], sold: 720, colors: ["gold", "black"], description: "A 70 cm round mirror with a slim metal frame that makes small rooms feel bigger." },
  { category: "Decor", name: "Woven Jute Rug", brand: "Nilkamal", price: 219, sold: 210, colors: ["natural"], description: "A hand-woven jute rug, 160 × 230 cm, with a natural texture underfoot." },
  { category: "Decor", name: "Abstract Canvas Print", brand: "Royaloak", price: 99, compareAt: 139, tags: [SALE], sold: 150, colors: ["multicolor"], description: "A gallery-wrapped canvas print, 60 × 90 cm, ready to hang." },
  // Lighting
  { category: "Lighting", name: "Arc Floor Lamp", brand: "Ikea", price: 199, tags: [TOP], featured: true, sold: 680, colors: ["black", "brass"], description: "A sweeping arc that puts light over the sofa without a ceiling fixture." },
  { category: "Lighting", name: "Pleated Table Lamp", brand: "Urban Ladder", price: 75, tags: [NEW], sold: 330, colors: ["white", "sage"], description: "A pleated fabric shade on a ceramic base gives a warm, diffused glow." },
  { category: "Lighting", name: "Rattan Pendant Light", brand: "Royaloak", price: 159, sold: 190, colors: ["natural"], description: "A hand-woven rattan shade that casts patterned light across the room." },
  { category: "Lighting", name: "LED Desk Lamp", brand: "Godrej Interio", price: 59, compareAt: 79, tags: [SALE], sold: 540, colors: ["white", "black"], description: "Dimmable LED with three colour temperatures and a USB charging port." },
  // Accessories
  { category: "Accessories", name: "Bamboo Storage Basket", brand: "Nilkamal", price: 50, sold: 470, colors: ["natural"], description: "A sturdy lidded basket for blankets, toys or laundry." },
  { category: "Accessories", name: "Floating Wall Shelf", brand: "Ikea", price: 65, sold: 590, colors: ["oak", "white"], description: "An 80 cm shelf with hidden brackets for a clean, floating look." },
  { category: "Accessories", name: "Velvet Cushion Cover", brand: "Urban Ladder", price: 52, tags: [TOP], sold: 1000, colors: ["navy", "mustard", "green"], description: "Soft velvet with a hidden zip, 45 × 45 cm." },
  { category: "Accessories", name: "Wooden Coat Stand", brand: "Godrej Interio", price: 119, sold: 85, colors: ["walnut", "black"], description: "A free-standing coat stand with six hooks and a weighted base." },
];

const REVIEW_COMMENTS = [
  "Looks even better in person. Assembly took about twenty minutes.",
  "Solid build and the colour matches the photos exactly.",
  "Good value for the price, though delivery took a little longer than expected.",
  "Really comfortable and sturdy. Would buy again.",
  "Nice quality overall. The finish has a couple of small marks.",
  "Exactly what our living room needed. Very happy with it.",
];

const WISHLIST_SLUGS = ["ekero-armchair", "oslo-coffee-table", "arc-floor-lamp"];

const DAY = 24 * 60 * 60 * 1000;

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const slugify = (s: string) =>
  s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

const cents = (dollars: number) => Math.round(dollars * 100);

async function upsertUser({ email, name, location }: { email: string; name: string; location?: string }) {
  return prisma.user.upsert({
    where: { email },
    update: { name, emailVerified: true, location },
    create: { id: randomUUID(), email, name, location, emailVerified: true },
  });
}

// ---------------------------------------------------------------------------
// Seed steps
// ---------------------------------------------------------------------------

async function seedDemoUser() {
  const user = await upsertUser(DEMO_USER);
  const password = await hashPassword(DEMO_USER.password);

  // Better Auth signs in against Account(providerId "credential", accountId = user.id).
  const existing = await prisma.account.findFirst({
    where: { userId: user.id, providerId: "credential" },
  });
  if (existing) {
    await prisma.account.update({ where: { id: existing.id }, data: { password } });
  } else {
    await prisma.account.create({
      data: { id: randomUUID(), providerId: "credential", accountId: user.id, userId: user.id, password },
    });
  }
  return user;
}

async function seedCatalog() {
  const categoryIds = new Map<string, string>();
  for (const [i, name] of CATEGORIES.entries()) {
    const slug = slugify(name);
    const c = await prisma.category.upsert({
      where: { slug },
      update: { name, iconKey: `categories/${slug}.png`, sortOrder: i },
      create: { name, slug, iconKey: `categories/${slug}.png`, sortOrder: i },
    });
    categoryIds.set(name, c.id);
  }

  const brandIds = new Map<string, string>();
  for (const name of BRANDS) {
    const b = await prisma.brand.upsert({ where: { name }, update: {}, create: { name } });
    brandIds.set(name, b.id);
  }

  const productIds = new Map<string, string>();
  for (const p of PRODUCTS) {
    const slug = slugify(p.name);
    const data = {
      name: p.name,
      description: p.description,
      priceCents: cents(p.price),
      compareAtCents: p.compareAt ? cents(p.compareAt) : null,
      categoryId: categoryIds.get(p.category)!,
      brandId: brandIds.get(p.brand)!,
      tags: p.tags ?? [],
      isFeatured: p.featured ?? false,
      soldCount: p.sold,
    };
    const product = await prisma.product.upsert({
      where: { slug },
      update: data,
      create: { slug, ...data },
    });
    productIds.set(slug, product.id);

    for (const [i, color] of p.colors.entries()) {
      const sku = `${slug}-${color}`.toUpperCase();
      const variant = { colorName: color, colorHex: COLORS[color]!, stock: 10 + ((i * 7 + p.sold) % 40) };
      await prisma.productVariant.upsert({
        where: { sku },
        update: variant,
        create: { sku, productId: product.id, ...variant },
      });
    }

    const imageCount = p.featured ? 3 : 2;
    await prisma.productImage.deleteMany({ where: { productId: product.id } });
    await prisma.productImage.createMany({
      data: Array.from({ length: imageCount }, (_, i) => ({
        productId: product.id,
        r2Key: `products/${slug}/${i + 1}.jpg`,
        sortOrder: i,
      })),
    });
  }
  return productIds;
}

async function seedReviews(productIds: Map<string, string>) {
  const reviewers = [];
  for (const r of REVIEWERS) reviewers.push(await upsertUser(r));
  const reviewerIds = reviewers.map((r) => r.id);

  // Seed reviews are not tied to orders; replace them wholesale on each run.
  await prisma.review.deleteMany({ where: { userId: { in: reviewerIds }, orderItemId: null } });

  const slugs = [...productIds.keys()];
  for (const [i, slug] of slugs.entries()) {
    if (i % 2 === 1) continue; // about half the products get reviews
    const productId = productIds.get(slug)!;
    const count = 2 + (i % 3); // 2–4 reviews, one per reviewer
    await prisma.review.createMany({
      data: Array.from({ length: count }, (_, j) => ({
        userId: reviewerIds[j]!,
        productId,
        rating: 3 + ((i + j * 2) % 3),
        comment: REVIEW_COMMENTS[(i + j) % REVIEW_COMMENTS.length]!,
        createdAt: new Date(Date.now() - (j + 1) * 9 * DAY),
      })),
    });
  }

  // Keep the denormalised rating fields in step with the reviews.
  for (const productId of productIds.values()) {
    const agg = await prisma.review.aggregate({
      where: { productId },
      _avg: { rating: true },
      _count: true,
    });
    await prisma.product.update({
      where: { id: productId },
      data: {
        ratingAvg: Math.round((agg._avg.rating ?? 0) * 10) / 10,
        ratingCount: agg._count,
      },
    });
  }
}

async function seedPromocodes(userId: string) {
  const promos = [
    { code: "WELCOME10", type: "PERCENT", value: 10, issuer: "Unimor", expiresAt: null, usedAt: null },
    { code: "SAVE20", type: "FIXED", value: 2000, issuer: "Abstergo Ltd.", expiresAt: new Date(Date.now() + 30 * DAY), usedAt: null },
    { code: "SPRING2026", type: "PERCENT", value: 15, issuer: "Unimor", expiresAt: new Date("2026-06-01T00:00:00Z"), usedAt: new Date("2026-05-15T12:00:00Z") },
  ] as const;

  for (const { usedAt, ...p } of promos) {
    const promo = await prisma.promocode.upsert({
      where: { code: p.code },
      update: p,
      create: p,
    });
    await prisma.userPromo.upsert({
      where: { userId_promoId: { userId, promoId: promo.id } },
      update: { usedAt },
      create: { userId, promoId: promo.id, usedAt },
    });
  }
}

async function seedDemoExtras(userId: string, productIds: Map<string, string>) {
  for (const slug of WISHLIST_SLUGS) {
    const productId = productIds.get(slug)!;
    await prisma.wishlistItem.upsert({
      where: { userId_productId: { userId, productId } },
      update: {},
      create: { userId, productId },
    });
  }

  await prisma.address.deleteMany({ where: { userId } });
  await prisma.address.createMany({
    data: [
      { userId, label: "HOME", line1: "233 S Wacker Dr", city: "Chicago", region: "IL", postalCode: "60606", country: "USA", lat: 41.8789, lng: -87.6359, isDefault: true },
      { userId, label: "WORK", line1: "875 N Michigan Ave", city: "Chicago", region: "IL", postalCode: "60611", country: "USA", lat: 41.8989, lng: -87.6229, isDefault: false },
    ],
  });

  const cart = await prisma.cart.upsert({ where: { userId }, update: { promoCode: null }, create: { userId } });
  await prisma.cartItem.deleteMany({ where: { cartId: cart.id } });
}

// ---------------------------------------------------------------------------

async function main() {
  const demo = await seedDemoUser();
  const productIds = await seedCatalog();
  await seedReviews(productIds);
  await seedPromocodes(demo.id);
  await seedDemoExtras(demo.id, productIds);

  const [users, products, variants, reviews] = await Promise.all([
    prisma.user.count(),
    prisma.product.count(),
    prisma.productVariant.count(),
    prisma.review.count(),
  ]);
  console.log(`Seeded: ${users} users, ${products} products, ${variants} variants, ${reviews} reviews`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
