import { site, usableSketch } from "@/data/site";
import { useSiteLine } from "@/hooks/useSiteLine";

export function useSketch() {
  return useSiteLine("sketch", site.sketch, usableSketch);
}
