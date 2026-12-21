import type { Metadata } from "next";
import { allServices } from "@/data/services";
import { resolveShareImageUrl, resolveWebsiteImageUrl } from "@/lib/api/cityCallsHome";
import type { PublicLocationPage } from "@/lib/api/locationPages";
import { fetchPageBackground } from "@/lib/api/pageBackgrounds";
import { fetchPublicServicePage } from "@/lib/api/servicePages";
import { DEFAULT_OG_IMAGE, SITE_URL, parseMetaTags } from "@/lib/seo/seoMetadata";

// SEO shared by location pages (citycalls.in/<slug>) and sub location pages
// (citycalls.in/<location page>/<area>). `path` is the page's own path.

const HOME_HERO_IMAGE = "/assets/Banner/cara1.webp";

// shareImage: used when the page has no OG / hero image of its own (a sub
// location page falls back to its location page's hero).
export function locationPageMetadata(page: PublicLocationPage, path: string, shareImage = ""): Metadata {
  // The admin's pasted OG / Twitter tags fill in what the fields above leave
  // open; Twitter falls back to the OG values.
  const tags = parseMetaTags(page.openGraphTags);
  const title = page.metaTitle || `${page.title} | CityCalls`;
  const description = page.metaDescription || page.shortDescription;
  const canonical = page.canonicalTag || `${SITE_URL}${path}`;
  const uploaded = page.ogImage || page.heroImage || shareImage;
  const image = uploaded ? resolveShareImageUrl(uploaded) : tags["og:image"];
  const keywords = page.metaKeywords.split(",").map((k) => k.trim()).filter(Boolean);
  const ogTitle = page.ogTitle || tags["og:title"] || title;
  const ogDescription = tags["og:description"] || description;

  return {
    title,
    description,
    ...(keywords.length && { keywords }),
    alternates: { canonical },
    openGraph: {
      type: tags["og:type"] === "article" ? "article" : "website",
      siteName: tags["og:site_name"] || "CityCalls",
      title: ogTitle,
      description: ogDescription,
      url: tags["og:url"] || canonical,
      locale: tags["og:locale"] || "en_IN",
      images: [image ? { url: image, alt: tags["og:image:alt"] || page.heroImageAlt || page.title } : DEFAULT_OG_IMAGE],
    },
    twitter: {
      card: tags["twitter:card"] === "summary" ? "summary" : "summary_large_image",
      title: tags["twitter:title"] || ogTitle,
      description: tags["twitter:description"] || ogDescription,
      images: [tags["twitter:image"] || image || DEFAULT_OG_IMAGE.url],
    },
  };
}

export interface Crumb {
  name: string;
  path: string;
}

// The admin's schema markup, or a Service offered in the area plus the
// breadcrumb (Home first). "<" is escaped so the text can never close the
// <script> tag. areaServed: e.g. { "@type": "Place", name: "Sector 62, Noida" }.
export function locationPageJsonLd(page: PublicLocationPage, path: string, crumbs: Crumb[], areaServed: Record<string, unknown>) {
  if (page.schemaMarkup) {
    try {
      return JSON.stringify(JSON.parse(page.schemaMarkup)).replace(/</g, "\\u003c");
    } catch {
      // fall through to the default
    }
  }
  const url = `${SITE_URL}${path}`;
  return JSON.stringify([
    {
      "@context": "https://schema.org",
      "@type": "Service",
      name: page.title,
      serviceType: page.serviceName,
      description: page.metaDescription || page.shortDescription,
      url,
      areaServed,
      provider: {
        "@type": "LocalBusiness",
        name: "CityCalls",
        url: SITE_URL,
        logo: `${SITE_URL}/logo.png`,
        image: `${SITE_URL}/logo.png`,
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [{ name: "Home", path: "/" }, ...crumbs].map((crumb, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: crumb.name,
        item: crumb.path === "/" ? SITE_URL : `${SITE_URL}${crumb.path}`,
      })),
    },
  ]).replace(/</g, "\\u003c");
}

// The hero photo the selected service page itself shows (its Background
// Section entry, then its managed hero, then the bundled photo).
export async function locationFallbackHero(page: Pick<PublicLocationPage, "pageType" | "servicePath">) {
  if (page.pageType === "HOME") return HOME_HERO_IMAGE;
  const serviceSlug = page.servicePath.split("/").filter(Boolean).pop() ?? "";
  const [background, managed] = await Promise.all([
    fetchPageBackground(page.servicePath),
    serviceSlug ? fetchPublicServicePage(serviceSlug) : Promise.resolve(null),
  ]);
  const image = background?.image || managed?.heroImage || allServices.find((s) => s.slug === serviceSlug)?.image;
  return image ? resolveWebsiteImageUrl(image, 2000) : HOME_HERO_IMAGE;
}
