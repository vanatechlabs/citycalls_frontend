import { serviceSchema, type ServicePageSeo } from "@/lib/seo/servicePageSeo";
import { SeoJsonLd } from "./SeoJsonLd";

// The schema of a /services/<slug> page.
export async function ServiceJsonLd({ slug, page }: { slug: string; page: ServicePageSeo }) {
  return <SeoJsonLd path={`/services/${slug}`} nodes={await serviceSchema(slug, page)} />;
}
