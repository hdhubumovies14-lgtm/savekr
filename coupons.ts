import { Router } from "express";
import { listProducts } from "../services/catalog";
import { prisma } from "../services/prisma";

export const couponsRouter = Router();

couponsRouter.get("/", async (_req, res, next) => {
  try {
    if (prisma) {
      const coupons = await prisma.coupon.findMany({
        where: { active: true },
        include: { store: true },
        orderBy: { createdAt: "desc" }
      });

      res.json({ coupons });
      return;
    }

    const products = await listProducts(prisma);
    const coupons = products.flatMap((product) =>
      product.stores
        .filter((offer) => offer.coupon || offer.bankOffer)
        .map((offer) => ({
          productId: product.id,
          productTitle: product.title,
          store: offer.store,
          code: offer.coupon,
          description: offer.bankOffer ?? offer.shipping
        }))
    );

    res.json({ coupons });
  } catch (error) {
    next(error);
  }
});
