import { site, usableCheckoutPrefill } from "@/data/site";
import { useSiteLine } from "@/hooks/useSiteLine";

export function useCheckoutPrefill() {
  return useSiteLine("checkoutprefill", site.checkoutPrefill, usableCheckoutPrefill);
}
