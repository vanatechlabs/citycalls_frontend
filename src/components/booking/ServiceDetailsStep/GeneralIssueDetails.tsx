"use client";

import { useState } from "react";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import type { ServiceDetailsStepProps } from "../BookingForm/BookingForm";
import { useBookingData } from "../BookingData/BookingDataContext";

const NEEDS = ["Repair", "Service / Cleaning", "Installation", "Inspection", "Something else"];

// Step 2 for a service added in admin that has no questions of its own yet.
export function GeneralIssueDetails({ onBack, onNext }: ServiceDetailsStepProps) {
  const booking = useBookingData();
  const saved = booking?.service;
  const [needs, setNeeds] = useState<string[]>(saved?.issues ?? []);
  const [description, setDescription] = useState(saved?.issueDescription ?? "");
  const [error, setError] = useState(false);

  function toggle(need: string) {
    setNeeds((current) => (current.includes(need) ? current.filter((n) => n !== need) : [...current, need]));
    setError(false);
  }

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (needs.length === 0) return setError(true);
    booking?.setService({ issues: needs, issueDescription: description });
    onNext();
  }

  return (
    <div
      className="relative mt-1 overflow-hidden rounded-xl bg-white"
      style={{ boxShadow: "rgba(0, 0, 0, 0.05) 0px 0px 0px 1px, rgb(209, 213, 219) 0px 0px 0px 1px inset" }}
    >
      <div className="p-4 md:p-5">
        <h3 className="text-[14px] font-bold text-ink">Step 2: Service Details</h3>
        <p className="mb-6 mt-0.5 text-[11px] font-medium text-ink/60">Tell us what you need so we send the right professional</p>

        <form id="general-step2-form" onSubmit={handleSubmit} className="space-y-5">
          <div>
            <div className="mb-1.5 flex items-center justify-between gap-3">
              <span className="block text-[11px] font-bold text-ink">
                What do you need? <span className="text-red-500">*</span> <span className="ml-1 text-[10px] font-normal text-ink/50">(Select all that apply)</span>
              </span>
              {error && <span role="alert" className="text-[10px] font-semibold text-red-500">Select at least one option</span>}
            </div>
            <div className="grid grid-cols-2 gap-2 md:grid-cols-3">
              {NEEDS.map((need) => {
                const selected = needs.includes(need);
                return (
                  <button
                    key={need}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => toggle(need)}
                    className={`relative rounded border px-2 py-3 text-[11px] font-bold transition-colors ${selected ? "border-[#3e8914] bg-[#3e8914]/5 text-[#3e8914]" : "border-black/20 text-ink hover:border-black/30"}`}
                  >
                    {selected && <span className="absolute -right-1.5 -top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-[#3e8914] text-white"><Check className="h-2.5 w-2.5" strokeWidth={3} /></span>}
                    {need}
                  </button>
                );
              })}
            </div>
          </div>

          <label className="block">
            <span className="mb-1.5 block text-[11px] font-bold text-ink">Describe the work <span className="text-red-500">*</span></span>
            <textarea
              required
              rows={4}
              maxLength={500}
              placeholder="E.g. what needs doing, how big the job is and anything we should know before the visit"
              className="w-full resize-none rounded border border-black/20 px-3 py-2 text-[12px] font-medium outline-none transition-colors placeholder:font-normal placeholder:text-ink/40 focus:border-primary-dark"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
            />
          </label>
        </form>
      </div>

      <div className="flex items-center justify-between gap-4 border-t border-black/5 bg-black/[0.01] p-4">
        <button type="button" onClick={onBack} className="flex items-center gap-1.5 rounded border border-black/20 bg-white px-4 py-1.5 text-[12px] font-bold text-ink shadow-sm transition-colors hover:bg-black/5"><ArrowLeft className="h-3.5 w-3.5" /> Back</button>
        <button form="general-step2-form" type="submit" className="flex items-center gap-1.5 rounded bg-[#3e8914] px-5 py-1.5 text-[12px] font-bold text-white shadow-sm transition-colors hover:bg-[#347311]">Choose Date &amp; Time <ArrowRight className="h-3.5 w-3.5" /></button>
      </div>
    </div>
  );
}
