import { site, usableFooterEmail } from "@/data/site";
import { useSiteLine } from "@/hooks/useSiteLine";

export function useFooterEmail() {
  return useSiteLine("footemail", site.footerEmail, usableFooterEmail);
}
