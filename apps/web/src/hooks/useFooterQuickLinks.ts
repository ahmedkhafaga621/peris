import { site, usableFooterQuickLinks } from "@/data/site";
import { useSiteLine } from "@/hooks/useSiteLine";

export function useFooterQuickLinks() {
  return useSiteLine("footquick", site.footerQuickLinks, usableFooterQuickLinks);
}
