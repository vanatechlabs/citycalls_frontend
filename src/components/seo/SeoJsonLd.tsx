import { schemaJson, type SchemaNode } from "@/lib/seo/schema";
import { fetchSeoMeta } from "@/lib/seo/seoMetadata";

// The JSON-LD schema an admin saved for this page (SEO Manager), completed
// with `nodes`. Server component — shares the cached fetch with the page's
// generateMetadata.
export async function SeoJsonLd({ path, nodes = [] }: { path: string; nodes?: SchemaNode[] }) {
  const json = schemaJson((await fetchSeoMeta(path))?.schemaMarkup, nodes);
  return json ? <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} /> : null;
}
