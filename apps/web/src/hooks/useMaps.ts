import { site, usableMaps } from "@/data/site";
import { useSiteLine } from "@/hooks/useSiteLine";

export function useMaps() {
  return useSiteLine("maps", site.maps, usableMaps);
}
