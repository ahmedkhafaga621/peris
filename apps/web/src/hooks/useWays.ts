import { site, usableWays } from "@/data/site";
import { useSiteLine } from "@/hooks/useSiteLine";

export function useWays() {
  return useSiteLine("ways", site.ways, usableWays);
}
