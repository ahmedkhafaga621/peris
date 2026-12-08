import { site, usablePremium } from "@/data/site";
import { useSiteLine } from "@/hooks/useSiteLine";

export function usePremium() {
  return useSiteLine("premium", site.premium, usablePremium);
}
