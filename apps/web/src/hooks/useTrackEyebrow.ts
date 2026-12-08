import { site, usableTrackEyebrow } from "@/data/site";
import { useSiteLine } from "@/hooks/useSiteLine";

export function useTrackEyebrow() {
  return useSiteLine("trackeyebrow", site.trackEyebrow, usableTrackEyebrow);
}
