import { site, usableFittingRoom } from "@/data/site";
import { useSiteLine } from "@/hooks/useSiteLine";

export function useFittingRoom() {
  return useSiteLine("fittingroom", site.fittingRoom, usableFittingRoom);
}
