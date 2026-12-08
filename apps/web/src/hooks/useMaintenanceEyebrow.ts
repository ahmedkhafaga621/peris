import { site, usableMaintenanceEyebrow } from "@/data/site";
import { useSiteLine } from "@/hooks/useSiteLine";

export function useMaintenanceEyebrow() {
  return useSiteLine("maintenanceeyebrow", site.maintenanceEyebrow, usableMaintenanceEyebrow);
}
