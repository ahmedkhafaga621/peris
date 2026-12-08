import { site, usableCollect } from "@/data/site";
import { useSiteLine } from "@/hooks/useSiteLine";

export function useCollect() {
  return useSiteLine("collect", site.collect, usableCollect);
}
