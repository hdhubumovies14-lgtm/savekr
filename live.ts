import { Router } from "express";
import { z } from "zod";
import { admitadIsConfigured, getAdmitadDeals, getAdmitadProducts, getAdmitadPrograms } from "../services/admitad";
import { env } from "../config/env";

export const liveRouter = Router();

liveRouter.get("/admitad/status", (_req, res) => {
  res.json({
    configured: admitadIsConfigured(),
    hasWebsiteId: Boolean(env.ADMITAD_WEBSITE_ID),
    region: env.ADMITAD_DEFAULT_REGION,
    language: env.ADMITAD_DEFAULT_LANGUAGE,
    scopes: env.ADMITAD_SCOPES
  });
});

liveRouter.get("/deals", async (req, res, next) => {
  try {
    const query = z
      .object({
        limit: z.coerce.number().int().min(1).max(50).default(8),
        region: z.string().trim().min(2).max(8).optional(),
        search: z.string().trim().min(1).max(120).optional()
      })
      .parse(req.query);

    const deals = await getAdmitadDeals(query);
    res.json(deals);
  } catch (error) {
    next(error);
  }
});

liveRouter.get("/programs", async (req, res, next) => {
  try {
    const query = z
      .object({
        limit: z.coerce.number().int().min(1).max(100).default(20),
        productsOnly: z.coerce.boolean().default(false),
        status: z.enum(["active", "pending", "declined"]).optional()
      })
      .parse(req.query);

    const programs = await getAdmitadPrograms(query);
    res.json(programs);
  } catch (error) {
    next(error);
  }
});

liveRouter.get("/products", async (req, res, next) => {
  try {
    const query = z
      .object({
        limit: z.coerce.number().int().min(1).max(40).default(12)
      })
      .parse(req.query);

    const products = await getAdmitadProducts(query);
    res.json(products);
  } catch (error) {
    next(error);
  }
});
