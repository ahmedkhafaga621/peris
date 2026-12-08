import { site, usableHeroAlt } from "@/data/site";
import { useSiteLine } from "@/hooks/useSiteLine";

export function useHeroAlt() {
  return useSiteLine("heroalt", site.heroAlt, usableHeroAlt);
}
