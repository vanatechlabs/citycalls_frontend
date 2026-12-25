import type { Metadata } from "next";

import { ServiceJsonLd } from "@/components/seo/ServiceJsonLd";
import { fetchCityCards } from "@/lib/api/cityCards";
import { fetchPageBackground } from "@/lib/api/pageBackgrounds";
import { fetchPublicServicePage } from "@/lib/api/servicePages";
import { serviceMetadata } from "@/lib/seo/servicePageSeo";
import { redirectIfMoved } from "@/lib/services/serviceMenu";
import { ApplianceServiceView } from "./ApplianceServiceView/ApplianceServiceView";
import type { ApplianceServiceConfig } from "./types";

// Shared by every app/(site)/services/<appliance>/page.tsx route: CMS content
// (Admin → Pages) if it exists, else the service's local copy, plus the SEO
// entry from Admin → SEO Manager.

export async function applianceServiceMetadata(config: ApplianceServiceConfig): Promise<Metadata> {
  return serviceMetadata(config.slug, (await fetchPublicServicePage(config.slug)) ?? config.pageContent);
}

export async function ApplianceServicePage({ config }: { config: ApplianceServiceConfig }) {
  await redirectIfMoved(config.slug);
  const [content, background, cityCards] = await Promise.all([
    fetchPublicServicePage(config.slug),
    fetchPageBackground(`/services/${config.slug}`),
    fetchCityCards(`/services/${config.slug}`),
  ]);
  return (
    <>
      <ServiceJsonLd slug={config.slug} page={content ?? config.pageContent} />
      <ApplianceServiceView config={config} content={content} background={background} cityCards={cityCards} />
    </>
  );
}
