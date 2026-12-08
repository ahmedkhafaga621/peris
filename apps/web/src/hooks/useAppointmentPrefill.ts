import { site, usableAppointmentPrefill } from "@/data/site";
import { useSiteLine } from "@/hooks/useSiteLine";

export function useAppointmentPrefill() {
  return useSiteLine("appointmentprefill", site.appointmentPrefill, usableAppointmentPrefill);
}
