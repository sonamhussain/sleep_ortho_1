import { PrismaClient } from "@prisma/client";

let prisma: PrismaClient;

if (process.env["NODE_ENV"] === "production") {
  prisma = new PrismaClient();
} else {
  // Avoid instantiating too many instances in development
  const globalForPrisma = globalThis as unknown as { prisma: PrismaClient };
  if (!globalForPrisma.prisma) {
    globalForPrisma.prisma = new PrismaClient();
  }
  prisma = globalForPrisma.prisma;
}

export default prisma;
