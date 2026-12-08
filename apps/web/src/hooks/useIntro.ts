import { homeIntro, usableIntro } from "@/data/site";
import { useSiteLine } from "@/hooks/useSiteLine";

export function useIntro() {
  return useSiteLine("intro", homeIntro, usableIntro);
}
