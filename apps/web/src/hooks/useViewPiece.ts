import { site, usableViewPiece } from "@/data/site";
import { useSiteLine } from "@/hooks/useSiteLine";

export function useViewPiece() {
  return useSiteLine("viewpiece", site.viewPiece, usableViewPiece);
}
