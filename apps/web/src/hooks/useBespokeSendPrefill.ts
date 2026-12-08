import { site, usableBespokeSendPrefill } from "@/data/site";
import { useSiteLine } from "@/hooks/useSiteLine";

export function useBespokeSendPrefill() {
  return useSiteLine("bespokesendprefill", site.bespokeSendPrefill, usableBespokeSendPrefill);
}
