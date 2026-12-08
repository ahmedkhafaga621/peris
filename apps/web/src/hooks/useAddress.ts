import { site } from "@/data/site";
import { useSiteLine } from "@/hooks/useSiteLine";

function usableAddress(line: string) {
  return line.trim().length >= 8;
}

export function useAddress() {
  return useSiteLine("address", site.address, usableAddress);
}
