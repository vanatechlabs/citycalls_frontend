import { sitemapGroups, sitemapXml } from "@/lib/seo/sitemap";

// /sitemaps/<group>.xml, listed in /sitemap.xml.
export async function GET(_request: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  const pages = name.endsWith(".xml") ? (await sitemapGroups()).get(name.slice(0, -4)) : undefined;
  return pages ? sitemapXml("urlset", pages) : new Response("Not found", { status: 404 });
}
