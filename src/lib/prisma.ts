import { PrismaClient } from "@prisma/client";

// Dùng 1 PrismaClient cho cả app (tránh tạo nhiều kết nối khi dev hot-reload).
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma = globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
