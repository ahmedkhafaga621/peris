import { site, usableExploreCta } from "@/data/site";
import { useSiteLine } from "@/hooks/useSiteLine";

export function useExploreCta() {
  return useSiteLine("explorecta", site.exploreCta, usableExploreCta);
}
