import { site, usableTellBoutique } from "@/data/site";
import { useSiteLine } from "@/hooks/useSiteLine";

export function useTellBoutique() {
  return useSiteLine("tellboutique", site.tellBoutique, usableTellBoutique);
}
