import { site, usableFollow } from "@/data/site";
import { useSiteLine } from "@/hooks/useSiteLine";

export function useFollow() {
  return useSiteLine("follow", site.follow, usableFollow);
}
