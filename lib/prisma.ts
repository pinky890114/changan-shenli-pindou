import { PrismaClient } from "@prisma/client";

// 開發模式下 Next.js 會熱重載,避免每次都 new 一個 PrismaClient 導致連線爆掉
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
