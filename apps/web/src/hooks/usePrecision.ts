import { site, usablePrecision } from "@/data/site";
import { useSiteLine } from "@/hooks/useSiteLine";

export function usePrecision() {
  return useSiteLine("precision", site.precision, usablePrecision);
}
