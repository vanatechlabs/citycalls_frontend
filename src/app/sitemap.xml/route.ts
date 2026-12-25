import { connection } from "next/server";
import { sitemapGroups, sitemapXml } from "@/lib/seo/sitemap";

// /sitemap.xml — the list of the site's sitemap files. One per kind of page,
// and one per city for its areas, so Search Console shows for each how many
// pages Google has indexed.
export async function GET() {
  // Never the copy made during the build, when the API may be unreachable.
  await connection();
  const groups = await sitemapGroups();
  return sitemapXml(
    "sitemapindex",
    [...groups].map(([name, pages]) => ({
      path: `/sitemaps/${name}.xml`,
      lastModified: pages.reduce((latest, page) => (page.lastModified > latest ? page.lastModified : latest), pages[0].lastModified),
    }))
  );
}
