import { site, usableCorrespondence } from "@/data/site";
import { useSiteLine } from "@/hooks/useSiteLine";

export function useCorrespondence() {
  return useSiteLine("correspondence", site.correspondence, usableCorrespondence);
}
