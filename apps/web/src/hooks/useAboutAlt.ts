import { site, usableAboutAlt } from "@/data/site";
import { useSiteLine } from "@/hooks/useSiteLine";

export function useAboutAlt() {
  return useSiteLine("aboutalt", site.aboutAlt, usableAboutAlt);
}
