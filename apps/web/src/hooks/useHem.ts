import { site, usableHem } from "@/data/site";
import { useSiteLine } from "@/hooks/useSiteLine";

export function useHem() {
  return useSiteLine("hem", site.hem, usableHem);
}
