import { site, usableViewEdit } from "@/data/site";
import { useSiteLine } from "@/hooks/useSiteLine";

export function useViewEdit() {
  return useSiteLine("viewedit", site.viewEdit, usableViewEdit);
}
