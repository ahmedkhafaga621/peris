import { site, usablePolicyBanner } from "@/data/site";
import { useSiteLine } from "@/hooks/useSiteLine";

export function usePolicyBanner() {
  return useSiteLine("policybanner", site.policyBanner, usablePolicyBanner);
}
