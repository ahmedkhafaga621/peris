import { site, usableCraftsmanship } from "@/data/site";
import { useSiteLine } from "@/hooks/useSiteLine";

export function useCraftsmanship() {
  return useSiteLine("craftsmanship", site.craftsmanship, usableCraftsmanship);
}
