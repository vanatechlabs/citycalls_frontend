import type { ApplianceServiceConfig } from "@/components/services/ApplianceService/types";
import { roFormOptions } from "./content/formOptions";
import { roPageContent } from "./content/pageContent";
import { roSidebarContent } from "./content/sidebarContent";

// /services/ro-repair-service
export const roServiceConfig: ApplianceServiceConfig = {
  slug: "ro-repair-service",
  pageContent: roPageContent,
  sidebarContent: roSidebarContent,
  form: roFormOptions,
  brandsTitle: "RO Water Purifier Brands",
  showcaseBrands: ["Kent", "Aquaguard", "Pureit", "Livpure", "AO Smith", "Havells", "Blue Star", "LG", "Tata Swach", "Aquasure"],
  brandIcon: "droplets",
};
