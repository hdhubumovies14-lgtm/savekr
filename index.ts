import express from "express";
import morgan from "morgan";
import { ZodError } from "zod";
import { env } from "./config/env";
import { securityMiddleware } from "./middleware/security";
import { adminRouter } from "./routes/admin";
import { affiliateRouter } from "./routes/affiliate";
import { analyticsRouter } from "./routes/analytics";
import { assistantRouter } from "./routes/assistant";
import { couponsRouter } from "./routes/coupons";
import { liveRouter } from "./routes/live";
import { productsRouter } from "./routes/products";
import { searchRouter } from "./routes/search";
import { disconnectPrisma } from "./services/prisma";

const app = express();

app.disable("x-powered-by");
app.use(securityMiddleware());
app.use(express.json({ limit: "1mb" }));
app.use(morgan(env.NODE_ENV === "production" ? "combined" : "dev"));

app.get("/health", (_req, res) => {
  res.json({
    ok: true,
    service: "ai-shopping-assistant-api",
    timestamp: new Date().toISOString()
  });
});

app.use("/api/products", productsRouter);
app.use("/api/search", searchRouter);
app.use("/api/assistant", assistantRouter);
app.use("/api/coupons", couponsRouter);
app.use("/api/live", liveRouter);
app.use("/api/affiliate", affiliateRouter);
app.use("/api/analytics", analyticsRouter);
app.use("/api/admin", adminRouter);

app.use((_req, res) => {
  res.status(404).json({ error: "Not found" });
});

app.use((error: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  if (error instanceof ZodError) {
    res.status(400).json({
      error: "Validation failed",
      issues: error.flatten()
    });
    return;
  }

  const message = error instanceof Error ? error.message : "Internal server error";
  const status = message.includes("CORS") ? 403 : 500;
  res.status(status).json({
    error: status === 500 && env.NODE_ENV === "production" ? "Internal server error" : message
  });
});

const server = app.listen(env.PORT, () => {
  console.log(`API listening on http://localhost:${env.PORT}`);
});

process.on("SIGINT", async () => {
  server.close(async () => {
    await disconnectPrisma();
    process.exit(0);
  });
});
