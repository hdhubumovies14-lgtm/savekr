import { PrismaClient } from "@prisma/client";
import { mockProducts } from "../data/mockCatalog";
import type { MockProduct } from "../data/mockCatalog";

type PrismaLike = PrismaClient | null;

function price(product: MockProduct) {
  return Math.min(...product.stores.map((offer) => offer.price));
}

function matchBudget(query: string, product: MockProduct) {
  const budget = query.match(/(?:under|below|less than)\s+([0-9,]+)/i);

  if (!budget) {
    return true;
  }

  const parsed = Number(budget[1].replace(/,/g, ""));
  const normalizedBudget = parsed < 1000 ? parsed * 1000 : parsed;
  return price(product) <= normalizedBudget;
}

export async function listProducts(prisma: PrismaLike) {
  if (!prisma) {
    return mockProducts;
  }

  try {
    const products = await prisma.product.findMany({
      include: {
        brand: true,
        category: true,
        offers: {
          include: {
            store: true,
            coupons: true
          },
          orderBy: {
            price: "asc"
          }
        }
      },
      orderBy: {
        trendingScore: "desc"
      }
    });

    return products.map((product) => ({
      id: product.id,
      slug: product.slug,
      title: product.title,
      brand: product.brand.name,
      category: product.category.name,
      image: product.imageUrl,
      rating: product.rating,
      reviews: product.reviews,
      specs: product.specs as Record<string, string>,
      features: product.features,
      pros: product.pros,
      cons: product.cons,
      bestFor: product.bestFor,
      aiSummary: product.aiSummary,
      tags: product.tags,
      editorPick: product.editorPick,
      seasonal: product.seasonal,
      trendingScore: product.trendingScore,
      stores: product.offers.map((offer) => ({
        store: offer.store.name,
        network: offer.store.network as MockProduct["stores"][number]["network"],
        price: offer.price,
        originalPrice: offer.originalPrice,
        coupon: offer.coupons[0]?.code ?? undefined,
        bankOffer: offer.coupons[0]?.description,
        shipping: offer.shipping,
        inStock: offer.inStock,
        url: offer.url
      }))
    }));
  } catch {
    return mockProducts;
  }
}

export async function getProductBySlug(prisma: PrismaLike, slug: string) {
  const products = await listProducts(prisma);
  return products.find((product) => product.slug === slug) ?? null;
}

export async function searchCatalog(prisma: PrismaLike, query: string) {
  const products = await listProducts(prisma);
  const normalized = query.trim().toLowerCase();

  if (!normalized) {
    return products.slice(0, 8);
  }

  return products
    .filter((product) => {
      const haystack = [
        product.title,
        product.brand,
        product.category,
        ...product.tags,
        ...product.features,
        ...product.bestFor,
        ...Object.values(product.specs),
        ...product.stores.map((store) => store.store)
      ]
        .join(" ")
        .toLowerCase();

      return matchBudget(normalized, product) && normalized.split(/\s+/).some((token) => haystack.includes(token));
    })
    .sort((a, b) => b.trendingScore - a.trendingScore);
}

export async function recommendCatalog(prisma: PrismaLike, query: string) {
  const matches = await searchCatalog(prisma, query);

  if (matches.length > 0) {
    return matches.slice(0, 3);
  }

  const products = await listProducts(prisma);
  return products.sort((a, b) => b.trendingScore - a.trendingScore).slice(0, 3);
}
