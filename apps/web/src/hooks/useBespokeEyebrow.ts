import { site, usableBespokeEyebrow } from "@/data/site";
import { useSiteLine } from "@/hooks/useSiteLine";

export function useBespokeEyebrow() {
  return useSiteLine("bespokeeyebrow", site.bespokeEyebrow, usableBespokeEyebrow);
}
