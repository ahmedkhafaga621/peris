import { site, usableReviewNote } from "@/data/site";
import { useSiteLine } from "@/hooks/useSiteLine";

export function useReviewNote() {
  return useSiteLine("reviewnote", site.reviewNote, usableReviewNote);
}
