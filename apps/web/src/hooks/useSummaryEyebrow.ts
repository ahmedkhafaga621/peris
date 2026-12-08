import { site, usableSummaryEyebrow } from "@/data/site";
import { useSiteLine } from "@/hooks/useSiteLine";

export function useSummaryEyebrow() {
  return useSiteLine("summaryeyebrow", site.summaryEyebrow, usableSummaryEyebrow);
}
