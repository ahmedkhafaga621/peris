import { site, usablePolicyEyebrow } from "@/data/site";
import { useSiteLine } from "@/hooks/useSiteLine";

export function usePolicyEyebrow() {
  return useSiteLine("policyeyebrow", site.policyEyebrow, usablePolicyEyebrow);
}
