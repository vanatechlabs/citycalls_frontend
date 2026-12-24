import { CITY_PHOTOS } from "@/components/location/cityPhotos";
import { resolveWebsiteImageUrl } from "./cityCallsHome";
import { hasCityCards } from "@/lib/hasCityCards";
import { fetchLocationPageLinks, type LocationPageCard } from "./locationPages";

// "… in your city" on the Home Appliance service pages: which cities, their
// photos, order and the text come from Admin → Blog Section → City Cards; each
// card opens that city's location page. Re-fetched at most once a minute.
const API_BASE_URL = (process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:4000/api/v1").replace(/\/$/, "");

export interface CityCardsSettings {
  headingText: string;
  description: string;
  cities: { name: string; image: string; imageAlt: string; active: boolean }[];
}

export interface CityCard {
  id: string;
  href: string;
  title: string;
  city: string;
  // Empty: a drawn skyline is shown.
  image: string;
  imageAlt: string;
}

export interface CityCardsSection {
  serviceName: string;
  headingText: string;
  description: string;
  cards: CityCard[];
}

// Shown when the API can't be reached; the same as the API's defaults.
const FALLBACK: CityCardsSettings = {
  headingText: "in your city",
  description: "Choose your city to see local service details and book a visit.",
  cities: CITY_PHOTOS.map(({ city, image, alt }) => ({ name: city, image, imageAlt: alt, active: true })),
};

export async function fetchCityCardsSettings(): Promise<CityCardsSettings> {
  try {
    const response = await fetch(`${API_BASE_URL}/public/websites/city-calls/city-cards`, {
      next: { revalidate: 60 },
      headers: { Accept: "application/json" },
    });
    if (!response.ok) return FALLBACK;
    const { data } = (await response.json()) as { data?: CityCardsSettings };
    return Array.isArray(data?.cities) ? data : FALLBACK;
  } catch {
    return FALLBACK;
  }
}

const clean = (text: string) => text.trim().replace(/\s+/g, " ").toLowerCase();

// A city's page: the one for exactly this place, else one whose name the card
// only adds a word to ("Delhi" page, "Delhi NCR" card), unless that place has a
// card of its own. The API's matchCity follows the same rule.
function pageOf(name: string, pages: LocationPageCard[], names: Set<string>) {
  const city = clean(name);
  return (
    pages.find((page) => clean(page.location) === city) ??
    pages.find((page) => city.startsWith(`${clean(page.location)} `) && !names.has(clean(page.location)))
  );
}

// The cards of one Home Appliance service page, or null when it has none
// (no city page for this service yet, or every city is hidden).
export async function fetchCityCards(servicePath: string): Promise<CityCardsSection | null> {
  const [links, settings] = await Promise.all([fetchLocationPageLinks(), fetchCityCardsSettings()]);
  const pages = links.filter((link) => hasCityCards(link) && link.servicePath.replace(/\/+$/, "").toLowerCase() === servicePath.toLowerCase());
  const names = new Set(settings.cities.map((city) => clean(city.name)));

  const cards = settings.cities.flatMap((city): CityCard[] => {
    const page = city.active ? pageOf(city.name, pages, names) : undefined;
    if (!page) return [];
    // The city's photo, else its page's hero photo.
    const image = city.image || page.heroImage || "";
    return [
      {
        id: page._id,
        href: `/${page.slug}`,
        title: page.title,
        city: city.name,
        image: image && resolveWebsiteImageUrl(image, 960),
        imageAlt: (city.image ? city.imageAlt : page.heroImageAlt) || city.name,
      },
    ];
  });
  if (cards.length === 0) return null;
  return { serviceName: pages[0].serviceName, headingText: settings.headingText, description: settings.description, cards };
}
