import { site, usableSearchIcon } from "@/data/site";
import { useSiteLine } from "@/hooks/useSiteLine";

export function useSearchIcon() {
  return useSiteLine("searchicon", site.searchIcon, usableSearchIcon);
}
