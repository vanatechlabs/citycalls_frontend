import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LocationPageView } from "@/components/location/LocationPageView";
import { buildLocationCards } from "@/components/location/locationCards";
import { resolveWebsiteImageUrl } from "@/lib/api/cityCallsHome";
import { fetchLocationPage } from "@/lib/api/locationPages";
import { fetchSocialLinks } from "@/lib/api/socialLinks";
import { locationFallbackHero, locationPageJsonLd, locationPageMetadata } from "@/lib/seo/locationPageSeo";

// City location pages from Admin → Blog Section → Add Location Page, at the
// site root like Design House's (citycalls.in/refrigerator-service-in-noida).
// The website's own routes (about, blogs, services…) win over this one; any
// other path that isn't a published location page is a 404.
type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const page = await fetchLocationPage(slug);
  if (!page) return { title: "Page not found | CityCalls" };
  return locationPageMetadata(page, `/${page.slug}`, page.ogImage || page.heroImage ? "" : await locationFallbackHero(page));
}

export default async function LocationPage({ params }: Props) {
  const { slug } = await params;
  const page = await fetchLocationPage(slug);
  if (!page) notFound();
  const path = `/${page.slug}`;
  const [cards, fallbackImage, contact] = await Promise.all([
    buildLocationCards(page),
    page.heroImage ? Promise.resolve("") : locationFallbackHero(page),
    fetchSocialLinks(),
  ]);
  const crumbs = [
    ...(page.pageType === "SERVICE" ? [{ name: page.serviceName, path: page.servicePath }] : []),
    { name: page.title, path },
  ];
  // Its areas (sub location pages) — internal links one level down.
  const areas = (page.subLocations ?? []).map((area) => ({ ...area, path: `${path}/${area.slug}` }));
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: locationPageJsonLd(page, path, crumbs, { "@type": "City", name: page.location }, page.heroImage ? resolveWebsiteImageUrl(page.heroImage) : fallbackImage) }}
      />
      <LocationPageView
        page={page}
        cards={cards}
        contact={contact}
        fallbackImage={fallbackImage}
        areas={areas.length ? { title: `Areas we serve in ${page.location}`, links: areas } : undefined}
      />
    </>
  );
}
