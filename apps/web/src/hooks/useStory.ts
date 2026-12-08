import { aboutCopy, usableStory } from "@/data/site";
import { useSiteLine } from "@/hooks/useSiteLine";

export function useStory() {
  return useSiteLine("story", aboutCopy, usableStory);
}
