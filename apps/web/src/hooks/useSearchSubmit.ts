import { site, usableSearchSubmit } from "@/data/site";
import { useSiteLine } from "@/hooks/useSiteLine";

export function useSearchSubmit() {
  return useSiteLine("searchsubmit", site.searchSubmit, usableSearchSubmit);
}
