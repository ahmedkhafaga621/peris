import { site, usableBespokePrefill } from "@/data/site";
import { useSiteLine } from "@/hooks/useSiteLine";

export function useBespokePrefill() {
  return useSiteLine("bespokeprefill", site.bespokePrefill, usableBespokePrefill);
}
