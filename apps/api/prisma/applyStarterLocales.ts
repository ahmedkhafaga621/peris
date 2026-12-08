import { createRequire } from "node:module";
import { PrismaClient } from "@prisma/client";
import {
  starterCategoryLocales,
  starterColorLocales,
  starterCopyLocales,
  starterPolicyLocales,
  starterProductLocales,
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

function asObject(value: unknown): Record<string, unknown> {
  let current: unknown = value;
  if (typeof current === "string") {
    try {
      current = JSON.parse(current);
    } catch {
      return {};
    }
  }
  if (current && typeof current === "object" && !Array.isArray(current)) {
    return current as Record<string, unknown>;
  }
  return {};
}

async function runStep(label: string, work: () => Promise<void>) {
  try {
    await work();
  } catch (error) {
    console.error(
      `Starter locales step failed (${label}). Continuing.`,
      error instanceof Error ? error.message : error,
    );
  }
}

async function main() {
  await runStep("policies", async () => {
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
  });

  await runStep("announcement", async () => {
    const notice = await prisma.announcement.findUnique({
      where: { id: "boutique-hours" },
    });
    if (!notice) return;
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
  });

  await runStep("copy", async () => {
    for (const [key, locales] of Object.entries(starterCopyLocales)) {
      const existing = await prisma.storeSetting.findUnique({ where: { key } });
      if (!existing) continue;
      const current = asObject(existing.value);
      const line =
        typeof current.line === "string" && current.line.trim()
          ? current.line
          : undefined;
      if (!line) continue;
      const existingAr =
        typeof current.lineAr === "string" ? current.lineAr.trim() : "";
      const existingRu =
        typeof current.lineRu === "string" ? current.lineRu.trim() : "";
      // Treat empty or English-duplicated locales as missing so production backfill works.
      const lineAr =
        existingAr && existingAr !== line ? existingAr : locales.lineAr;
      const lineRu =
        existingRu && existingRu !== line ? existingRu : locales.lineRu;
      await prisma.storeSetting.update({
        where: { key },
        data: { value: { ...current, line, lineAr, lineRu } },
      });
      console.log(`Copy locales: ${key}`);
    }
  });

  await runStep("colors", async () => {
    for (const [name, locales] of Object.entries(starterColorLocales)) {
      const existing = await prisma.color.findUnique({ where: { name } });
      if (!existing) continue;
      if (existing.nameAr && existing.nameRu) continue;
      await prisma.color.update({
        where: { name },
        data: {
          nameAr: existing.nameAr || locales.nameAr,
          nameRu: existing.nameRu || locales.nameRu,
        },
      });
      console.log(`Color locales: ${name}`);
    }
  });

  await runStep("categories", async () => {
    for (const [slug, locales] of Object.entries(starterCategoryLocales)) {
      const existing = await prisma.category.findUnique({ where: { slug } });
      if (!existing) continue;
      await prisma.category.update({
        where: { slug },
        data: {
          nameAr: existing.nameAr || locales.nameAr,
          nameRu: existing.nameRu || locales.nameRu,
          descriptionAr: existing.descriptionAr || locales.descriptionAr,
          descriptionRu: existing.descriptionRu || locales.descriptionRu,
        },
      });
      console.log(`Category locales: ${slug}`);
    }
  });

  await runStep("products", async () => {
    for (const [slug, locales] of Object.entries(starterProductLocales)) {
      const existing = await prisma.product.findUnique({ where: { slug } });
      if (!existing) continue;
      await prisma.product.update({
        where: { slug },
        data: {
          nameAr: existing.nameAr || locales.nameAr,
          nameRu: existing.nameRu || locales.nameRu,
          descriptionAr: existing.descriptionAr || locales.descriptionAr,
          descriptionRu: existing.descriptionRu || locales.descriptionRu,
        },
      });
      console.log(`Product locales: ${slug}`);
    }
  });

  console.log("Starter locales applied.");
}

main()
  .catch((error) => {
    // Never fail API boot for a partial locale backfill.
    console.error("Starter locales finished with errors.", error);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
