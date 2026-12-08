import { site, usableSellers } from "@/data/site";
import { useSiteLine } from "@/hooks/useSiteLine";

export function useSellers() {
  return useSiteLine("sellers", site.sellers, usableSellers);
}
