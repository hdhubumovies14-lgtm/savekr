import type { PrismaClient } from "@prisma/client";
import { recommendCatalog } from "./catalog";

type AssistantPrisma = PrismaClient | null;

export async function answerShoppingQuestion(prisma: AssistantPrisma, query: string) {
  const recommendations = await recommendCatalog(prisma, query);
  const primary = recommendations[0];

  return {
    query,
    engine: "local-free",
    cost: "free",
    answer: primary
      ? `For "${query}", ${primary.title} is the strongest match. ${primary.aiSummary}`
      : "I found a few good value options based on product fit, price, ratings, coupons, and store availability.",
    recommendations: recommendations.map((product) => {
      const lowest = product.stores.slice().sort((a, b) => a.price - b.price)[0];
      return {
        id: product.id,
        slug: product.slug,
        title: product.title,
        brand: product.brand,
        category: product.category,
        price: lowest.price,
        store: lowest.store,
        whyRecommended: product.aiSummary,
        pros: product.pros,
        cons: product.cons,
        bestFor: product.bestFor,
        budgetSuitability: `Best tracked price is INR ${lowest.price.toLocaleString("en-IN")} at ${lowest.store}.`
      };
    })
  };
}
