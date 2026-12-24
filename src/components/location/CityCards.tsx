import Link from "next/link";
import { ArrowRight, MapPin } from "lucide-react";
import type { CityCardsSection } from "@/lib/api/cityCards";
import { CitySkyline } from "./CitySkyline";

// "In your city" on a Home Appliance service page: a photo card per city,
// opening that city's page. All of it comes from Admin → Blog Section → City
// Cards; a city without any photo gets a drawn skyline.
export function CityCards({ section }: { section: CityCardsSection }) {
  const { serviceName, headingText, description, cards } = section;

  return (
    <section aria-labelledby="city-cards-heading" className="w-full border-t border-black/5 bg-[#f7f9f4] py-12 md:py-16">
      <div className="container-x">
        <div className="mb-8 text-center md:mb-10">
          <h2 id="city-cards-heading" className="text-[24px] font-semibold uppercase leading-tight tracking-tight text-ink md:text-[32px]">
            {serviceName} <span className="text-[#3e8914]">{headingText}</span>
          </h2>
          {description && <p className="mx-auto mt-2 max-w-lg text-[13px] font-normal text-ink/65 md:text-[14px]">{description}</p>}
        </div>

        <ul className="flex flex-wrap justify-center gap-5 lg:gap-6">
          {cards.map(({ id, href, title, city, image, imageAlt }) => (
            <li key={id} className="w-full sm:w-[calc(50%-0.625rem)] lg:w-[calc(33.333%-1rem)]">
              <Link
                href={href}
                title={title}
                className="group block overflow-hidden rounded-xl border border-black/10 bg-white shadow-sm transition-[box-shadow,border-color,transform] duration-300 hover:-translate-y-1 hover:border-[#3e8914] hover:shadow-xl focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary"
              >
                <span className="relative block h-36 overflow-hidden bg-[#e3f1d6] lg:h-40">
                  {image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      loading="lazy"
                      decoding="async"
                      src={image}
                      alt={imageAlt}
                      className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    />
                  ) : (
                    <CitySkyline className="absolute inset-x-0 bottom-0 h-32 w-full text-[#3e8914]" />
                  )}
                </span>

                <span className="flex items-center gap-3 border-t-[3px] border-[#3e8914] px-4 py-3">
                  <MapPin aria-hidden className="h-6 w-6 shrink-0 text-[#3e8914]" />
                  <span className="min-w-0 flex-1">
                    <span className="block text-[18px] font-semibold leading-tight tracking-tight text-ink">{city}</span>
                    <span className="block text-[13px] font-normal text-ink/65">{serviceName}</span>
                  </span>
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#3e8914]/10 text-[#2f6b0f] transition-colors duration-300 group-hover:bg-[#3e8914] group-hover:text-white">
                    <ArrowRight aria-hidden className="h-4 w-4" />
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
