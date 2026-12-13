import { useQuery } from "@tanstack/react-query";
import {
  literalSiteLineAr,
  literalSiteLineRu,
  siteLineLocales,
} from "@/data/siteLineLocales";
import {
  pickLocalized,
  useLocale,
  type LocalizedLine,
} from "@/lib/locale";

function withStarterLocales(
  key: string,
  line: string,
  lineAr?: string,
  lineRu?: string,
): LocalizedLine {
  const starter = siteLineLocales[key];
  const ar = lineAr?.trim() || "";
  const ru = lineRu?.trim() || "";
  return {
    line,
    lineAr:
      ar && ar !== line && !literalSiteLineAr.has(ar) ? ar : starter?.lineAr,
    lineRu:
      ru && ru !== line && !literalSiteLineRu.has(ru) ? ru : starter?.lineRu,
  };
}

export function useSiteLine(
  key: string,
  fallback: string,
  usable: (line: string) => boolean,
) {
  const { locale } = useLocale();
  const starter = withStarterLocales(key, fallback);
  const query = useQuery({
    queryKey: ["site-line", key],
    queryFn: async (): Promise<LocalizedLine> => {
      const response = await fetch(`/api/v1/${key}`);
      if (!response.ok) throw new Error(`${key} unavailable`);
      const body = (await response.json()) as LocalizedLine;
      const line = body.line?.trim() ?? "";
      return withStarterLocales(
        key,
        usable(line) ? line : fallback,
        body.lineAr,
        body.lineRu,
      );
    },
    // Prefer starter AR/RU immediately so locale switch never flashes English.
    placeholderData: starter,
    retry: 1,
    staleTime: 60_000,
    refetchOnMount: "always",
  });
  const data = query.data ?? (query.isError ? starter : starter);
  return pickLocalized(data, locale, fallback, usable);
}
