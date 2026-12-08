import { site, usableOrderPrefill } from "@/data/site";
import { useSiteLine } from "@/hooks/useSiteLine";

export function useOrderPrefill() {
  return useSiteLine("orderprefill", site.orderPrefill, usableOrderPrefill);
}
