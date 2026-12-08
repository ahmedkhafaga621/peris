import { site, usableCity } from "@/data/site";
import { useSiteLine } from "@/hooks/useSiteLine";

export function useCity() {
  return useSiteLine("city", site.city, usableCity);
}
