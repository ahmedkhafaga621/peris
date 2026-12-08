import { site, usableOrderHelpPrefill } from "@/data/site";
import { useSiteLine } from "@/hooks/useSiteLine";

export function useOrderHelpPrefill() {
  return useSiteLine("orderhelpprefill", site.orderHelpPrefill, usableOrderHelpPrefill);
}
