import type { Metadata } from "next";

import { ACServiceView } from "@/components/services/ACService/ACServiceView/ACServiceView";
import { acServicePageContent } from "@/components/services/ACService/content/acServicePageContent";
import { ServiceJsonLd } from "@/components/seo/ServiceJsonLd";
import { fetchCityCards } from "@/lib/api/cityCards";
import { fetchPageBackground } from "@/lib/api/pageBackgrounds";
import { fetchPublicServicePage } from "@/lib/api/servicePages";
import { serviceMetadata } from "@/lib/seo/servicePageSeo";
import { redirectIfMoved } from "@/lib/services/serviceMenu";

const SLUG = "ac-service";
const PATH = `/services/${SLUG}`;

export async function generateMetadata(): Promise<Metadata> {
  return serviceMetadata(SLUG, (await fetchPublicServicePage(SLUG)) ?? acServicePageContent);
}

export default async function ACServicePage() {
  await redirectIfMoved(SLUG);
  const [content, background, cityCards] = await Promise.all([
    fetchPublicServicePage(SLUG),
    fetchPageBackground(PATH),
    fetchCityCards(PATH),
  ]);
  return (
    <>
      <ServiceJsonLd slug={SLUG} page={content ?? acServicePageContent} />
      <ACServiceView content={content} background={background} cityCards={cityCards} />
    </>
  );
}
