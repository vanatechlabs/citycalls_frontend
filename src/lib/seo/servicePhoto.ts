import { unstable_cache } from "next/cache";
import { allServices } from "@/data/services";
import { resolveWebsiteImageUrl } from "@/lib/api/cityCallsHome";
import { fetchPageBackground } from "@/lib/api/pageBackgrounds";
import { fetchPublicServicePage } from "@/lib/api/servicePages";

// Kept for a minute, as every area page of a service asks for the same one.
const cachedServicePage = unstable_cache((slug: string) => fetchPublicServicePage(slug), ["location-hero-service-page"], { revalidate: 60 });

// The hero photo a service page shows (its Background Section entry, then its
// managed hero, then the bundled photo), or "" when it has none.
export async function servicePhoto(servicePath: string): Promise<string> {
  const slug = servicePath.split("/").filter(Boolean).pop() ?? "";
  const [background, managed] = await Promise.all([
    fetchPageBackground(servicePath),
    slug ? cachedServicePage(slug) : Promise.resolve(null),
  ]);
  const image = background?.image || managed?.heroImage || allServices.find((s) => s.slug === slug)?.image;
  return image ? resolveWebsiteImageUrl(image, 2000) : "";
}
