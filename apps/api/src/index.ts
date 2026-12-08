import "dotenv/config";
import express from "express";
import cors from "cors";
import { toNodeHandler } from "better-auth/node";
import { auth } from "./auth.js";

const app = express();
const port = Number(process.env.PORT ?? 4000);

// Expo web runs on a different origin in development; native apps don't need CORS.
app.use(cors({ origin: "http://localhost:8081", credentials: true }));

// Better Auth must be mounted before express.json() so it can read the raw body.
app.all("/api/auth/{*any}", toNodeHandler(auth));

app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ ok: true });
});

app.listen(port, () => {
  console.log(`API listening on http://localhost:${port}`);
});
