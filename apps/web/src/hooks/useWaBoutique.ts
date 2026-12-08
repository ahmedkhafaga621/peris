import { site, usableWaBoutique } from "@/data/site";
import { useSiteLine } from "@/hooks/useSiteLine";

export function useWaBoutique() {
  return useSiteLine("waboutique", site.waBoutique, usableWaBoutique);
}
