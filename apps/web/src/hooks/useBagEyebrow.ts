import { site, usableBagEyebrow } from "@/data/site";
import { useSiteLine } from "@/hooks/useSiteLine";

export function useBagEyebrow() {
  return useSiteLine("bageyebrow", site.bagEyebrow, usableBagEyebrow);
}
