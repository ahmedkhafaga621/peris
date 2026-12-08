import { site, usableReasonIndex } from "@/data/site";
import { useSiteLine } from "@/hooks/useSiteLine";

type ReasonSlot = 1 | 2 | 3;

const fallbacks: Record<ReasonSlot, string> = {
  1: site.reasonIndex1,
  2: site.reasonIndex2,
  3: site.reasonIndex3,
};

export function useReasonIndex(slot: ReasonSlot) {
  return useSiteLine(`reasonidx${slot}`, fallbacks[slot], usableReasonIndex);
}
