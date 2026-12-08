import { site, usableSearchPieces } from "@/data/site";
import { useSiteLine } from "@/hooks/useSiteLine";

export function useSearchPieces() {
  return useSiteLine("searchpieces", site.searchPieces, usableSearchPieces);
}
