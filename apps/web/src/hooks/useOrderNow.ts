import { site, usableOrderNow } from "@/data/site";
import { useSiteLine } from "@/hooks/useSiteLine";

export function useOrderNow() {
  return useSiteLine("ordernow", site.orderNow, usableOrderNow);
}
