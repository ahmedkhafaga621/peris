import { site, usableFooterSubscribe } from "@/data/site";
import { useSiteLine } from "@/hooks/useSiteLine";

export function useFooterSubscribe() {
  return useSiteLine("footsub", site.footerSubscribe, usableFooterSubscribe);
}
