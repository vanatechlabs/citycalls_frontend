// The city cards' built-in photos (public/assets/Cities), used until others are
// uploaded in Admin → Blog Section → City Cards. They are Creative Commons
// photos from Wikimedia Commons and Flickr, cropped and brightened; the licence needs the
// photographer credited, so the Terms page credits the ones still in use.
export interface CityPhoto {
  city: string;
  image: string;
  alt: string;
  credit: { author: string; source: string; license: string; licenseUrl: string };
}

export const CITY_PHOTOS: CityPhoto[] = [
  {
    city: "Ghaziabad",
    image: "/assets/Cities/ghaziabad-wide.webp",
    alt: "Apartment towers in Indirapuram, Ghaziabad",
    credit: {
      author: "Mnstwr2418",
      source: "https://commons.wikimedia.org/wiki/File:Indirapuram.jpg",
      license: "CC BY-SA 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/",
    },
  },
  {
    city: "Noida",
    image: "/assets/Cities/noida-wide.webp",
    alt: "Noida–Greater Noida Expressway at night",
    credit: {
      author: "⌡K",
      source: "https://commons.wikimedia.org/wiki/File:Greaternoida_expressway_Q2.jpg",
      license: "CC BY-SA 2.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/2.0/",
    },
  },
  {
    city: "Delhi NCR",
    image: "/assets/Cities/delhi-wide.webp",
    alt: "India Gate, New Delhi, at sunset",
    credit: {
      author: "Deepak TL",
      source: "https://commons.wikimedia.org/wiki/File:India_Gate_on_an_evening.jpg",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    },
  },
  {
    city: "Gurugram",
    image: "/assets/Cities/gurugram-wide.webp",
    alt: "DLF Cyber City, Gurugram",
    credit: {
      author: "Ninara",
      source: "https://www.flickr.com/photos/37583176@N00/49294223888",
      license: "CC BY 2.0",
      licenseUrl: "https://creativecommons.org/licenses/by/2.0/",
    },
  },
  {
    city: "Faridabad",
    image: "/assets/Cities/faridabad-wide.webp",
    alt: "Delhi–Faridabad Skyway",
    credit: {
      author: "RISHABHNAGPAL20",
      source: "https://commons.wikimedia.org/wiki/File:Delhi_Faridabad_Skyway.png",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    },
  },
];
