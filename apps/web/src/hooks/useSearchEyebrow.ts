import { site, usableSearchEyebrow } from "@/data/site";
import { useSiteLine } from "@/hooks/useSiteLine";

export function useSearchEyebrow() {
  return useSiteLine("searcheyebrow", site.searchEyebrow, usableSearchEyebrow);
}
