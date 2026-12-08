import { site, usableAbode } from "@/data/site";
import { useSiteLine } from "@/hooks/useSiteLine";

export function useAbode() {
  return useSiteLine("abode", site.abode, usableAbode);
}
