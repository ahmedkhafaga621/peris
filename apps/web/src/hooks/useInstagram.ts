import { site, usableInstagram } from "@/data/site";
import { useSiteLine } from "@/hooks/useSiteLine";

export function useInstagram() {
  return useSiteLine("instagram", site.instagram, usableInstagram);
}
