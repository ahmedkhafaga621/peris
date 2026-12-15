import { createHash, randomBytes } from "node:crypto";
import { existsSync } from "node:fs";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import type { Request, Response } from "express";
import { z } from "zod";
import { HttpError } from "./cart.js";
import { requireStaff } from "./staff.js";

const storageRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../storage",
);

const uploadUrlPattern = /^\/api\/v1\/files\/(brand|media)\/([^/]+)$/;

const allowedTypes: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
};

const uploadSchema = z.object({
  kind: z.enum(["product", "brand"]),
  filename: z.string().trim().min(1).max(160),
  contentType: z.enum(["image/jpeg", "image/png", "image/webp", "image/gif"]),
  data: z.string().min(1).max(10_000_000),
});

type R2Config = {
  accountId: string;
  accessKeyId: string;
  secretAccessKey: string;
  bucket: string;
  publicBaseUrl: string;
};

function r2Config(): R2Config | null {
  const accountId = process.env.R2_ACCOUNT_ID?.trim() ?? "";
  const accessKeyId = process.env.R2_ACCESS_KEY_ID?.trim() ?? "";
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY?.trim() ?? "";
  const bucket = process.env.R2_BUCKET?.trim() ?? "";
  const publicBaseUrl = (process.env.R2_PUBLIC_URL?.trim() ?? "").replace(
    /\/+$/,
    "",
  );
  if (!accountId || !accessKeyId || !secretAccessKey || !bucket || !publicBaseUrl) {
    return null;
  }
  return { accountId, accessKeyId, secretAccessKey, bucket, publicBaseUrl };
}

function r2Client(config: R2Config) {
  return new S3Client({
    region: "auto",
    endpoint: `https://${config.accountId}.r2.cloudflarestorage.com`,
    credentials: {
      accessKeyId: config.accessKeyId,
      secretAccessKey: config.secretAccessKey,
    },
  });
}

export function uploadsStaticRoot() {
  return storageRoot;
}

/** True when the path is an admin-uploaded file (local /api/v1/files or R2). */
export function isUploadUrl(url: string | null | undefined): boolean {
  if (typeof url !== "string") return false;
  const candidate = url.trim();
  if (uploadUrlPattern.test(candidate)) return true;
  const remote = r2Config();
  if (!remote) return false;
  try {
    const parsed = new URL(candidate);
    const base = new URL(remote.publicBaseUrl);
    return (
      parsed.origin === base.origin &&
      /^\/(brand|media)\/[^/]+$/.test(parsed.pathname)
    );
  } catch {
    return false;
  }
}

function uploadDiskPath(url: string): string | null {
  const match = url.trim().match(uploadUrlPattern);
  if (!match) return null;
  const folder = match[1];
  const name = match[2];
  if (!folder || !name || name.includes("..") || name.includes("\\")) return null;
  return path.join(storageRoot, folder, name);
}

/** Whether an uploaded file is still usable. Remote R2 URLs are treated as present. */
export function uploadExists(url: string | null | undefined): boolean {
  if (!url?.trim()) return false;
  const candidate = url.trim();
  if (!isUploadUrl(candidate)) return true;
  if (/^https?:\/\//i.test(candidate)) return true;
  const disk = uploadDiskPath(candidate);
  return Boolean(disk && existsSync(disk));
}

/**
 * Return a usable public image URL.
 * Missing local /api/v1/files uploads fall back to `fallback` (or null).
 * R2 and other absolute URLs are returned as-is when present.
 */
export function publicImageUrl(
  url: string | null | undefined,
  fallback?: string | null,
): string | null {
  const candidate = typeof url === "string" ? url.trim() : "";
  if (candidate && uploadExists(candidate)) return candidate;
  const next = typeof fallback === "string" ? fallback.trim() : "";
  return next || null;
}

export async function createStaffUpload(req: Request, res: Response) {
  const input = uploadSchema.parse(req.body);
  const permission =
    input.kind === "brand" ? "settings.write" : "products.write";
  const actor = await requireStaff(req, res, permission);
  if (!actor) return null;

  const extension = allowedTypes[input.contentType];
  if (!extension)
    throw new HttpError(400, "Use a JPEG, PNG, WebP, or GIF image.");

  const raw = input.data.includes(",")
    ? input.data.slice(input.data.indexOf(",") + 1)
    : input.data;
  let buffer: Buffer;
  try {
    buffer = Buffer.from(raw, "base64");
  } catch {
    throw new HttpError(400, "The image could not be read.");
  }
  if (buffer.length < 32) throw new HttpError(400, "The image file is empty.");
  if (buffer.length > 6_000_000)
    throw new HttpError(400, "Keep the image under 6 MB.");

  const folder = input.kind === "brand" ? "brand" : "media";
  const digest = createHash("sha1").update(buffer).digest("hex").slice(0, 10);
  const name = `${Date.now().toString(36)}-${digest}-${randomBytes(3).toString("hex")}${extension}`;
  const key = `${folder}/${name}`;
  const remote = r2Config();

  if (remote) {
    await r2Client(remote).send(
      new PutObjectCommand({
        Bucket: remote.bucket,
        Key: key,
        Body: buffer,
        ContentType: input.contentType,
        CacheControl: "public, max-age=31536000, immutable",
      }),
    );
    return {
      url: `${remote.publicBaseUrl}/${key}`,
      kind: input.kind,
      bytes: buffer.length,
    };
  }

  const directory = path.join(storageRoot, folder);
  await mkdir(directory, { recursive: true });
  await writeFile(path.join(directory, name), buffer);

  return {
    url: `/api/v1/files/${folder}/${name}`,
    kind: input.kind,
    bytes: buffer.length,
  };
}
