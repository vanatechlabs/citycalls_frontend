import { unstable_cache } from "next/cache";
import { permanentRedirect } from "next/navigation";
import { fetchCityCallsNavbarMenus } from "@/lib/api/navbar";
import { serviceKind } from "@/lib/services/serviceKind";

// Admin → Navbar List on the server, kept for a minute: hundreds of pages use
// it, and each asking the API again would run into its request limit.
export const cachedMenus = unstable_cache(() => fetchCityCallsNavbarMenus(), ["location-cards-menus"], { revalidate: 60 });

export const cleanPath = (path: string) => path.replace(/\/+$/, "").toLowerCase() || "/";
export const lastSegment = (path: string) => path.split("/").filter(Boolean).pop() ?? "";

// Sends the built-in page of a service whose menu link has moved (e.g.
// /services/ac-service, now /services/ac-repair-in-delhi-ncr) to that link, so
// a service has one page for Google. A service in no menu keeps its page.
export async function redirectIfMoved(slug: string) {
  const links = (await cachedMenus().catch(() => [])).flatMap((menu) => menu.services);
  if (links.some((link) => cleanPath(link.path) === `/services/${slug}`)) return;
  const kind = serviceKind(slug);
  const moved = links.filter((link) => link.path.startsWith("/services/") && serviceKind(lastSegment(link.path), link.name) === kind);
  if (moved.length === 1) permanentRedirect(moved[0].path);
}
