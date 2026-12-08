import { site, usableDebut } from "@/data/site";
import { useSiteLine } from "@/hooks/useSiteLine";

export function useDebut() {
  return useSiteLine("debut", site.debut, usableDebut);
}
