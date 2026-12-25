import type { Metadata } from "next";

import { ServiceJsonLd } from "@/components/seo/ServiceJsonLd";
import { fetchPageBackground } from "@/lib/api/pageBackgrounds";
import { fetchPublicServicePage } from "@/lib/api/servicePages";
import { serviceMetadata } from "@/lib/seo/servicePageSeo";
import { redirectIfMoved } from "@/lib/services/serviceMenu";
import { CleaningServiceView } from "./CleaningServiceView/CleaningServiceView";
import type { CleaningServiceConfig } from "./types";

// Shared by every app/(site)/services/<cleaning-service>/page.tsx route: CMS
// content (Admin → Pages) if it exists, else the service's local copy, plus
// the SEO entry from Admin → SEO Manager and the Background Section hero.

export async function cleaningServiceMetadata(config: CleaningServiceConfig): Promise<Metadata> {
  return serviceMetadata(config.slug, (await fetchPublicServicePage(config.slug)) ?? config.pageContent);
}

export async function CleaningServicePage({ config }: { config: CleaningServiceConfig }) {
  await redirectIfMoved(config.slug);
  const [content, background] = await Promise.all([
    fetchPublicServicePage(config.slug),
    fetchPageBackground(`/services/${config.slug}`),
  ]);
  return (
    <>
      <ServiceJsonLd slug={config.slug} page={content ?? config.pageContent} />
      <CleaningServiceView config={config} content={content} background={background} />
    </>
  );
}
