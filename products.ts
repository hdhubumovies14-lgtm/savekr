import { Router } from "express";
import { z } from "zod";
import { listProducts, getProductBySlug } from "../services/catalog";
import { prisma } from "../services/prisma";

export const productsRouter = Router();

productsRouter.get("/", async (_req, res, next) => {
  try {
    const products = await listProducts(prisma);
    res.json({ products });
  } catch (error) {
    next(error);
  }
});

productsRouter.get("/:slug", async (req, res, next) => {
  try {
    const params = z.object({ slug: z.string().min(1).max(160) }).parse(req.params);
    const product = await getProductBySlug(prisma, params.slug);

    if (!product) {
      res.status(404).json({ error: "Product not found" });
      return;
    }

    res.json({ product });
  } catch (error) {
    next(error);
  }
});
