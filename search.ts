import { Router } from "express";
import { z } from "zod";
import { searchCatalog } from "../services/catalog";
import { prisma } from "../services/prisma";

export const searchRouter = Router();

searchRouter.get("/", async (req, res, next) => {
  try {
    const query = z
      .object({
        q: z.string().trim().min(1).max(200)
      })
      .parse(req.query);

    const products = await searchCatalog(prisma, query.q);

    if (prisma) {
      try {
        await prisma.searchEvent.create({
          data: {
            query: query.q,
            results: products.length,
            device: req.header("user-agent")
          }
        });
      } catch (error) {
        console.warn("Search analytics write skipped:", error instanceof Error ? error.message : error);
      }
    }

    res.json({ products });
  } catch (error) {
    next(error);
  }
});
