import { site, usableNotes } from "@/data/site";
import { useSiteLine } from "@/hooks/useSiteLine";

export function useNotes() {
  return useSiteLine("notes", site.notes, usableNotes);
}
