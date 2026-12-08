import { useQuery } from "@tanstack/react-query";
import {
  pickLocalized,
  useLocale,
  type LocalizedLine,
} from "@/lib/locale";

export function useSiteLine(
  key: string,
  fallback: string,
  usable: (line: string) => boolean,
) {
  const { locale } = useLocale();
  const query = useQuery({
    queryKey: ["site-line", key],
    queryFn: async (): Promise<LocalizedLine> => {
      const response = await fetch(`/api/v1/${key}`);
      if (!response.ok) throw new Error(`${key} unavailable`);
      const body = (await response.json()) as LocalizedLine;
      const line = body.line?.trim() ?? "";
      return {
        line: usable(line) ? line : fallback,
        lineAr: body.lineAr?.trim() || undefined,
        lineRu: body.lineRu?.trim() || undefined,
      };
    },
    placeholderData: { line: fallback },
    retry: 1,
    staleTime: 0,
    refetchOnMount: "always",
  });
  return pickLocalized(query.data, locale, fallback, usable);
}
