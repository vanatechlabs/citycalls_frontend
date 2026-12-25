import type { ServiceSidebarContent } from "@/components/services/RefrigeratorService/ServiceSidebar/ServiceSidebar";

const contact = {
  contactTitle: "Contact Us",
  phone: "+91 74288 08884",
  whatsapp: "+91 74288 08884",
  email: "support@citycalls.in",
  hours: "Mon-Sat: 9:00 AM – 8:00 PM",
  coverageTitle: "Our Service Coverage",
  coverageLines: ["All major areas in Delhi NCR", "and nearby locations."],
};

export const refrigeratorSidebarContent: ServiceSidebarContent = {
  ...contact,
  whyChooseTitle: "Why Choose CityCalls?",
  whyChooseItems: [
    "Doorstep repair by experts",
    "Genuine spare parts",
    "No hidden charges",
    "Service warranty up to 90 days",
  ],
  faqs: [
    { q: "Do you service all refrigerator brands?", a: "Yes, our verified technicians repair all major refrigerator brands and models." },
    { q: "How long does refrigerator service take?", a: "Most refrigerator repairs are completed within 60–90 minutes, depending on the fault." },
    { q: "Do you use genuine spare parts?", a: "Yes, we use genuine or company-approved spare parts and explain the price before replacement." },
    { q: "Do you provide warranty on service?", a: "Yes, eligible refrigerator repairs include up to a 90-day service warranty." },
  ],
};

// A service added in admin that has no copy of its own yet.
export const generalSidebarContent: ServiceSidebarContent = {
  ...contact,
  whyChooseTitle: "Why Choose CityCalls?",
  whyChooseItems: [
    "Background-verified professionals",
    "Price explained before work starts",
    "No hidden charges",
    "Doorstep service across Delhi NCR",
  ],
  faqs: [
    { q: "How do I book this service?", a: "Fill in the form on this page, or call or WhatsApp us on +91 74288 08884. We confirm your visit time on the phone." },
    { q: "Which areas do you cover?", a: "We visit homes across Delhi, Noida, Greater Noida, Ghaziabad, Gurugram and Faridabad." },
    { q: "Will I know the price before the work starts?", a: "Yes. The professional checks what is needed and shares the price first. Work starts only after you agree." },
    { q: "Are your professionals verified?", a: "Yes, every CityCalls professional is background-verified and trained." },
  ],
};
