import type { LocationPageCard } from "@/lib/api/locationPages";

// Home Appliance services show their city pages as photo cards inside the
// page (CityCards); every other page gets the chips above the footer. Its own
// file because the browser needs it, and locationPages.ts is server code.
export const hasCityCards = (page: LocationPageCard) => /^home appliance/i.test(page.menuName ?? "");
