import { PrismaClient } from "@prisma/client";
import { env } from "../config/env";

export const prisma = env.DATABASE_URL ? new PrismaClient() : null;

export async function disconnectPrisma() {
  if (prisma) {
    await prisma.$disconnect();
  }
}
