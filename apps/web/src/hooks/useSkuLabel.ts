import { site, usableSkuLabel } from "@/data/site";
import { useSiteLine } from "@/hooks/useSiteLine";

export function useSkuLabel() {
  return useSiteLine("skulabel", site.skuLabel, usableSkuLabel);
}
