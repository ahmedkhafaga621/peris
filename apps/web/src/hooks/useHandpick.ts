import { site, usableHandpick } from "@/data/site";
import { useSiteLine } from "@/hooks/useSiteLine";

export function useHandpick() {
  return useSiteLine("handpick", site.handpick, usableHandpick);
}
