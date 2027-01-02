"use client";

import { useState } from "react";
import { ChevronDown, HelpCircle } from "lucide-react";

const FAQ_ITEMS = [
  {
    q: "What details should I share for a fast fitment check?",
    a: "Share the OEM reference number, machine model or serial number, and a clear photo of the existing part or pump nameplate. This helps our team confirm port orientation, shaft type, and compatibility before dispatch.",
  },
  {
    q: "Can I ask about multiple spare parts in one enquiry?",
    a: "Yes. Tap + Quote on any product card or Add to Quotes on a product page to combine multiple parts into a single pre-filled WhatsApp draft.",
  },
  {
    q: "Do I need to pay online or create an account?",
    a: "No. All enquiries are quote-based so our sales team can verify current stock, fitment, and dispatch timelines directly with you via WhatsApp or phone.",
  },
];

export default function FitmentFaq(): React.JSX.Element {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="mt-12 bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-sm">
      <div className="flex items-center gap-2 mb-4">
        <HelpCircle className="w-5 h-5 text-[#D03E0B] shrink-0" />
        <h3 className="text-lg font-black text-[#0B0F19]">
          Fitment &amp; Quote Help
        </h3>
      </div>

      <div className="divide-y divide-slate-200/80">
        {FAQ_ITEMS.map((item, idx) => {
          const isOpen = openIndex === idx;
          return (
            <div key={item.q} className="py-3 first:pt-0 last:pb-0">
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={(): void => setOpenIndex(isOpen ? null : idx)}
                className="w-full flex items-center justify-between gap-4 text-left font-bold text-sm text-[#0B0F19] hover:text-[#D03E0B] transition-colors cursor-pointer"
              >
                <span>{item.q}</span>
                <ChevronDown
                  className={`w-4 h-4 text-slate-500 shrink-0 transition-transform duration-200 ${
                    isOpen ? "rotate-180" : ""
                  }`}
                />
              </button>
              {isOpen && (
                <p className="mt-2 text-xs sm:text-sm text-slate-600 leading-relaxed pr-6">
                  {item.a}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
