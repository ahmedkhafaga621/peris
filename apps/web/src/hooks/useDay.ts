import { site, usableDay } from "@/data/site";
import { useSiteLine } from "@/hooks/useSiteLine";

export function useDay() {
  return useSiteLine("day", site.day, usableDay);
}
