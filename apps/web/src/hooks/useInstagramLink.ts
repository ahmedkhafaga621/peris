import { site, usableInstagramLink } from "@/data/site";
import { useSiteLine } from "@/hooks/useSiteLine";

export function useInstagramLink() {
  return useSiteLine("instagramlink", site.instagramLink, usableInstagramLink);
}
