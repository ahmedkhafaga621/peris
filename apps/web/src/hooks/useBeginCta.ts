import { site, usableBeginCta } from "@/data/site";
import { useSiteLine } from "@/hooks/useSiteLine";

export function useBeginCta() {
  return useSiteLine("begincta", site.beginCta, usableBeginCta);
}
