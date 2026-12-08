import { site, usableFacebook } from "@/data/site";
import { useSiteLine } from "@/hooks/useSiteLine";

export function useFacebook() {
  return useSiteLine("facebook", site.facebook, usableFacebook);
}
