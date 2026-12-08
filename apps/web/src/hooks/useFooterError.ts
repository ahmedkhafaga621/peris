import { site, usableFooterError } from "@/data/site";
import { useSiteLine } from "@/hooks/useSiteLine";

export function useFooterError() {
  return useSiteLine("footerr", site.footerError, usableFooterError);
}
