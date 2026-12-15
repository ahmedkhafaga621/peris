import { z } from "zod";
import { starterCopyLocales } from "../prisma/starterLocales.js";

export type Locale = "en" | "ar" | "ru";

export type LocalizedLine = {
  line: string;
  lineAr?: string;
  lineRu?: string;
};

export function parseLocale(value: unknown): Locale {
  const raw = Array.isArray(value) ? value[0] : value;
  if (raw === "ar" || raw === "ru" || raw === "en") return raw;
  return "en";
}

export function localizedLineSchema(min: number, max: number) {
  return z.object({
    line: z.string().trim().min(min).max(max),
    lineAr: z.string().trim().max(max).optional().or(z.literal("")),
    lineRu: z.string().trim().max(max).optional().or(z.literal("")),
  });
}

function coerceJsonObject(value: unknown): Record<string, unknown> | null {
  let current: unknown = value;
  if (typeof current === "string") {
    try {
      current = JSON.parse(current);
    } catch {
      return null;
    }
  }
  if (!current || typeof current !== "object" || Array.isArray(current)) {
    return null;
  }
  return current as Record<string, unknown>;
}

export function readLocalizedRaw(value: unknown): LocalizedLine | null {
  if (typeof value === "string") {
    const line = value.trim();
    return line ? { line } : null;
  }
  const obj = coerceJsonObject(value);
  if (!obj || typeof obj.line !== "string") return null;
  const lineAr = obj.lineAr;
  const lineRu = obj.lineRu;
  return {
    line: obj.line.trim(),
    lineAr: typeof lineAr === "string" ? lineAr.trim() : undefined,
    lineRu: typeof lineRu === "string" ? lineRu.trim() : undefined,
  };
}

/** Accept both `{ line }` objects and plain strings written by Settings. */
export function unwrapStoredLine(value: unknown): string | null {
  return readLocalizedRaw(value)?.line || null;
}

/** Prefer DB locales; fall back to starter copy when empty or copied English. */
export function localizedFieldsFromSetting(
  key: string,
  raw: unknown,
): { lineAr?: string; lineRu?: string } {
  const parsed = readLocalizedRaw(raw);
  const line = parsed?.line?.trim() || "";
  let lineAr = parsed?.lineAr?.trim() || "";
  let lineRu = parsed?.lineRu?.trim() || "";
  if (lineAr && line && lineAr === line) lineAr = "";
  if (lineRu && line && lineRu === line) lineRu = "";
  const starter = starterCopyLocales[key];
  return {
    lineAr: lineAr || starter?.lineAr,
    lineRu: lineRu || starter?.lineRu,
  };
}

export function presentLocalizedLine(
  value: unknown,
  fallback: string,
  usable: (line: string) => boolean,
  key?: string,
): LocalizedLine {
  const raw = readLocalizedRaw(value);
  const english = raw && usable(raw.line) ? raw.line : fallback;
  const locales = key
    ? localizedFieldsFromSetting(key, value)
    : {
        lineAr: raw?.lineAr || undefined,
        lineRu: raw?.lineRu || undefined,
      };
  return {
    line: english,
    lineAr: locales.lineAr,
    lineRu: locales.lineRu,
  };
}

export function resolveLocalizedLine(
  presented: LocalizedLine,
  locale: Locale,
): { line: string } & LocalizedLine {
  const chosen =
    locale === "ar"
      ? presented.lineAr?.trim() || presented.line
      : locale === "ru"
        ? presented.lineRu?.trim() || presented.line
        : presented.line;
  return {
    line: chosen,
    lineAr: presented.lineAr,
    lineRu: presented.lineRu,
  };
}

export function mergeLocalizedValue(
  existing: unknown,
  input: { line: string; lineAr?: string; lineRu?: string },
): LocalizedLine {
  const prev = readLocalizedRaw(existing);
  const next: LocalizedLine = { line: input.line.trim() };
  const ar =
    input.lineAr !== undefined
      ? input.lineAr.trim()
      : prev?.lineAr?.trim() || "";
  const ru =
    input.lineRu !== undefined
      ? input.lineRu.trim()
      : prev?.lineRu?.trim() || "";
  if (ar) next.lineAr = ar;
  if (ru) next.lineRu = ru;
  return next;
}
