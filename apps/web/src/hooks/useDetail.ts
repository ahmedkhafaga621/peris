import { site, usableDetail } from "@/data/site";
import { useSiteLine } from "@/hooks/useSiteLine";

export function useDetail() {
  return useSiteLine("detail", site.detail, usableDetail);
}
