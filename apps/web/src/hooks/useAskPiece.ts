import { site, usableAskPiece } from "@/data/site";
import { useSiteLine } from "@/hooks/useSiteLine";

export function useAskPiece() {
  return useSiteLine("askpiece", site.askPiece, usableAskPiece);
}
