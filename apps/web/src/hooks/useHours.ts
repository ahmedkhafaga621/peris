import { site } from "@/data/site";
import { useSiteLine } from "@/hooks/useSiteLine";

function usableHours(line: string) {
  return line.trim().length >= 8;
}

export function useHours() {
  return useSiteLine("hours", site.hours, usableHours);
}
