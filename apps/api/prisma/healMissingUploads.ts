/**
 * Clear DB image URLs that point at deleted /api/v1/files uploads so the
 * storefront can fall back to durable /media assets after Hostinger redeploys.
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
  let healed = 0;

  for (const key of imageSettingKeys) {
    const row = await prisma.storeSetting.findUnique({ where: { key } });
    if (!row) continue;
    const current = readStoredLine(row.value);
    if (!isUploadUrl(current) || uploadExists(current)) continue;
    const fallback = defaultStoreSettings[key];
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
    await prisma.productImage.delete({ where: { id: image.id } });
    healed += 1;
    console.log(`Removed missing product image ${image.id}`);
  }

  // Touch storefront settings that store JSON { line } for completeness.
  for (const key of imageSettingKeys) {
    const row = await prisma.storeSetting.findUnique({ where: { key } });
    if (!row) continue;
    const obj = asObject(row.value);
    if (typeof obj.line === "string" && isUploadUrl(obj.line) && !uploadExists(obj.line)) {
      await prisma.storeSetting.update({
        where: { key },
        data: { value: defaultStoreSettings[key] },
      });
      healed += 1;
      console.log(`Healed JSON setting ${key}`);
    }
  }

  console.log(
    healed === 0
      ? "No missing upload URLs to heal."
      : `Healed ${healed} missing upload reference(s).`,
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
