import { site, usableEmailLabel } from "@/data/site";
import { useSiteLine } from "@/hooks/useSiteLine";

export function useEmailLabel() {
  return useSiteLine("emaillabel", site.emailLabel, usableEmailLabel);
}
