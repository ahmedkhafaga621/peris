import { site, usableEmailError } from "@/data/site";
import { useSiteLine } from "@/hooks/useSiteLine";

export function useEmailError() {
  return useSiteLine("emailerr", site.emailError, usableEmailError);
}
