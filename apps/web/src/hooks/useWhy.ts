import { site, usableWhy } from "@/data/site";
import { useSiteLine } from "@/hooks/useSiteLine";

export function useWhy() {
  return useSiteLine("why", site.why, usableWhy);
}
