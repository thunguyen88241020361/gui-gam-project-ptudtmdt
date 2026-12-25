// Gán ảnh trong public/images vào database, KHÔNG xóa dữ liệu.
// Chạy: npm run db:images   (xem trước: npm run db:images -- --thu)
import { PrismaClient } from "@prisma/client";
import { assignImages } from "./assign-images";

const prisma = new PrismaClient();

assignImages(prisma, process.argv.includes("--thu"))
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
