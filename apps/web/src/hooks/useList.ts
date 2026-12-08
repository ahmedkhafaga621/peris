import { site, usableList } from "@/data/site";
import { useSiteLine } from "@/hooks/useSiteLine";

export function useList() {
  return useSiteLine("list", site.list, usableList);
}
