import { cache } from "react";
import { unstable_cache } from "next/cache";

// City location pages from Admin → Blog Section → Add Location Page, served
// at citycalls.in/<slug> (e.g. /refrigerator-service-in-noida). Re-fetched at
// most once a minute, like blogs.
const API_BASE_URL = (process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:4000/api/v1").replace(/\/$/, "");
const REVALIDATE_SECONDS = 60;

export interface LocationPageLink {
  _id: string;
  slug: string;
  location: string;
  serviceName: string;
  servicePath: string;
  pageType: "HOME" | "SERVICE";
  title: string;
}

// A published location page as a city card on its service page. The extra
// fields are missing from an older API.
export interface LocationPageCard extends LocationPageLink {
  menuName?: string;
  heroImage?: string;
  heroImageAlt?: string;
}

// A location page's area (sub location page), at /<location page>/<slug>.
export interface SubLocationLink {
  _id: string;
  slug: string;
  location: string;
  title: string;
}

export interface PublicLocationPage extends LocationPageLink {
  menuName: string;
  heroEyebrow: string;
  highlight: string;
  shortDescription: string;
  features: { title: string; subtitle: string }[];
  heroImage: string;
  heroImageAlt: string;
  highlightedHeading: string;
  // Rich text HTML (cleaned by the backend when saved).
  content: string;
  metaTitle: string;
  metaKeywords: string;
  metaDescription: string;
  canonicalTag: string;
  ogTitle: string;
  ogImage: string;
  // Pasted og:* / twitter:* tags (missing on pages saved before the field).
  openGraphTags?: string;
  schemaMarkup: string;
  updatedAt?: string;
  // The same page in other cities, and other pages for this city.
  otherCities: LocationPageLink[];
  sameCity: LocationPageLink[];
  // Its published areas (missing from an older API).
  subLocations?: SubLocationLink[];
}

// citycalls.in/<location page>/<slug>: hero, content and SEO like a location
// page; the service and city come from its location page (`parent`).
export interface PublicSubLocationPage
  extends Omit<PublicLocationPage, "pageType" | "serviceName" | "servicePath" | "menuName" | "otherCities" | "sameCity" | "subLocations"> {
  parent: Pick<PublicLocationPage, "_id" | "pageType" | "serviceName" | "servicePath" | "menuName" | "location" | "slug" | "title" | "heroImage" | "heroImageAlt">;
  // The location page's other published areas.
  otherAreas: SubLocationLink[];
  // The same area's pages for the city's other services (missing from an older API).
  sameArea?: { _id: string; title: string; serviceName: string; servicePath: string; path: string }[];
}

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/i;

// The page at an API path, or null when the API says there isn't one. Any other
// failure (API down, too many requests) throws, so visitors and search engines
// get a temporary error instead of a 404 — Google drops pages that answer 404.
// Cached with unstable_cache, not fetch: fetch only caches 200 answers, so a
// page deleted or unpublished in admin would keep showing its old copy.
const cachedPage = unstable_cache(
  async (path: string): Promise<unknown> => {
    const response = await fetch(`${API_BASE_URL}/public/websites/city-calls/${path}`, {
      cache: "no-store",
      headers: { Accept: "application/json" },
    });
    if (response.status === 404) return null;
    if (!response.ok) throw new Error(`Location page request failed with status ${response.status}`);
    return ((await response.json()) as ApiEnvelope<unknown>).data ?? null;
  },
  ["city-calls-location-page"],
  { revalidate: REVALIDATE_SECONDS },
);

// Once per request, for the page and its metadata.
const pageAt = cache(cachedPage);
const fetchPage = <T>(path: string) => pageAt(path) as Promise<T | null>;

// null when there's no published page at /<parentSlug>/<slug>.
export async function fetchSubLocationPage(parentSlug: string, slug: string): Promise<PublicSubLocationPage | null> {
  if (!SLUG.test(parentSlug) || !SLUG.test(slug)) return null;
  return fetchPage<PublicSubLocationPage>(`sub-location-pages/${parentSlug.toLowerCase()}/${slug.toLowerCase()}`);
}

interface ApiEnvelope<T> {
  success: boolean;
  data: T;
}

// null when there's no published page with this slug.
export async function fetchLocationPage(slug: string): Promise<PublicLocationPage | null> {
  if (!SLUG.test(slug)) return null;
  return fetchPage<PublicLocationPage>(`location-pages/${slug.toLowerCase()}`);
}

// Every published location page (for the city links above the footer).
export async function fetchLocationPageLinks(): Promise<LocationPageCard[]> {
  try {
    const response = await fetch(`${API_BASE_URL}/public/websites/city-calls/location-pages`, {
      next: { revalidate: REVALIDATE_SECONDS },
      headers: { Accept: "application/json" },
    });
    if (!response.ok) return [];
    const payload = (await response.json()) as ApiEnvelope<LocationPageCard[]>;
    return Array.isArray(payload.data) ? payload.data : [];
  } catch {
    return [];
  }
}
