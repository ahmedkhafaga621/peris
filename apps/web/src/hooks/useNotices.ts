import { useQuery } from "@tanstack/react-query";
import { site } from "@/data/site";
import { useLocale } from "@/lib/locale";

export type HouseNotice = {
  id: string;
  message: string;
};

const hoursByLocale = {
  en: site.announcement,
  ar: "البوتيك مفتوح يومياً من ١٠:٠٠ صباحاً إلى ١٠:٠٠ مساءً",
  ru: "Бутик открыт ежедневно с 10:00 до 22:00",
} as const;

function hoursNotice(locale: keyof typeof hoursByLocale): HouseNotice[] {
  return [{ id: "boutique-hours", message: hoursByLocale[locale] }];
}

export function useNotices() {
  const { locale } = useLocale();
  const fallback = hoursNotice(locale);
  const query = useQuery({
    queryKey: ["announcements", locale],
    queryFn: async (): Promise<HouseNotice[]> => {
      const response = await fetch(`/api/v1/announcements?lang=${locale}`);
      if (!response.ok) throw new Error("notices unavailable");
      const body = (await response.json()) as { announcements: HouseNotice[] };
      return body.announcements.map((notice) => {
        if (notice.id !== "boutique-hours") return notice;
        const message = notice.message?.trim() || "";
        if (
          locale !== "en" &&
          (!message || message === hoursByLocale.en)
        ) {
          return { ...notice, message: hoursByLocale[locale] };
        }
        return notice;
      });
    },
    placeholderData: fallback,
    retry: 1,
    staleTime: 0,
    refetchOnMount: "always",
  });
  return query.data ?? fallback;
}
