"use client";

import { CalendarCheck, MessageCircle, Phone } from "lucide-react";
import type { QuickBookService } from "@/components/booking/QuickBook/QuickBook";
import type { PublicSocialLinks } from "@/lib/api/socialLinks";

interface LeadBarProps {
  serviceName: string;
  servicePath: string;
  // "Indirapuram, Ghaziabad"
  place: string;
  // Admin → Social Media: the call and WhatsApp numbers.
  contact: PublicSocialLinks;
}

const BUTTON = "inline-flex h-12 flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-lg px-5 text-[14px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary sm:flex-none";

// Book / Call / WhatsApp right under a location page's hero. "Book a visit"
// opens the site's Quick Book form with this service chosen; it lands in Admin → Quick Booking.
export function LeadBar({ serviceName, servicePath, place, contact }: LeadBarProps) {
  const message = `Hello! I need ${serviceName} in ${place}.`;
  const openQuickBook = () => {
    const detail: QuickBookService = { name: serviceName, path: servicePath };
    window.dispatchEvent(new CustomEvent("quick-book:open", { detail }));
  };
  return (
    <section aria-label={`Book ${serviceName} in ${place}`} className="border-b border-black/5 bg-[#f1f7ea]">
      <div className="container-x flex flex-col gap-4 py-5 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="text-[18px] font-semibold leading-snug text-ink md:text-[20px]">Need {serviceName} in {place}?</p>
          <p className="mt-0.5 text-[14px] text-ink/70">Leave your number and we will call you back, or reach us right now.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button type="button" onClick={openQuickBook} className={`${BUTTON} basis-full bg-[#2f6b0f] text-white hover:bg-[#24540b] sm:basis-auto`}>
            <CalendarCheck aria-hidden className="h-5 w-5" /> Book a visit
          </button>
          {contact.callNumber && (
            <a href={`tel:${contact.callNumber}`} className={`${BUTTON} border border-[#2f6b0f] bg-white text-[#2f6b0f] hover:bg-[#e3f1d6]`}>
              <Phone aria-hidden className="h-5 w-5" /> Call now
            </a>
          )}
          {contact.whatsappNumber && (
            <a href={`https://wa.me/${contact.whatsappNumber}?text=${encodeURIComponent(message)}`} target="_blank" rel="noopener noreferrer" className={`${BUTTON} border border-[#2f6b0f] bg-white text-[#2f6b0f] hover:bg-[#e3f1d6]`}>
              <MessageCircle aria-hidden className="h-5 w-5" /> WhatsApp
            </a>
          )}
        </div>
      </div>
    </section>
  );
}
