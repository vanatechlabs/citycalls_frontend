import type { Metadata } from "next";
import { sidebarContentFor } from "@/components/services/serviceConfigs";
import type { PublicServicePage } from "@/lib/api/servicePages";
import { BUSINESS, breadcrumbSchema, faqSchema, type SchemaNode } from "@/lib/seo/schema";
import { SITE_URL, buildMetadata } from "@/lib/seo/seoMetadata";
import { servicePhoto } from "@/lib/seo/servicePhoto";
import { sharePhoto } from "@/lib/seo/sharePhoto";
import { serviceKind } from "@/lib/services/serviceKind";

// SEO of the /services/<slug> pages, under whatever is set in SEO Manager.

export type ServicePageSeo = Pick<PublicServicePage, "serviceName" | "heroTitle" | "heroDescription">;

const CITIES = ["Delhi", "Noida", "Greater Noida", "Ghaziabad", "Gurugram", "Faridabad"];
const oneLine = (text: string) => text.replace(/\s+/g, " ").trim();

export async function serviceMetadata(slug: string, page: ServicePageSeo): Promise<Metadata> {
  const path = `/services/${slug}`;
  return buildMetadata(path, { title: `${oneLine(page.heroTitle)} | CityCalls`, description: page.heroDescription }, sharePhoto(await servicePhoto(path)));
}

// What is offered, the FAQs beside the booking form, and its place in the site.
export async function serviceSchema(slug: string, page: ServicePageSeo): Promise<SchemaNode[]> {
  const path = `/services/${slug}`;
  const image = await servicePhoto(path);
  return [
    {
      "@type": "Service",
      name: oneLine(page.heroTitle),
      serviceType: page.serviceName,
      description: page.heroDescription,
      url: `${SITE_URL}${path}`,
      ...(image && { image: new URL(image, SITE_URL).href }),
      areaServed: CITIES.map((name) => ({ "@type": "City", name })),
      provider: BUSINESS,
    },
    ...faqSchema(sidebarContentFor(serviceKind(slug, page.serviceName)).faqs),
    breadcrumbSchema([{ name: "Services", path: "/services" }, { name: page.serviceName, path }]),
  ];
}
