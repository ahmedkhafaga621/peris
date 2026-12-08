import { site, usableSizeGuideEyebrow } from "@/data/site";
import { useSiteLine } from "@/hooks/useSiteLine";

export function useSizeGuideEyebrow() {
  return useSiteLine("sizeguideeyebrow", site.sizeGuideEyebrow, usableSizeGuideEyebrow);
}
