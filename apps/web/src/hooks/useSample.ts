import { site, usableSample } from "@/data/site";
import { useSiteLine } from "@/hooks/useSiteLine";

export function useSample() {
  return useSiteLine("sample", site.sample, usableSample);
}
