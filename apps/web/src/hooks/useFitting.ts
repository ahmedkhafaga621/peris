import { site, usableFitting } from "@/data/site";
import { useSiteLine } from "@/hooks/useSiteLine";

export function useFitting() {
  return useSiteLine("fitting", site.fitting, usableFitting);
}
