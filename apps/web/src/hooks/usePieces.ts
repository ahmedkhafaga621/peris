import { site, usablePieces } from "@/data/site";
import { useSiteLine } from "@/hooks/useSiteLine";

export function usePieces() {
  return useSiteLine("pieces", site.pieces, usablePieces);
}
