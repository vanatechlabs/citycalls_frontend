import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { allServices, findService } from "@/data/services";
import { CityCards } from "@/components/location/CityCards";
import { ServiceDetail } from "@/components/services/ServiceDetail/ServiceDetail";
import { ACServiceView } from "@/components/services/ACService/ACServiceView/ACServiceView";
import { ApplianceServiceView } from "@/components/services/ApplianceService/ApplianceServiceView/ApplianceServiceView";
import { CleaningServiceView } from "@/components/services/Cleaning/CleaningServiceView/CleaningServiceView";
import { PestControlServiceView } from "@/components/services/PestControl/PestControlServiceView/PestControlServiceView";
import { RefrigeratorServiceView } from "@/components/services/RefrigeratorService/RefrigeratorServiceView/RefrigeratorServiceView";
import { APPLIANCE_CONFIGS, CLEANING_CONFIGS, PEST_CONFIGS } from "@/components/services/serviceConfigs";
import { SeoJsonLd } from "@/components/seo/SeoJsonLd";
import { ServiceJsonLd } from "@/components/seo/ServiceJsonLd";
import { fetchCityCards, type CityCardsSection } from "@/lib/api/cityCards";
import { fetchPageBackground, type PublicPageBackground } from "@/lib/api/pageBackgrounds";
import { fetchPublicServicePage, type PublicServicePage } from "@/lib/api/servicePages";
import { buildMetadata } from "@/lib/seo/seoMetadata";
import { serviceMetadata } from "@/lib/seo/servicePageSeo";
import { serviceKind } from "@/lib/services/serviceKind";

type Props = { params: Promise<{ slug: string }> };

// These have dedicated routes (app/(site)/services/<slug>/) and service
// folders under components/services/ — don't pre-render them here too.
const DEDICATED_SERVICE_ROUTES = [
  "refrigerator-service",
  "ac-service",
  "washing-machine-services",
  "television-repair-services",
  "microwave-oven-services",
  "geyser-repair-services",
  "chimney-repair-services",
  "general-pest-control",
  "termite-control",
  "cockroach-control",
  "mosquito-control",
  "bed-bug-treatment",
  "sofa-shampooing",
  "sofa-dry-cleaning",
  "carpet-cleaning",
  "mattress-cleaning",
  "home-cleaning",
  "kitchen-cleaning",
  "bathroom-cleaning",
];

export function generateStaticParams() {
  return allServices
    .filter((s) => !DEDICATED_SERVICE_ROUTES.includes(s.slug))
    .map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const managedPage = await fetchPublicServicePage(slug);
  if (managedPage) return serviceMetadata(slug, managedPage);
  const service = findService(slug);
  if (!service) return {};
  return buildMetadata(`/services/${slug}`, { title: `${service.name} in Ghaziabad | CityCalls`, description: service.short });
}

interface ManagedPageProps {
  slug: string;
  content: PublicServicePage;
  background: PublicPageBackground | null;
  cityCards: CityCardsSection | null;
}

// A page from Admin → Pages at an address of its own (e.g.
// /services/ac-repair-in-delhi-ncr), in the design of the service it is for.
function ManagedServicePage({ slug, content, background, cityCards }: ManagedPageProps) {
  const kind = serviceKind(slug, content.serviceName);
  if (kind === "ac") return <ACServiceView slug={slug} content={content} background={background} cityCards={cityCards} />;
  const appliance = kind && APPLIANCE_CONFIGS[kind];
  if (appliance) return <ApplianceServiceView config={{ ...appliance, slug }} content={content} background={background} cityCards={cityCards} />;
  const pest = kind && PEST_CONFIGS[kind];
  if (pest) return <PestControlServiceView config={{ ...pest, slug }} content={content} background={background} />;
  const cleaning = kind && CLEANING_CONFIGS[kind];
  if (cleaning) return <CleaningServiceView config={{ ...cleaning, slug }} content={content} background={background} />;
  return <RefrigeratorServiceView slug={slug} content={content} background={background} cityCards={cityCards} />;
}

export default async function ServiceDetailPage({ params }: Props) {
  const { slug } = await params;
  const path = `/services/${slug}`;
  const [managedPage, background, cityCards] = await Promise.all([
    fetchPublicServicePage(slug),
    fetchPageBackground(path),
    fetchCityCards(path),
  ]);
  if (managedPage) {
    return (
      <>
        <ServiceJsonLd slug={slug} page={managedPage} />
        <ManagedServicePage slug={slug} content={managedPage} background={background} cityCards={cityCards} />
      </>
    );
  }
  if (!findService(slug)) notFound();
  return (
    <>
      <SeoJsonLd path={path} />
      <ServiceDetail slug={slug} background={background} />
      {cityCards && <CityCards section={cityCards} />}
    </>
  );
}
