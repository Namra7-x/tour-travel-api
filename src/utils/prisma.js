import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import AppError from "./AppError.js";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new AppError("DATABASE_URL is not configured", 500);
}

const adapter = new PrismaPg({
  connectionString,
});

const globalForPrisma = globalThis;

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    adapter,
    log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}

export default prisma;
