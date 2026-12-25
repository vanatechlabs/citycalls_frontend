import type { Metadata } from "next";
import { ogImage, sharePhoto } from "@/lib/seo/sharePhoto";

// SEO entries managed in Admin → SEO Manager, one per page path.
const API_BASE_URL = (process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:4000/api/v1").replace(/\/$/, "");
// Re-fetched at most once a minute per page, so admin edits show up quickly
// without making every request hit the API.
const SEO_REVALIDATE_SECONDS = 60;

// Site-wide share preview (public/og-image.jpg, 1600×836 — JPG because WhatsApp
// doesn't show WebP previews) — used whenever the
// admin hasn't set an OG image for a page, so WhatsApp/Facebook links always
// show a picture. Relative URL resolves against metadataBase in the root layout.
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://citycalls.in").replace(/\/$/, "");
export const DEFAULT_OG_IMAGE = {
  url: "/og-image.jpg",
  width: 1600,
  height: 836,
  alt: "CityCalls — Home Appliance Repair & Home Services in Delhi NCR",
};

export interface PublicSeoMeta {
  pagePath: string;
  metaTitle?: string;
  metaKeywords?: string;
  metaDescription?: string;
  openGraphTags?: string;
  schemaMarkup?: string;
  canonicalUrl?: string;
  ogImage?: string;
}

// null when the page has no active SEO entry or the API is unreachable —
// pages then keep their own built-in metadata.
export async function fetchSeoMeta(path: string): Promise<PublicSeoMeta | null> {
  try {
    const response = await fetch(`${API_BASE_URL}/public/websites/city-calls/seo/meta?path=${encodeURIComponent(path)}`, {
      next: { revalidate: SEO_REVALIDATE_SECONDS },
      headers: { Accept: "application/json" },
    });
    if (!response.ok) return null;
    const payload = (await response.json()) as { data: PublicSeoMeta | null };
    return payload.data ?? null;
  } catch {
    return null;
  }
}

// Pulls property/name → content out of the admin's pasted OG / Twitter tags,
// written either as <meta> tags or as one "key: value" per line:
//   <meta property="og:title" content="..."> → { "og:title": "..." }
//   og:title: ...                            → { "og:title": "..." }
export function parseMetaTags(html?: string): Record<string, string> {
  const tags: Record<string, string> = {};
  if (!html) return tags;
  for (const [tag] of html.matchAll(/<meta\b[^>]*>/gi)) {
    const key = /\b(?:property|name)\s*=\s*["']([^"']+)["']/i.exec(tag)?.[1]?.toLowerCase();
    const content = /\bcontent\s*=\s*["']([^"']*)["']/i.exec(tag)?.[1];
    if (key && content !== undefined) tags[key] = content;
  }
  // The key ends at the first ": " or "=" (og:image:width: 1200 → og:image:width).
  for (const line of html.replace(/<meta\b[^>]*>/gi, "\n").split(/\r?\n/)) {
    const match = /^\s*((?:og|twitter|article|fb):[^\s=]+?)\s*(?:=|:\s)\s*(.+?)\s*$/i.exec(line);
    if (match) tags[match[1].toLowerCase()] ??= match[2].replace(/^(["'])(.*)\1$/, "$2");
  }
  return tags;
}

type OpenGraphType = "website" | "article";

// The page's own metadata, overridden field by field by whatever the admin
// filled in for this path. shareImage: the page's own photo for share previews.
export async function buildMetadata(path: string, fallback: Metadata = {}, shareImage = ""): Promise<Metadata> {
  const seo: Partial<PublicSeoMeta> = (await fetchSeoMeta(path)) ?? {};

  const tags = parseMetaTags(seo.openGraphTags);
  const title = seo.metaTitle || (typeof fallback.title === "string" ? fallback.title : undefined);
  const description = seo.metaDescription || fallback.description || undefined;
  const canonical = seo.canonicalUrl || `${SITE_URL}${path === "/" ? "" : path}`;
  const image = sharePhoto(seo.ogImage) || sharePhoto(tags["og:image"]) || shareImage;
  const keywords = seo.metaKeywords?.split(",").map((k) => k.trim()).filter(Boolean);

  return {
    ...fallback,
    ...(title && { title }),
    ...(description && { description }),
    ...(keywords?.length && { keywords }),
    alternates: { ...fallback.alternates, canonical },
    openGraph: {
      ...fallback.openGraph,
      siteName: tags["og:site_name"] || "CityCalls",
      type: (tags["og:type"] === "article" ? "article" : "website") as OpenGraphType,
      title: tags["og:title"] || title,
      description: tags["og:description"] || description,
      url: tags["og:url"] || canonical,
      images: [image ? ogImage(image, title) : DEFAULT_OG_IMAGE],
    },
    twitter: {
      ...fallback.twitter,
      card: tags["twitter:card"] === "summary" ? "summary" : "summary_large_image",
      title: tags["twitter:title"] || tags["og:title"] || title,
      description: tags["twitter:description"] || tags["og:description"] || description,
      images: [sharePhoto(tags["twitter:image"]) || image || DEFAULT_OG_IMAGE.url],
    },
  };
}
