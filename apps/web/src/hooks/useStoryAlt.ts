import { site, usableStoryAlt } from "@/data/site";
import { useSiteLine } from "@/hooks/useSiteLine";

export function useStoryAlt() {
  return useSiteLine("storyalt", site.storyAlt, usableStoryAlt);
}
