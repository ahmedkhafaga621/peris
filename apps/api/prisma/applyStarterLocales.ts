import { createRequire } from "node:module";
import { PrismaClient } from "@prisma/client";
import {
  starterCopyLocales,
  starterPolicyLocales,
} from "./starterLocales.js";

const require = createRequire(import.meta.url);

function createPrisma(): PrismaClient {
  if (process.env.DB_HOST) {
    const generated = require("../src/generated/mysql") as {
      PrismaClient: new () => PrismaClient;
    };
    return new generated.PrismaClient();
  }
  return new PrismaClient();
}

const prisma = createPrisma();

async function main() {
  for (const [slug, locales] of Object.entries(starterPolicyLocales)) {
    const existing = await prisma.cmsPage.findUnique({ where: { slug } });
    if (!existing) continue;
    await prisma.cmsPage.update({
      where: { slug },
      data: {
        titleAr: existing.titleAr || locales.titleAr,
        bodyAr: existing.bodyAr || locales.bodyAr,
        titleRu: existing.titleRu || locales.titleRu,
        bodyRu: existing.bodyRu || locales.bodyRu,
      },
    });
    console.log(`Policy locales: ${slug}`);
  }

  const notice = await prisma.announcement.findUnique({
    where: { id: "boutique-hours" },
  });
  if (notice) {
    await prisma.announcement.update({
      where: { id: "boutique-hours" },
      data: {
        messageAr:
          notice.messageAr ||
          "البوتيك مفتوح يومياً من ١٠:٠٠ صباحاً إلى ١٠:٠٠ مساءً",
        messageRu:
          notice.messageRu || "Бутик открыт ежедневно с 10:00 до 22:00",
      },
    });
    console.log("Announcement locales: boutique-hours");
  }

  for (const [key, locales] of Object.entries(starterCopyLocales)) {
    const existing = await prisma.storeSetting.findUnique({ where: { key } });
    if (!existing) continue;
    const current =
      existing.value &&
      typeof existing.value === "object" &&
      !Array.isArray(existing.value)
        ? (existing.value as Record<string, unknown>)
        : {};
    const line =
      typeof current.line === "string" && current.line.trim()
        ? current.line
        : undefined;
    if (!line) continue;
    const lineAr =
      typeof current.lineAr === "string" && current.lineAr.trim()
        ? current.lineAr
        : locales.lineAr;
    const lineRu =
      typeof current.lineRu === "string" && current.lineRu.trim()
        ? current.lineRu
        : locales.lineRu;
    await prisma.storeSetting.update({
      where: { key },
      data: { value: { ...current, line, lineAr, lineRu } },
    });
    console.log(`Copy locales: ${key}`);
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
