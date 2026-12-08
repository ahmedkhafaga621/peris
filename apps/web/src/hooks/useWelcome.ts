import { contactWelcome, usableWelcome } from "@/data/site";
import { useSiteLine } from "@/hooks/useSiteLine";

export function useWelcome() {
  return useSiteLine("welcome", contactWelcome, usableWelcome);
}
