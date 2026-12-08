import { site, usableSocial } from "@/data/site";
import { useSiteLine } from "@/hooks/useSiteLine";

export function useSocial() {
  return useSiteLine("social", site.social, usableSocial);
}
