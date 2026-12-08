import { site, usableFooter } from "@/data/site";
import { useSiteLine } from "@/hooks/useSiteLine";

export function useFooter() {
  return useSiteLine("footer", site.footer, usableFooter);
}
