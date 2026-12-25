"use client";

import { HeroSection as SharedHeroSection } from "@/components/services/RefrigeratorService/HeroSection/HeroSection";
import type { PublicPageBackground } from "@/lib/api/pageBackgrounds";
import type { PublicServicePage } from "@/lib/api/servicePages";

interface HeroSectionProps {
  slug: string;
  content: PublicServicePage;
  background?: PublicPageBackground | null;
}

export function HeroSection({ slug, content, background }: HeroSectionProps) {
  return (
    <SharedHeroSection
      service={{
        slug,
        name: content.serviceName,
        image: content.serviceImage ?? content.heroImage,
        short: content.heroDescription,
      }}
      content={content}
      background={background}
    />
  );
}
