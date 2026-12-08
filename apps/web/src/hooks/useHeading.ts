import { site, usableHeading } from "@/data/site";
import { useSiteLine } from "@/hooks/useSiteLine";

export function useHeading() {
  return useSiteLine("heading", site.heading, usableHeading);
}
