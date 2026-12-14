/**
 * Optional manual tool: report (and optionally reset) image URLs that point at
 * missing /api/v1/files uploads.
 *
 * Not run on production boot anymore — redeploys must not delete live catalog
 * photos or rewrite storefront settings. Run manually only when you intend to.
 *
 * Set PERIS_HEAL_WRITES=1 to apply setting/category/fabric fallbacks.
 * Product image rows are never deleted.
 */
import { createRequire } from "node:module";
import { PrismaClient } from "@prisma/client";
import { defaultStoreSettings } from "../src/settings.js";
import { isUploadUrl, uploadExists } from "../src/uploads.js";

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

const imageSettingKeys = [
  "logo",
  "homeHero",
  "homeStory",
  "shopBanner",
  "locationsImage",
  "footerLogo",
] as const;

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

function readStoredLine(value: unknown): string {
  if (typeof value === "string") return value.trim();
  if (
    value &&
    typeof value === "object" &&
    !Array.isArray(value) &&
    "line" in value &&
    typeof (value as { line: unknown }).line === "string"
  ) {
    return (value as { line: string }).line.trim();
  }
  return "";
}

async function main() {
  const write = process.env.PERIS_HEAL_WRITES === "1";
  let missing = 0;
  let healed = 0;

  for (const key of imageSettingKeys) {
    const row = await prisma.storeSetting.findUnique({ where: { key } });
    if (!row) continue;
    const current = readStoredLine(row.value);
    if (!isUploadUrl(current) || uploadExists(current)) continue;
    missing += 1;
    const fallback = defaultStoreSettings[key];
    if (!write) {
      console.log(`Missing setting upload ${key} → would use ${fallback}`);
      continue;
    }
    await prisma.storeSetting.update({
      where: { key },
      data: { value: fallback },
    });
    healed += 1;
    console.log(`Healed setting ${key} → ${fallback}`);
  }

  const categories = await prisma.category.findMany({
    where: { imageUrl: { not: null } },
    select: { id: true, slug: true, imageUrl: true },
  });
  for (const category of categories) {
    if (!isUploadUrl(category.imageUrl) || uploadExists(category.imageUrl)) {
      continue;
    }
    missing += 1;
    if (!write) {
      console.log(`Missing category upload: ${category.slug}`);
      continue;
    }
    await prisma.category.update({
      where: { id: category.id },
      data: { imageUrl: null },
    });
    healed += 1;
    console.log(`Cleared missing category image: ${category.slug}`);
  }

  const fabrics = await prisma.fabric.findMany({
    where: { imageUrl: { not: null } },
    select: { id: true, name: true, imageUrl: true },
  });
  for (const fabric of fabrics) {
    if (!isUploadUrl(fabric.imageUrl) || uploadExists(fabric.imageUrl)) continue;
    missing += 1;
    if (!write) {
      console.log(`Missing fabric upload: ${fabric.name}`);
      continue;
    }
    await prisma.fabric.update({
      where: { id: fabric.id },
      data: { imageUrl: null },
    });
    healed += 1;
    console.log(`Cleared missing fabric image: ${fabric.name}`);
  }

  const images = await prisma.productImage.findMany({
    select: { id: true, url: true, productId: true },
  });
  for (const image of images) {
    if (!isUploadUrl(image.url) || uploadExists(image.url)) continue;
    missing += 1;
    // Never delete product image rows — keep production catalog intact.
    console.log(
      `Missing product upload kept in DB: ${image.id} (${image.url})`,
    );
  }

  for (const key of imageSettingKeys) {
    const row = await prisma.storeSetting.findUnique({ where: { key } });
    if (!row) continue;
    const obj = asObject(row.value);
    if (
      typeof obj.line === "string" &&
      isUploadUrl(obj.line) &&
      !uploadExists(obj.line)
    ) {
      missing += 1;
      if (!write) {
        console.log(`Missing JSON setting upload ${key}`);
        continue;
      }
      await prisma.storeSetting.update({
        where: { key },
        data: { value: defaultStoreSettings[key] },
      });
      healed += 1;
      console.log(`Healed JSON setting ${key}`);
    }
  }

  if (missing === 0) {
    console.log("No missing upload URLs found.");
    return;
  }
  if (!write) {
    console.log(
      `Found ${missing} missing upload reference(s). Re-run with PERIS_HEAL_WRITES=1 to apply setting/category/fabric fallbacks. Product images are never deleted.`,
    );
    return;
  }
  console.log(
    `Healed ${healed} setting/category/fabric reference(s). Product image rows were left in place.`,
  );
}

main()
  .catch((error) => {
    console.error(
      "healMissingUploads finished with errors.",
      error instanceof Error ? error.message : error,
    );
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
