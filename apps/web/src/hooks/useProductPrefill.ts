import { site, usableProductPrefill } from "@/data/site";
import { useSiteLine } from "@/hooks/useSiteLine";

export function useProductPrefill() {
  return useSiteLine("productprefill", site.productPrefill, usableProductPrefill);
}
