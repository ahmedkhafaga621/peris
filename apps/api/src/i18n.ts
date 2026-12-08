import { z } from "zod";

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

export function readLocalizedRaw(value: unknown): LocalizedLine | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  if (!("line" in value)) return null;
  const line = (value as { line?: unknown }).line;
  if (typeof line !== "string") return null;
  const lineAr = (value as { lineAr?: unknown }).lineAr;
  const lineRu = (value as { lineRu?: unknown }).lineRu;
  return {
    line: line.trim(),
    lineAr: typeof lineAr === "string" ? lineAr.trim() : undefined,
    lineRu: typeof lineRu === "string" ? lineRu.trim() : undefined,
  };
}

export function presentLocalizedLine(
  value: unknown,
  fallback: string,
  usable: (line: string) => boolean,
): LocalizedLine {
  const raw = readLocalizedRaw(value);
  const english = raw && usable(raw.line) ? raw.line : fallback;
  return {
    line: english,
    lineAr: raw?.lineAr || undefined,
    lineRu: raw?.lineRu || undefined,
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
