import { site, usableParent } from "@/data/site";
import { useSiteLine } from "@/hooks/useSiteLine";

export function useParent() {
  return useSiteLine("parent", site.parent, usableParent);
}
