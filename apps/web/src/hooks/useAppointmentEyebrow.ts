import { site, usableAppointmentEyebrow } from "@/data/site";
import { useSiteLine } from "@/hooks/useSiteLine";

export function useAppointmentEyebrow() {
  return useSiteLine("appointmenteyebrow", site.appointmentEyebrow, usableAppointmentEyebrow);
}
