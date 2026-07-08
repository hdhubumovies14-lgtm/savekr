import { Router } from "express";
import { z } from "zod";
import { prisma } from "../services/prisma";

export const analyticsRouter = Router();

analyticsRouter.post("/search", async (req, res, next) => {
  try {
    const body = z
      .object({
        query: z.string().trim().min(1).max(200),
        results: z.number().int().min(0).default(0)
      })
      .parse(req.body);

    if (prisma) {
      try {
        await prisma.searchEvent.create({
          data: {
            query: body.query,
            results: body.results,
            device: req.header("user-agent")
          }
        });
      } catch (error) {
        console.warn("Search analytics write skipped:", error instanceof Error ? error.message : error);
      }
    }

    res.status(202).json({ ok: true });
  } catch (error) {
    next(error);
  }
});

analyticsRouter.post("/product-view", async (req, res, next) => {
  try {
    const body = z.object({ productId: z.string().min(1) }).parse(req.body);

    if (prisma) {
      try {
        await prisma.productView.create({
          data: {
            productId: body.productId,
            device: req.header("user-agent")
          }
        });
      } catch (error) {
        console.warn("Product-view analytics write skipped:", error instanceof Error ? error.message : error);
      }
    }

    res.status(202).json({ ok: true });
  } catch (error) {
    next(error);
  }
});
