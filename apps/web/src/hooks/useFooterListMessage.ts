import { site, usableFooterListMessage } from "@/data/site";
import { useSiteLine } from "@/hooks/useSiteLine";

export function useFooterListMessage() {
  return useSiteLine("footlist", site.footerListMessage, usableFooterListMessage);
}
