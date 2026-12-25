import type { Metadata } from "next";

import { ServiceJsonLd } from "@/components/seo/ServiceJsonLd";
import { fetchPageBackground } from "@/lib/api/pageBackgrounds";
import { fetchPublicServicePage } from "@/lib/api/servicePages";
import { serviceMetadata } from "@/lib/seo/servicePageSeo";
import { redirectIfMoved } from "@/lib/services/serviceMenu";
import { PestControlServiceView } from "./PestControlServiceView/PestControlServiceView";
import type { PestServiceConfig } from "./types";

// Shared by every app/(site)/services/<pest-service>/page.tsx route: CMS
// content (Admin → Pages) if it exists, else the service's local copy, plus
// the SEO entry from Admin → SEO Manager.

export async function pestServiceMetadata(config: PestServiceConfig): Promise<Metadata> {
  return serviceMetadata(config.slug, (await fetchPublicServicePage(config.slug)) ?? config.pageContent);
}

export async function PestControlServicePage({ config }: { config: PestServiceConfig }) {
  await redirectIfMoved(config.slug);
  const [content, background] = await Promise.all([
    fetchPublicServicePage(config.slug),
    fetchPageBackground(`/services/${config.slug}`),
  ]);
  return (
    <>
      <ServiceJsonLd slug={config.slug} page={content ?? config.pageContent} />
      <PestControlServiceView config={config} content={content} background={background} />
    </>
  );
}
