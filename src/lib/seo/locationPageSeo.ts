import type { Metadata } from "next";
import { unstable_cache } from "next/cache";
import { allServices } from "@/data/services";
import { resolveShareImageUrl, resolveWebsiteImageUrl } from "@/lib/api/cityCallsHome";
import type { PublicLocationPage } from "@/lib/api/locationPages";
import { fetchPageBackground } from "@/lib/api/pageBackgrounds";
import { fetchPublicServicePage } from "@/lib/api/servicePages";
import { DEFAULT_OG_IMAGE, SITE_URL, parseMetaTags } from "@/lib/seo/seoMetadata";

// SEO shared by location pages (citycalls.in/<slug>) and sub location pages
// (citycalls.in/<location page>/<area>). `path` is the page's own path.

// Kept for a minute, as every area page of a service asks for the same one.
const cachedServicePage = unstable_cache((slug: string) => fetchPublicServicePage(slug), ["location-hero-service-page"], { revalidate: 60 });

const HOME_HERO_IMAGE = "/assets/Banner/cara1.webp";

// Lets Google show a full-length snippet and a large photo with the result.
const ROBOTS: Metadata["robots"] = { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 } };

// A photo as share previews want it: a 1200×630 JPG, as WhatsApp skips WebP and
// very large files. Bundled service photos have such a copy in assets/share.
function sharePhoto(image: string) {
  const bundled = /^\/assets\/Services\/(s[1-8])\.\w+$/.exec(image);
  if (bundled) return `/assets/share/${bundled[1]}.jpg`;
  if (image.startsWith("/assets/")) return "";
  return resolveShareImageUrl(image).replace(/^(https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/)(?:f_auto[^/]*\/)?(?=v\d|[^,]*$)/i, "$1f_jpg,q_auto,c_fill,g_auto,w_1200,h_630/");
}

// shareImage: the photo the page shows when it has no OG / hero image of its
// own (its location page's or service's), so shared links show the service.
export function locationPageMetadata(page: PublicLocationPage, path: string, shareImage = ""): Metadata {
  // The admin's pasted OG / Twitter tags fill in what the fields above leave
  // open; Twitter falls back to the OG values.
  const tags = parseMetaTags(page.openGraphTags);
  const title = page.metaTitle || `${page.title} | CityCalls`;
  const description = page.metaDescription || page.shortDescription;
  const canonical = page.canonicalTag || `${SITE_URL}${path}`;
  const uploaded = page.ogImage || page.heroImage || shareImage;
  const image = (page.ogImage || page.heroImage ? "" : tags["og:image"]) || (uploaded && sharePhoto(uploaded));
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

// CityCalls as search engines should know it (the Ghaziabad office).
const BUSINESS = {
  "@type": "HomeAndConstructionBusiness",
  "@id": `${SITE_URL}/#business`,
  name: "CityCalls",
  url: SITE_URL,
  logo: `${SITE_URL}/logo.png`,
  image: `${SITE_URL}/logo.png`,
  telephone: "+91-7428808884",
  priceRange: "₹299+",
  address: {
    "@type": "PostalAddress",
    streetAddress: "Sector 10, Raj Nagar",
    addressLocality: "Ghaziabad",
    addressRegion: "Uttar Pradesh",
    postalCode: "201002",
    addressCountry: "IN",
  },
};

const ENTITIES: Record<string, string> = { "&amp;": "&", "&lt;": "<", "&gt;": ">", "&quot;": '"', "&#39;": "'", "&nbsp;": " " };
const plainText = (html: string) => html.replace(/<[^>]+>/g, " ").replace(/&(?:amp|lt|gt|quot|#39|nbsp);/g, (e) => ENTITIES[e]).replace(/\s+/g, " ").trim();

// Questions in the page's content: a heading ending in "?" and the paragraph after it.
function contentFaqs(html: string) {
  return [...html.matchAll(/<h([3-6])[^>]*>((?:(?!<\/h\1>)[\s\S])*)<\/h\1>\s*<p[^>]*>([\s\S]*?)<\/p>/g)]
    .map(([, , question, answer]) => ({ question: plainText(question), answer: plainText(answer) }))
    .filter(({ question, answer }) => question.endsWith("?") && answer);
}

// The admin's schema markup, or a Service offered in the area, the questions
// in its content and the breadcrumb (Home first). "<" is escaped so the text can never close the
// <script> tag. areaServed: e.g. { "@type": "Place", name: "Sector 62, Noida" };
// image: the page's hero photo.
export function locationPageJsonLd(page: PublicLocationPage, path: string, crumbs: Crumb[], areaServed: Record<string, unknown>, image = "") {
  if (page.schemaMarkup) {
    try {
      return JSON.stringify(JSON.parse(page.schemaMarkup)).replace(/</g, "\\u003c");
    } catch {
      // fall through to the default
    }
  }
  const url = `${SITE_URL}${path}`;
  const faqs = contentFaqs(page.content);
  return JSON.stringify([
    {
      "@context": "https://schema.org",
      "@type": "Service",
      name: page.title,
      serviceType: page.serviceName,
      description: page.metaDescription || page.shortDescription,
      url,
      ...(image && { image: new URL(image, SITE_URL).href }),
      areaServed,
      provider: BUSINESS,
    },
    ...(faqs.length
      ? [
          {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: faqs.map(({ question, answer }) => ({ "@type": "Question", name: question, acceptedAnswer: { "@type": "Answer", text: answer } })),
          },
        ]
      : []),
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
    serviceSlug ? cachedServicePage(serviceSlug) : Promise.resolve(null),
  ]);
  const image = background?.image || managed?.heroImage || allServices.find((s) => s.slug === serviceSlug)?.image;
  return image ? resolveWebsiteImageUrl(image, 2000) : HOME_HERO_IMAGE;
}
