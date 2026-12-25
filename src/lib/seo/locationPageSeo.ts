import type { Metadata } from "next";
import type { PublicLocationPage } from "@/lib/api/locationPages";
import { BUSINESS, breadcrumbSchema, faqSchema, schemaJson, type Crumb } from "@/lib/seo/schema";
import { DEFAULT_OG_IMAGE, SITE_URL, parseMetaTags } from "@/lib/seo/seoMetadata";
import { servicePhoto } from "@/lib/seo/servicePhoto";
import { ogImage, sharePhoto } from "@/lib/seo/sharePhoto";

// SEO shared by location pages (citycalls.in/<slug>) and sub location pages
// (citycalls.in/<location page>/<area>). `path` is the page's own path.

const HOME_HERO_IMAGE = "/assets/Banner/cara1.webp";

// Lets Google show a full-length snippet and a large photo with the result.
const ROBOTS: Metadata["robots"] = { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 } };

// shareImage: the photo the page shows when it has no OG / hero image of its
// own (its location page's or service's), so shared links show the service.
export function locationPageMetadata(page: PublicLocationPage, path: string, shareImage = ""): Metadata {
  // The admin's pasted OG / Twitter tags fill in what the fields above leave
  // open; Twitter falls back to the OG values.
  const tags = parseMetaTags(page.openGraphTags);
  const title = page.metaTitle || `${page.title} | CityCalls`;
  const description = page.metaDescription || page.shortDescription;
  const canonical = page.canonicalTag || `${SITE_URL}${path}`;
  const image = sharePhoto(page.ogImage || page.heroImage) || sharePhoto(tags["og:image"]) || sharePhoto(shareImage);
  const keywords = page.metaKeywords.split(",").map((k) => k.trim()).filter(Boolean);
  const ogTitle = page.ogTitle || tags["og:title"] || title;
  const ogDescription = tags["og:description"] || description;

  return {
    title,
    description,
    ...(keywords.length && { keywords }),
    alternates: { canonical },
    robots: ROBOTS,
    openGraph: {
      type: tags["og:type"] === "article" ? "article" : "website",
      siteName: tags["og:site_name"] || "CityCalls",
      title: ogTitle,
      description: ogDescription,
      url: tags["og:url"] || canonical,
      locale: tags["og:locale"] || "en_IN",
      images: [image ? ogImage(image, tags["og:image:alt"] || page.heroImageAlt || page.title) : DEFAULT_OG_IMAGE],
    },
    twitter: {
      card: tags["twitter:card"] === "summary" ? "summary" : "summary_large_image",
      title: tags["twitter:title"] || ogTitle,
      description: tags["twitter:description"] || ogDescription,
      images: [sharePhoto(tags["twitter:image"]) || image || DEFAULT_OG_IMAGE.url],
    },
  };
}

const ENTITIES: Record<string, string> = { "&amp;": "&", "&lt;": "<", "&gt;": ">", "&quot;": '"', "&#39;": "'", "&nbsp;": " " };
const plainText = (html: string) => html.replace(/<[^>]+>/g, " ").replace(/&(?:amp|lt|gt|quot|#39|nbsp);/g, (e) => ENTITIES[e]).replace(/\s+/g, " ").trim();

// Questions in the page's content: a heading ending in "?" and the paragraph after it.
function contentFaqs(html: string) {
  return [...html.matchAll(/<h([3-6])[^>]*>((?:(?!<\/h\1>)[\s\S])*)<\/h\1>\s*<p[^>]*>([\s\S]*?)<\/p>/g)]
    .map(([, , question, answer]) => ({ q: plainText(question), a: plainText(answer) }))
    .filter(({ q, a }) => q.endsWith("?") && a);
}

// The admin's schema, completed with the Service offered in the area, the
// questions in the page's content and its breadcrumb. areaServed: e.g.
// { "@type": "Place", name: "Sector 62, Noida" }; image: the hero photo.
export function locationPageJsonLd(page: PublicLocationPage, path: string, crumbs: Crumb[], areaServed: Record<string, unknown>, image = "") {
  return schemaJson(page.schemaMarkup, [
    {
      "@type": "Service",
      name: page.title,
      serviceType: page.serviceName,
      description: page.metaDescription || page.shortDescription,
      url: `${SITE_URL}${path}`,
      ...(image && { image: new URL(image, SITE_URL).href }),
      areaServed,
      provider: BUSINESS,
    },
    ...faqSchema(contentFaqs(page.content)),
    breadcrumbSchema(crumbs),
  ]);
}

// The hero photo of the service page the location page is for.
export async function locationFallbackHero(page: Pick<PublicLocationPage, "pageType" | "servicePath">) {
  return (page.pageType === "HOME" ? "" : await servicePhoto(page.servicePath)) || HOME_HERO_IMAGE;
}
