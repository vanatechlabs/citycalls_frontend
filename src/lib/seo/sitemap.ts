import { allServices } from "@/data/services";
import { SITE_URL } from "@/lib/seo/seoMetadata";

const API_BASE_URL = (process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:4000/api/v1").replace(/\/$/, "");

interface SitemapPage {
  path: string;
  lastModified: string;
  // The sitemap file it goes in: "services", "cities", "areas-noida"…
  group?: string;
}

// Every public page, from the backend: fixed routes, active Navbar List
// services, blogs, location and sub location pages. Asked for at most every 10
// minutes, so pages added or switched off in admin show up without a redeploy.
async function fetchSitemapPages(): Promise<SitemapPage[]> {
  try {
    const response = await fetch(`${API_BASE_URL}/public/websites/city-calls/sitemap`, {
      next: { revalidate: 600 },
      headers: { Accept: "application/json" },
    });
    const payload = response.ok ? ((await response.json()) as { data: SitemapPage[] }) : null;
    if (payload?.data?.length) return payload.data;
  } catch {
    // The API can't be reached: the pages built into the site.
  }
  const lastModified = new Date().toISOString();
  return [
    ...["/", "/about", "/services", "/blogs", "/contact", "/privacy", "/terms"].map((path) => ({ path, lastModified })),
    ...allServices.map((s) => ({ path: `/services/${s.slug}`, lastModified, group: "services" })),
  ];
}

export async function sitemapGroups(): Promise<Map<string, SitemapPage[]>> {
  const groups = new Map<string, SitemapPage[]>();
  for (const page of await fetchSitemapPages()) {
    const group = page.group ?? "pages";
    const pages = groups.get(group);
    if (pages) pages.push(page);
    else groups.set(group, [page]);
  }
  return groups;
}

const escapeXml = (text: string) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// The list of <sitemap> or <url> entries as an XML response.
export function sitemapXml(kind: "sitemapindex" | "urlset", entries: { path: string; lastModified: string }[]) {
  const tag = kind === "urlset" ? "url" : "sitemap";
  const items = entries.map(({ path, lastModified }) => `<${tag}><loc>${escapeXml(`${SITE_URL}${path === "/" ? "" : path}`)}</loc><lastmod>${new Date(lastModified).toISOString()}</lastmod></${tag}>`);
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<${kind} xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${items.join("\n")}\n</${kind}>\n`, {
    headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=600" },
  });
}
