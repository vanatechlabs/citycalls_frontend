"use client";

import dynamic from "next/dynamic";
import { serviceKind } from "@/lib/services/serviceKind";
import type { ServiceDetailsStepProps } from "../BookingForm/BookingForm";
import { Step2 } from "../BookingModal/Step2";

const loadServiceStep = () => import("./ServiceStep");
const ServiceStep = dynamic(() => loadServiceStep().then((m) => m.ServiceStep), {
  loading: () => <div aria-hidden className="h-[480px] animate-pulse rounded-xl bg-black/[0.04]" />,
});

// Fetched while step 1 is being filled in, so step 2 opens at once.
export const preloadServiceStep = () => void loadServiceStep().catch(() => {});

interface Props extends ServiceDetailsStepProps {
  serviceSlug: string;
  serviceName?: string;
}

// Step 2 of any booking: the questions for the service being booked.
export function ServiceDetailsStep({ serviceSlug, serviceName, onBack, onNext }: Props) {
  const kind = serviceKind(serviceSlug, serviceName);
  return kind === "refrigerator" ? <Step2 onBack={onBack} onNext={onNext} /> : <ServiceStep kind={kind} onBack={onBack} onNext={onNext} />;
}
