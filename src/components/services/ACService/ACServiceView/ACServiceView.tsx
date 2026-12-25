"use client";

import { useState } from "react";

import { AppDownloadStatsBanner } from "@/components/shared/AppDownloadStatsBanner";
// Same "How it works" as the home page (Admin → Website Section → How It Works).
import { HowItWorks } from "@/components/home/HowItWorks/HowItWorks";
import { CityCards } from "@/components/location/CityCards";
import { BookingForm } from "@/components/services/ACService/BookingForm/BookingForm";
import { BrandsWeService } from "@/components/services/ACService/BrandsWeService/BrandsWeService";
import { HeroSection } from "@/components/services/ACService/HeroSection/HeroSection";
import { OtherServices } from "@/components/services/ACService/OtherServices/OtherServices";
import { ParallaxBanner } from "@/components/services/ACService/ParallaxBanner/ParallaxBanner";
import { ServiceAreas } from "@/components/services/ACService/ServiceAreas/ServiceAreas";
import { ServiceSidebar } from "@/components/services/ACService/ServiceSidebar/ServiceSidebar";
import { acServicePageContent } from "@/components/services/ACService/content/acServicePageContent";
import type { CityCardsSection } from "@/lib/api/cityCards";
import type { PublicPageBackground } from "@/lib/api/pageBackgrounds";
import type { PublicServicePage } from "@/lib/api/servicePages";

interface ACServiceViewProps {
  slug?: string;
  content?: PublicServicePage | null;
  background?: PublicPageBackground | null;
  // Its city pages, shown as photo cards in place of the service areas.
  cityCards?: CityCardsSection | null;
}

export function ACServiceView({ slug = "ac-service", content, background, cityCards }: ACServiceViewProps) {
  const [currentStep, setCurrentStep] = useState(1);
  const pageContent = content ?? acServicePageContent;

  return (
    <div className="min-h-screen bg-white">
      <HeroSection slug={slug} content={pageContent} background={background} />

      <section className="container-x py-10">
        <div className="flex flex-col items-start gap-8 lg:flex-row">
          <div className="w-full lg:w-[65%]">
            <BookingForm serviceSlug={slug} onStepChange={setCurrentStep} />
          </div>
          <div className="w-full lg:w-[35%]">
            <ServiceSidebar currentStep={currentStep} />
          </div>
        </div>
      </section>

      <BrandsWeService />
      <HowItWorks />
      <AppDownloadStatsBanner title={pageContent.statsTitle} highlight={pageContent.statsHighlight} stats={pageContent.stats} />
      <ParallaxBanner content={pageContent} />
      {cityCards ? (
        <CityCards section={cityCards} />
      ) : (
        <ServiceAreas content={pageContent} />
      )}
      <OtherServices />
    </div>
  );
}
