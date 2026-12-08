import { site, usableShopEyebrow } from "@/data/site";
import { useSiteLine } from "@/hooks/useSiteLine";

export function useShopEyebrow() {
  return useSiteLine("shopeyebrow", site.shopEyebrow, usableShopEyebrow);
}
