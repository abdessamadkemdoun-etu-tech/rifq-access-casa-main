import { Bus, Hand, HeartHandshake, Stethoscope, Users, type LucideIcon } from "lucide-react";

import type { Key } from "@/lib/rifq/i18n";
import type { ServiceId } from "@/lib/rifq/types";

export const SERVICES: { id: ServiceId; name: string; icon: LucideIcon; sum: Key }[] = [
  { id: "sign", name: "RIFQ Sign", icon: Hand, sum: "svc_sign_sum" },
  { id: "family", name: "RIFQ Family", icon: Users, sum: "svc_family_sum" },
  { id: "care", name: "RIFQ Care", icon: HeartHandshake, sum: "svc_care_sum" },
  { id: "health", name: "RIFQ Health", icon: Stethoscope, sum: "svc_health_sum" },
  { id: "transport", name: "RIFQ Transport", icon: Bus, sum: "svc_transport_sum" },
];

export const TRANSPORT_STEPS: Key[] = ["step_0", "step_1", "step_2", "step_3"];
