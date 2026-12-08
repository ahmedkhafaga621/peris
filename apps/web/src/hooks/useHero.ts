import { site, usableHero } from "@/data/site";
import { useSiteLine } from "@/hooks/useSiteLine";

export function useHero() {
  return useSiteLine("hero", site.hero, usableHero);
}
