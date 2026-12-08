import { site, usableCommission } from "@/data/site";
import { useSiteLine } from "@/hooks/useSiteLine";

export function useCommission() {
  return useSiteLine("commission", site.commission, usableCommission);
}
