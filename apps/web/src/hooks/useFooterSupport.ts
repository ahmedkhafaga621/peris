import { site, usableFooterSupport } from "@/data/site";
import { useSiteLine } from "@/hooks/useSiteLine";

export function useFooterSupport() {
  return useSiteLine("footsupport", site.footerSupport, usableFooterSupport);
}
