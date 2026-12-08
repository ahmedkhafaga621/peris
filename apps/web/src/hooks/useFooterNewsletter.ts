import { site, usableFooterNewsletter } from "@/data/site";
import { useSiteLine } from "@/hooks/useSiteLine";

export function useFooterNewsletter() {
  return useSiteLine("footnews", site.footerNewsletter, usableFooterNewsletter);
}
