import { site, usableReadStory } from "@/data/site";
import { useSiteLine } from "@/hooks/useSiteLine";

export function useReadStory() {
  return useSiteLine("readstory", site.readStory, usableReadStory);
}
