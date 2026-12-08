import { site, usableSearchHouse } from "@/data/site";
import { useSiteLine } from "@/hooks/useSiteLine";

export function useSearchHouse() {
  return useSiteLine("searchhouse", site.searchHouse, usableSearchHouse);
}
