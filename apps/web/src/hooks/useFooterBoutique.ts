import { site, usableFooterBoutique } from "@/data/site";
import { useSiteLine } from "@/hooks/useSiteLine";

export function useFooterBoutique() {
  return useSiteLine("footboutique", site.footerBoutique, usableFooterBoutique);
}
