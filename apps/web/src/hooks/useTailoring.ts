import { site, usableTailoring } from "@/data/site";
import { useSiteLine } from "@/hooks/useSiteLine";

export function useTailoring() {
  return useSiteLine("tailoring", site.tailoring, usableTailoring);
}
