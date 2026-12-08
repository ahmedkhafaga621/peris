import { useQuery } from "@tanstack/react-query";
import { site } from "@/data/site";
import { useLocale } from "@/lib/locale";

export type HouseNotice = {
  id: string;
  message: string;
};

const hoursNotice: HouseNotice[] = [{ id: "boutique-hours", message: site.announcement }];

export function useNotices() {
  const { locale } = useLocale();
  const query = useQuery({
    queryKey: ["announcements", locale],
    queryFn: async (): Promise<HouseNotice[]> => {
      const response = await fetch(`/api/v1/announcements?lang=${locale}`);
      if (!response.ok) throw new Error("notices unavailable");
      const body = (await response.json()) as { announcements: HouseNotice[] };
      return body.announcements;
    },
    placeholderData: hoursNotice,
    retry: 1,
    staleTime: 0,
    refetchOnMount: "always",
  });
  return query.data ?? hoursNotice;
}
