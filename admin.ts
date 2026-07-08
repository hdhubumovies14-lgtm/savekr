import { Router } from "express";
import { z } from "zod";
import { listProducts } from "../services/catalog";
import { requireAdmin, requireAdminCsrf } from "../middleware/security";
import { prisma } from "../services/prisma";

export const adminRouter = Router();

adminRouter.use(requireAdmin, requireAdminCsrf);

adminRouter.get("/summary", async (_req, res, next) => {
  try {
    const products = await listProducts(prisma);

    if (!prisma) {
      res.json({
        products: products.length,
        brands: new Set(products.map((product) => product.brand)).size,
        categories: new Set(products.map((product) => product.category)).size,
        stores: new Set(products.flatMap((product) => product.stores.map((offer) => offer.store))).size,
        searches: 0,
        affiliateClicks: 0
      });
      return;
    }

    const [productCount, brandCount, categoryCount, storeCount, searches, affiliateClicks] = await Promise.all([
      prisma.product.count(),
      prisma.brand.count(),
      prisma.category.count(),
      prisma.store.count(),
      prisma.searchEvent.count(),
      prisma.affiliateClick.count()
    ]);

    res.json({
      products: productCount,
      brands: brandCount,
      categories: categoryCount,
      stores: storeCount,
      searches,
      affiliateClicks
    });
  } catch (error) {
    next(error);
  }
});

adminRouter.post("/products", async (req, res, next) => {
  try {
    if (!prisma) {
      res.status(503).json({ error: "Database is required for admin writes" });
      return;
    }

    const body = z
      .object({
        title: z.string().min(2).max(180),
        slug: z.string().min(2).max(180),
        brand: z.string().min(2).max(120),
        category: z.string().min(2).max(120),
        imageUrl: z.string().url(),
        aiSummary: z.string().min(20).max(1000),
        features: z.array(z.string()).default([]),
        pros: z.array(z.string()).default([]),
        cons: z.array(z.string()).default([]),
        bestFor: z.array(z.string()).default([]),
        tags: z.array(z.string()).default([]),
        specs: z.record(z.string()).default({})
      })
      .parse(req.body);

    const product = await prisma.product.create({
      data: {
        slug: body.slug,
        title: body.title,
        imageUrl: body.imageUrl,
        aiSummary: body.aiSummary,
        features: body.features,
        pros: body.pros,
        cons: body.cons,
        bestFor: body.bestFor,
        tags: body.tags,
        specs: body.specs,
        brand: {
          connectOrCreate: {
            where: { name: body.brand },
            create: { name: body.brand }
          }
        },
        category: {
          connectOrCreate: {
            where: { name: body.category },
            create: {
              name: body.category,
              slug: body.category.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "")
            }
          }
        }
      }
    });

    res.status(201).json({ product });
  } catch (error) {
    next(error);
  }
});
