import type { ServiceKind } from "@/lib/services/serviceKind";
import { acSidebarContent } from "./ACService/content/acSidebarContent";
import type { ApplianceServiceConfig } from "./ApplianceService/types";
import { chimneyServiceConfig } from "./ChimneyService/chimneyService.config";
import { bathroomCleaningConfig, homeCleaningConfig, kitchenCleaningConfig } from "./Cleaning/configs/homeCleaning";
import { carpetCleaningConfig, mattressCleaningConfig, sofaDryCleaningConfig, sofaShampooingConfig } from "./Cleaning/configs/sofaCleaning";
import type { CleaningServiceConfig } from "./Cleaning/types";
import { geyserServiceConfig } from "./GeyserService/geyserService.config";
import { microwaveServiceConfig } from "./MicrowaveService/microwaveService.config";
import { bedBugTreatmentConfig } from "./PestControl/BedBugTreatment/bedBugTreatment.config";
import { cockroachControlConfig } from "./PestControl/CockroachControl/cockroachControl.config";
import { generalPestControlConfig } from "./PestControl/GeneralPestControl/generalPestControl.config";
import { mosquitoControlConfig } from "./PestControl/MosquitoControl/mosquitoControl.config";
import { termiteControlConfig } from "./PestControl/TermiteControl/termiteControl.config";
import type { PestServiceConfig } from "./PestControl/types";
import { generalSidebarContent, refrigeratorSidebarContent } from "./RefrigeratorService/content/sidebarContent";
import type { ServiceSidebarContent } from "./RefrigeratorService/ServiceSidebar/ServiceSidebar";
import { roServiceConfig } from "./ROService/roService.config";
import { televisionServiceConfig } from "./TelevisionService/televisionService.config";
import { washingMachineServiceConfig } from "./WashingMachineService/washingMachineService.config";

// Each service's own copy and booking questions, by kind. AC and refrigerator
// have their own components instead of a config.
export const APPLIANCE_CONFIGS: Partial<Record<ServiceKind, ApplianceServiceConfig>> = {
  "washing-machine": washingMachineServiceConfig,
  television: televisionServiceConfig,
  microwave: microwaveServiceConfig,
  geyser: geyserServiceConfig,
  chimney: chimneyServiceConfig,
  ro: roServiceConfig,
};

export const PEST_CONFIGS: Partial<Record<ServiceKind, PestServiceConfig>> = {
  pest: generalPestControlConfig,
  termite: termiteControlConfig,
  cockroach: cockroachControlConfig,
  mosquito: mosquitoControlConfig,
  "bed-bug": bedBugTreatmentConfig,
};

export const CLEANING_CONFIGS: Partial<Record<ServiceKind, CleaningServiceConfig>> = {
  "home-cleaning": homeCleaningConfig,
  kitchen: kitchenCleaningConfig,
  bathroom: bathroomCleaningConfig,
  sofa: sofaShampooingConfig,
  "sofa-dry": sofaDryCleaningConfig,
  carpet: carpetCleaningConfig,
  mattress: mattressCleaningConfig,
};

// What its page shows beside the booking form, FAQs included.
export function sidebarContentFor(kind: ServiceKind | null): ServiceSidebarContent {
  if (kind === "ac") return acSidebarContent;
  if (kind === "refrigerator") return refrigeratorSidebarContent;
  const config = kind && (APPLIANCE_CONFIGS[kind] ?? PEST_CONFIGS[kind] ?? CLEANING_CONFIGS[kind]);
  return config ? config.sidebarContent : generalSidebarContent;
}
