import { PrismaClient } from "@prisma/client";
import { mockProducts } from "./data/mockCatalog";

const prisma = new PrismaClient();

async function main() {
  for (const product of mockProducts) {
    const brand = await prisma.brand.upsert({
      where: { name: product.brand },
      update: {},
      create: { name: product.brand }
    });

    const categorySlug = product.category.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
    const category = await prisma.category.upsert({
      where: { name: product.category },
      update: {},
      create: {
        name: product.category,
        slug: categorySlug
      }
    });

    const created = await prisma.product.upsert({
      where: { slug: product.slug },
      update: {
        title: product.title,
        brandId: brand.id,
        categoryId: category.id,
        imageUrl: product.image,
        rating: product.rating,
        reviews: product.reviews,
        aiSummary: product.aiSummary,
        features: product.features,
        pros: product.pros,
        cons: product.cons,
        bestFor: product.bestFor,
        tags: product.tags,
        specs: product.specs,
        editorPick: product.editorPick ?? false,
        seasonal: product.seasonal ?? false,
        trendingScore: product.trendingScore
      },
      create: {
        slug: product.slug,
        title: product.title,
        brandId: brand.id,
        categoryId: category.id,
        imageUrl: product.image,
        rating: product.rating,
        reviews: product.reviews,
        aiSummary: product.aiSummary,
        features: product.features,
        pros: product.pros,
        cons: product.cons,
        bestFor: product.bestFor,
        tags: product.tags,
        specs: product.specs,
        editorPick: product.editorPick ?? false,
        seasonal: product.seasonal ?? false,
        trendingScore: product.trendingScore
      }
    });

    for (const offer of product.stores) {
      const store = await prisma.store.upsert({
        where: { name: offer.store },
        update: {
          network: offer.network,
          baseUrl: offer.url
        },
        create: {
          name: offer.store,
          network: offer.network,
          baseUrl: offer.url
        }
      });

      const createdOffer = await prisma.offer.create({
        data: {
          productId: created.id,
          storeId: store.id,
          price: offer.price,
          originalPrice: offer.originalPrice,
          shipping: offer.shipping,
          inStock: offer.inStock,
          url: offer.url
        }
      });

      if (offer.coupon || offer.bankOffer) {
        await prisma.coupon.create({
          data: {
            storeId: store.id,
            offerId: createdOffer.id,
            code: offer.coupon,
            title: offer.coupon ?? "Bank offer",
            description: offer.bankOffer ?? offer.shipping,
            active: true
          }
        });
      }
    }
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
    console.log("Seed complete");
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
