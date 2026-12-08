import { site, usableSizeGuideBanner } from "@/data/site";
import { useSiteLine } from "@/hooks/useSiteLine";

export function useSizeGuideBanner() {
  return useSiteLine("sizeguidebanner", site.sizeGuideBanner, usableSizeGuideBanner);
}
