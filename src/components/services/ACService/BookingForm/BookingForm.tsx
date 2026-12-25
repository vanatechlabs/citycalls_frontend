"use client";

import { BookingForm as SharedBookingForm } from "@/components/booking/BookingForm/BookingForm";
import { ACIssueDetails } from "./ACIssueDetails";

interface ACBookingFormProps {
  serviceSlug: string;
  onStepChange?: (step: number) => void;
}

export function BookingForm({ serviceSlug, onStepChange }: ACBookingFormProps) {
  return (
    <SharedBookingForm
      serviceSlug={serviceSlug}
      serviceName="AC Service & Repair"
      onStepChange={onStepChange}
      ServiceDetailsComponent={ACIssueDetails}
    />
  );
}
