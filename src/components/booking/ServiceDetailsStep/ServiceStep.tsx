"use client";

import { ACIssueDetails } from "@/components/services/ACService/BookingForm/ACIssueDetails";
import { ApplianceFormContext } from "@/components/services/ApplianceService/BookingForm/ApplianceFormContext";
import { ApplianceIssueDetails } from "@/components/services/ApplianceService/BookingForm/ApplianceIssueDetails";
import { CleaningFormContext } from "@/components/services/Cleaning/BookingForm/CleaningFormContext";
import { CleaningIssueDetails } from "@/components/services/Cleaning/BookingForm/CleaningIssueDetails";
import { PestFormContext } from "@/components/services/PestControl/BookingForm/PestFormContext";
import { PestIssueDetails } from "@/components/services/PestControl/BookingForm/PestIssueDetails";
import { APPLIANCE_CONFIGS, CLEANING_CONFIGS, PEST_CONFIGS } from "@/components/services/serviceConfigs";
import type { ServiceKind } from "@/lib/services/serviceKind";
import type { ServiceDetailsStepProps } from "../BookingForm/BookingForm";
import { GeneralIssueDetails } from "./GeneralIssueDetails";

// The questions for every service but the refrigerator, loaded when needed.
export function ServiceStep({ kind, ...step }: ServiceDetailsStepProps & { kind: ServiceKind | null }) {
  if (kind === "ac") return <ACIssueDetails {...step} />;
  const appliance = kind && APPLIANCE_CONFIGS[kind];
  if (appliance) return <ApplianceFormContext.Provider value={appliance.form}><ApplianceIssueDetails {...step} /></ApplianceFormContext.Provider>;
  const pest = kind && PEST_CONFIGS[kind];
  if (pest) return <PestFormContext.Provider value={pest.form}><PestIssueDetails {...step} /></PestFormContext.Provider>;
  const cleaning = kind && CLEANING_CONFIGS[kind];
  if (cleaning) return <CleaningFormContext.Provider value={cleaning.form}><CleaningIssueDetails {...step} /></CleaningFormContext.Provider>;
  return <GeneralIssueDetails {...step} />;
}
