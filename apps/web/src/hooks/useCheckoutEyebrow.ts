import { site, usableCheckoutEyebrow } from "@/data/site";
import { useSiteLine } from "@/hooks/useSiteLine";

export function useCheckoutEyebrow() {
  return useSiteLine("checkouteyebrow", site.checkoutEyebrow, usableCheckoutEyebrow);
}
