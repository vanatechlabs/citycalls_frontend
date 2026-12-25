import type { Metadata } from "next";
import { RefrigeratorServiceView } from "@/components/services/RefrigeratorService/RefrigeratorServiceView/RefrigeratorServiceView";
import { ServiceJsonLd } from "@/components/seo/ServiceJsonLd";
import { fetchCityCards } from "@/lib/api/cityCards";
import { fetchPageBackground } from "@/lib/api/pageBackgrounds";
import { fetchPublicServicePage } from "@/lib/api/servicePages";
import { serviceMetadata } from "@/lib/seo/servicePageSeo";
import { redirectIfMoved } from "@/lib/services/serviceMenu";

const SLUG = "refrigerator-service";
const PATH = `/services/${SLUG}`;

// Used when the page can't be loaded from Admin → Pages.
const FALLBACK = {
  serviceName: "Refrigerator Service",
  heroTitle: "Refrigerator Repair & Service in Ghaziabad",
  heroDescription: "Book refrigerator repair, gas refill and servicing at your doorstep in Ghaziabad with CityCalls' verified technicians.",
};

export async function generateMetadata(): Promise<Metadata> {
  return serviceMetadata(SLUG, (await fetchPublicServicePage(SLUG)) ?? FALLBACK);
}

export default async function RefrigeratorServicePage() {
  await redirectIfMoved(SLUG);
  const [content, background, cityCards] = await Promise.all([
    fetchPublicServicePage(SLUG),
    fetchPageBackground(PATH),
    fetchCityCards(PATH),
  ]);
  return (
    <>
      <ServiceJsonLd slug={SLUG} page={content ?? FALLBACK} />
      <RefrigeratorServiceView content={content} background={background} cityCards={cityCards} />
    </>
  );
}
