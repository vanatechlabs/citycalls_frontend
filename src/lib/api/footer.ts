const API_BASE_URL = (process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:4000/api/v1").replace(/\/$/, "");

// Admin → Website Section → Footer.
export interface FooterLink {
  label: string;
  href: string;
}

export interface FooterContent {
  tagline: string;
  helpTitle: string;
  helpPhone: string;
  helpHours: string;
  quickLinksTitle: string;
  quickLinks: FooterLink[];
  servicesTitle: string;
  services: FooterLink[];
  contactTitle: string;
  phone: string;
  email: string;
  addresses: string[];
  appTitle: string;
  playStoreUrl: string;
  appStoreUrl: string;
  copyright: string;
  bottomLinks: FooterLink[];
}

// Used until the API answers (same as the backend's defaults).
export const DEFAULT_FOOTER: FooterContent = {
  tagline: "Trusted home services in Ghaziabad — verified technicians, transparent pricing, doorstep convenience.",
  helpTitle: "Need Help? Call Us",
  helpPhone: "+91 74288 08884",
  helpHours: "Mon - Sun: 8:00 AM - 8:00 PM",
  quickLinksTitle: "Quick Links",
  quickLinks: [
    { label: "Home", href: "/" },
    { label: "About Us", href: "/about" },
    { label: "Blogs", href: "/blogs" },
    { label: "Contact Us", href: "/contact" },
    { label: "Terms & Conditions", href: "/terms" },
    { label: "Privacy Policy", href: "/privacy" },
  ],
  servicesTitle: "Popular Services",
  services: [
    { label: "Refrigerator Service", href: "/services/refrigerator-service" },
    { label: "AC Service", href: "/services/ac-service" },
    { label: "Washing Machine Services", href: "/services/washing-machine-services" },
    { label: "Television Repair Services", href: "/services/television-repair-services" },
    { label: "Microwave & Oven Services", href: "/services/microwave-oven-services" },
    { label: "Geyser Repair Services", href: "/services/geyser-repair-services" },
    { label: "Chimney Repair Services", href: "/services/chimney-repair-services" },
    { label: "General Pest Control", href: "/services/general-pest-control" },
  ],
  contactTitle: "Get In Touch",
  phone: "+91 74288 08884",
  email: "support@citycalls.in",
  addresses: [
    "First Floor, A 24, A Block, Sector 63, Noida, Uttar Pradesh 201301",
    "Sector 10, Raj Nagar, Ghaziabad, Uttar Pradesh 201002",
  ],
  appTitle: "Download Our App",
  playStoreUrl: "#",
  appStoreUrl: "#",
  copyright: "Citytimes India Co. All rights reserved.",
  bottomLinks: [
    { label: "Privacy Policy", href: "/privacy" },
    { label: "Terms & Conditions", href: "/terms" },
  ],
};

// Server-side, refreshed every minute; the built-in footer if the API can't be reached.
export async function fetchFooter(): Promise<FooterContent> {
  try {
    const response = await fetch(`${API_BASE_URL}/public/websites/city-calls/footer`, {
      next: { revalidate: 60 },
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) return DEFAULT_FOOTER;
    const body = (await response.json()) as { data?: Partial<FooterContent> };
    return { ...DEFAULT_FOOTER, ...(body.data ?? {}) };
  } catch {
    return DEFAULT_FOOTER;
  }
}
