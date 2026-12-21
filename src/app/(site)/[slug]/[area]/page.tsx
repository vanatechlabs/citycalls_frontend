import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LocationPageView } from "@/components/location/LocationPageView";
import { buildLocationCards } from "@/components/location/locationCards";
import { resolveWebsiteImageUrl } from "@/lib/api/cityCallsHome";
import { fetchSubLocationPage, type PublicLocationPage, type PublicSubLocationPage } from "@/lib/api/locationPages";
import { locationFallbackHero, locationPageJsonLd, locationPageMetadata } from "@/lib/seo/locationPageSeo";

// Sub location pages from Admin → Blog Section → Add Sub Location Page: an
// area inside a location page's city, one level below it
// (citycalls.in/refrigerator-service-in-noida/sector-62). Any other
// two-part path that isn't a published one is a 404.
type Props = { params: Promise<{ slug: string; area: string }> };

// The area as a location page for the shared view and SEO: service and city
// from its location page, the place read as "Sector 62, Noida".
function asLocationPage(sub: PublicSubLocationPage): PublicLocationPage {
  const { parent } = sub;
  return {
    ...sub,
    location: `${sub.location}, ${parent.location}`,
    pageType: parent.pageType,
    serviceName: parent.serviceName,
    servicePath: parent.servicePath,
    menuName: parent.menuName,
    otherCities: [],
    sameCity: [],
  };
}

const pathOf = (sub: PublicSubLocationPage) => `/${sub.parent.slug}/${sub.slug}`;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, area } = await params;
  const sub = await fetchSubLocationPage(slug, area);
  if (!sub) return { title: "Page not found | CityCalls" };
  return locationPageMetadata(asLocationPage(sub), pathOf(sub), sub.parent.heroImage);
}

export default async function SubLocationPage({ params }: Props) {
  const { slug, area } = await params;
  const sub = await fetchSubLocationPage(slug, area);
  if (!sub) notFound();
  const { parent } = sub;
  const page = asLocationPage(sub);
  const path = pathOf(sub);

  // No photo of its own → its location page's hero, then the service page's.
  const fallbackImage = sub.heroImage
    ? ""
    : parent.heroImage
      ? resolveWebsiteImageUrl(parent.heroImage, 2000)
      : await locationFallbackHero(parent);
  const cards = await buildLocationCards(page);
  const crumbs = [
    ...(parent.pageType === "SERVICE" ? [{ name: parent.serviceName, path: parent.servicePath }] : []),
    { name: parent.title, path: `/${parent.slug}` },
    { name: sub.title, path },
  ];
  // Back up to the whole city, then the city's other areas.
  const areas = [
    { _id: parent._id, title: parent.title, path: `/${parent.slug}`, location: `All of ${parent.location}` },
    ...sub.otherAreas.map((other) => ({ ...other, path: `/${parent.slug}/${other.slug}` })),
  ];
  const areaServed = { "@type": "Place", name: page.location, containedInPlace: { "@type": "City", name: parent.location } };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: locationPageJsonLd(page, path, crumbs, areaServed) }} />
      <LocationPageView page={page} cards={cards} fallbackImage={fallbackImage} path={path} areas={{ title: `Other areas in ${parent.location}`, links: areas }} />
    </>
  );
}
