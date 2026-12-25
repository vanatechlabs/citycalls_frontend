import { SITE_URL } from "@/lib/seo/seoMetadata";

// Structured data (schema.org) shared by service, location and area pages.

export type SchemaNode = { "@type": string; [property: string]: unknown };

// CityCalls as search engines should know it: the same facts, under the same
// @id, as the home page's schema in Admin → SEO Manager. Change both together.
export const BUSINESS = {
  "@type": ["LocalBusiness", "HomeAndConstructionBusiness"],
  "@id": `${SITE_URL}/#business`,
  name: "CityCalls",
  url: `${SITE_URL}/`,
  logo: `${SITE_URL}/logo.webp`,
  image: `${SITE_URL}/og-image.webp`,
  telephone: "+917428808884",
  email: "support@citycalls.in",
  priceRange: "₹₹",
  address: {
    "@type": "PostalAddress",
    streetAddress: "First Floor, A 24, A Block, Sector 63",
    addressLocality: "Noida",
    addressRegion: "Uttar Pradesh",
    postalCode: "201301",
    addressCountry: "IN",
  },
};

export interface Crumb {
  name: string;
  path: string;
}

// The page's place in the site, Home first.
export const breadcrumbSchema = (crumbs: Crumb[]): SchemaNode => ({
  "@type": "BreadcrumbList",
  itemListElement: [{ name: "Home", path: "" }, ...crumbs].map((crumb, index) => ({
    "@type": "ListItem",
    position: index + 1,
    name: crumb.name,
    item: `${SITE_URL}${crumb.path}`,
  })),
});

// Only questions the page itself shows.
export const faqSchema = (faqs: { q: string; a: string }[]): SchemaNode[] =>
  faqs.length
    ? [{ "@type": "FAQPage", mainEntity: faqs.map(({ q, a }) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) }]
    : [];

function parseMarkup(markup = ""): object | null {
  try {
    // Entries saved before the backend stripped a pasted <script> wrapper.
    const parsed: unknown = JSON.parse(markup.trim().replace(/^<script\b[^>]*>/i, "").replace(/<\/script>$/i, ""));
    return parsed && typeof parsed === "object" ? parsed : null;
  } catch {
    return null;
  }
}

// The page's <script type="application/ld+json"> content: the schema written in
// admin, plus each of `nodes` it doesn't have yet. "" when there is neither.
// "<" is escaped so the text can never close the <script> tag.
export function schemaJson(markup: string | undefined, nodes: SchemaNode[]): string {
  const own = parseMarkup(markup);
  const ownText = own ? JSON.stringify(own) : "";
  const all = [
    ...(own ? [own].flat() : []),
    ...nodes.filter((node) => !ownText.includes(`"${node["@type"]}"`)).map((node) => ({ "@context": "https://schema.org", ...node })),
  ];
  return all.length ? JSON.stringify(all.length === 1 ? all[0] : all).replace(/</g, "\\u003c") : "";
}
