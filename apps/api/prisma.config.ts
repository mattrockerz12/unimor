import "dotenv/config";
import { defineConfig } from "prisma/config";

// Migrations run over the direct (unpooled) Neon connection when DIRECT_URL is set;
// the app itself connects with the pooled DATABASE_URL through the PrismaNeon adapter.
export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    url: process.env.DIRECT_URL ?? process.env.DATABASE_URL ?? "",
  },
});
