"use client";

import { useState } from "react";
import {
  Check,
  Truck,
  Info,
  Briefcase,
  Copy,
  ExternalLink,
  MessageSquare,
  Phone,
  Pencil,
  AlertTriangle,
  ClipboardList,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { ProductB2BPanelProps } from "@/types/product-components";
import { COMPANY, buildWhatsAppUrl, buildTelUrl } from "@/lib/company";
import { useQuoteList } from "@/components/products/QuoteListContext";
import { trackFunnelEvent } from "@/lib/analytics";

const MIN_QTY = 1;
const MAX_QTY = 99999;

interface PreparedDraft {
  url: string;
  message: string;
  popupBlocked: boolean;
}

export default function ProductB2BPanel({
  product,
}: ProductB2BPanelProps): React.JSX.Element {
  const { addItem, hasItem, openDrawer } = useQuoteList();
  const inQuoteList = hasItem(product.slug);

  // RFQ Form states — default quantity is 1 so single-unit buyers can inquire directly.
  const [qtyInput, setQtyInput] = useState<string>("1");
  const [preparedDraft, setPreparedDraft] = useState<PreparedDraft | null>(
    null
  );
  const [copied, setCopied] = useState<boolean>(false);
  const [fullName, setFullName] = useState<string>("");
  const [contactInfo, setContactInfo] = useState<string>("");
  const [attemptedSubmit, setAttemptedSubmit] = useState<boolean>(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  const parsedQty = Number(qtyInput);
  const isValidQty =
    Number.isInteger(parsedQty) && parsedQty >= MIN_QTY && parsedQty <= MAX_QTY;

  const updateQty = (next: number): void => {
    const clamped = Math.min(MAX_QTY, Math.max(MIN_QTY, next));
    setQtyInput(String(clamped));
    if (attemptedSubmit) setValidationError(null);
  };

  const handleRfqSubmit = (e: React.FormEvent): void => {
    e.preventDefault();
    setAttemptedSubmit(true);

    if (!fullName.trim() || !contactInfo.trim()) {
      setValidationError("Please fill out your name and phone or email.");
      return;
    }

    if (!isValidQty) {
      setValidationError(
        `Please enter a whole-number quantity between ${MIN_QTY} and ${MAX_QTY}.`
      );
      return;
    }

    setValidationError(null);

    const canonicalProductUrl = `${COMPANY.url}/products/${product.slug}`;
    const message = [
      `Hello ${COMPANY.name}, I would like to check availability and pricing:`,
      `- *Name*: ${fullName.trim()}`,
      `- *Contact*: ${contactInfo.trim()}`,
      `- *Product*: ${product.name}`,
      `- *Model / SKU*: ${product.model}`,
      `- *OEM Ref*: ${product.ref}`,
      `- *Quantity*: ${parsedQty} ${parsedQty === 1 ? "unit" : "units"}`,
      `- *Product Link*: ${canonicalProductUrl}`,
    ].join("\n");

    const whatsappUrl = buildWhatsAppUrl(message);
    const popup = window.open(whatsappUrl, "_blank", "noopener,noreferrer");
    trackFunnelEvent({
      name: "quote_draft_open",
      params: { channel: "whatsapp", item_count: 1, scope: "single" },
    });

    setCopied(false);
    setPreparedDraft({
      url: whatsappUrl,
      message,
      popupBlocked: popup === null,
    });
  };

  const handleCopyMessage = async (): Promise<void> => {
    if (!preparedDraft) return;
    try {
      await navigator.clipboard.writeText(preparedDraft.message);
      setCopied(true);
      setTimeout((): void => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="flex flex-col space-y-6 mt-10">
      {/* 1. Shipping & Logistics Card */}
      <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 flex flex-col justify-start space-y-4">
        <div>
          <h4 className="text-teckon-dark-blue font-black text-sm uppercase tracking-wider mb-2 flex items-center gap-2">
            <Truck className="h-4.5 w-4.5 text-[#FFBE00]" />
            Shipping &amp; Logistics
          </h4>
          <p className="text-slate-500 text-xs leading-relaxed">
            Indicative transit estimates only. Final dispatch and delivery
            depend on availability confirmation, destination, and transport
            schedules.
          </p>
        </div>

        {/* Delivery Timeline Estimator Table */}
        <div className="space-y-1.5 pt-4 border-t border-gray-100 w-full">
          <span className="text-[10px] font-black text-slate-500 uppercase tracking-wider block">
            Estimated Delivery Times (Subject to Availability)
          </span>
          <div className="border border-gray-100 rounded-xl overflow-hidden text-[10px] w-full">
            <div className="grid grid-cols-3 bg-gray-50 border-b border-gray-100 font-black text-slate-600 py-1.5 px-3">
              <div>Region</div>
              <div className="text-center">Single Part</div>
              <div className="text-center">Bulk Order</div>
            </div>
            <div className="grid grid-cols-3 py-2 px-3 border-b border-gray-50 text-gray-700 font-bold">
              <div>Gujarat</div>
              <div className="text-center text-emerald-700">1–2 Days</div>
              <div className="text-center text-slate-600">2–4 Days</div>
            </div>
            <div className="grid grid-cols-3 py-2 px-3 text-gray-700 font-bold">
              <div>Rest of India</div>
              <div className="text-center text-slate-600">2–4 Days</div>
              <div className="text-center text-slate-600">4–6 Days</div>
            </div>
          </div>

          <div className="flex items-start gap-1.5 bg-amber-50 border border-amber-200/60 rounded-lg px-3 py-2 mt-1">
            <Info size={12} className="text-amber-600 mt-0.5 shrink-0" />
            <span className="text-[10px] text-amber-800 leading-relaxed">
              Delivery timelines may vary during Gujarat public holidays or
              local transport closures. Confirm exact dispatch date with sales.
            </span>
          </div>
        </div>
      </div>

      {/* 2. Single & Bulk WhatsApp Quote Enquiry Panel */}
      <div
        id="quote-panel"
        className="bg-[#0B0F19] rounded-3xl p-6 md:p-8 border border-white/5 shadow-xl relative overflow-hidden text-slate-300"
      >
        {/* Glow circles */}
        <div className="absolute -bottom-16 -left-16 w-36 h-36 bg-[#FFBE00]/5 rounded-full filter blur-2xl pointer-events-none" />
        <div className="absolute -top-16 -right-16 w-36 h-36 bg-[#FF6B35]/5 rounded-full filter blur-2xl pointer-events-none" />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-5 text-center lg:text-left space-y-2">
            <span className="text-[#FFBE00] font-mono text-[9px] uppercase tracking-widest font-black flex items-center justify-center lg:justify-start gap-1.5">
              <Briefcase className="w-3 h-3 text-[#FFBE00] shrink-0" />
              <span>Single &amp; Bulk Enquiry</span>
            </span>
            <h4 className="text-white font-black text-xl leading-tight">
              Check Availability &amp; Quote
            </h4>
            <p className="text-slate-400 text-xs max-w-sm mx-auto lg:mx-0 leading-relaxed">
              Prepare a WhatsApp enquiry for 1 unit or bulk quantities. Our
              sales team will confirm stock, fitment, and pricing.
            </p>
          </div>

          <div className="lg:col-span-7">
            <AnimatePresence mode="wait">
              {!preparedDraft ? (
                <motion.form
                  key="rfq-form"
                  onSubmit={handleRfqSubmit}
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  className="space-y-3"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      placeholder="Full Name"
                      required
                      value={fullName}
                      onChange={(
                        e: React.ChangeEvent<HTMLInputElement>
                      ): void => {
                        setFullName(e.target.value);
                        if (attemptedSubmit) setValidationError(null);
                      }}
                      aria-label="Full Name"
                      aria-invalid={
                        attemptedSubmit && !fullName.trim() ? "true" : "false"
                      }
                      aria-describedby={
                        validationError ? "b2b-validation-error" : undefined
                      }
                      className={`w-full px-4 py-2.5 bg-white/5 border rounded-xl text-xs text-white placeholder-slate-400 focus:outline-none focus:ring-1 ${
                        attemptedSubmit && !fullName.trim()
                          ? "border-red-500 focus:ring-red-500 focus:border-red-500"
                          : "border-white/10 focus:ring-[#FFBE00] focus:border-[#FFBE00]"
                      }`}
                    />
                    <input
                      type="text"
                      placeholder="Phone or Email"
                      required
                      value={contactInfo}
                      onChange={(
                        e: React.ChangeEvent<HTMLInputElement>
                      ): void => {
                        setContactInfo(e.target.value);
                        if (attemptedSubmit) setValidationError(null);
                      }}
                      aria-label="Phone or Email"
                      aria-invalid={
                        attemptedSubmit && !contactInfo.trim()
                          ? "true"
                          : "false"
                      }
                      aria-describedby={
                        validationError ? "b2b-validation-error" : undefined
                      }
                      className={`w-full px-4 py-2.5 bg-white/5 border rounded-xl text-xs text-white placeholder-slate-400 focus:outline-none focus:ring-1 ${
                        attemptedSubmit && !contactInfo.trim()
                          ? "border-red-500 focus:ring-red-500 focus:border-red-500"
                          : "border-white/10 focus:ring-[#FFBE00] focus:border-[#FFBE00]"
                      }`}
                    />
                  </div>

                  <div className="flex flex-wrap sm:flex-nowrap gap-3 items-center">
                    {/* Quantity Stepper + Direct Input (min 1) */}
                    <div className="flex items-center bg-white/5 border border-white/10 rounded-xl shrink-0">
                      <button
                        type="button"
                        aria-label="Decrease quantity"
                        onClick={(): void =>
                          updateQty((isValidQty ? parsedQty : MIN_QTY) - 1)
                        }
                        className="px-3 py-2 text-white hover:text-[#FFBE00] text-xs font-black disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                        disabled={!isValidQty || parsedQty <= MIN_QTY}
                      >
                        -
                      </button>
                      <input
                        type="number"
                        inputMode="numeric"
                        min={MIN_QTY}
                        max={MAX_QTY}
                        step={1}
                        aria-label="Quantity"
                        value={qtyInput}
                        onChange={(
                          e: React.ChangeEvent<HTMLInputElement>
                        ): void => {
                          setQtyInput(e.target.value);
                          if (attemptedSubmit) setValidationError(null);
                        }}
                        className="w-14 bg-transparent text-center text-xs font-black text-white focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                      />
                      <button
                        type="button"
                        aria-label="Increase quantity"
                        onClick={(): void =>
                          updateQty((isValidQty ? parsedQty : 0) + 1)
                        }
                        className="px-3 py-2 text-white hover:text-[#FFBE00] text-xs font-black cursor-pointer"
                      >
                        +
                      </button>
                    </div>

                    {/* Selected Product Label */}
                    <div className="text-[10px] text-slate-400 font-mono flex-grow truncate px-1 select-none">
                      {product.name} ({product.model})
                    </div>
                  </div>

                  {validationError && (
                    <p
                      id="b2b-validation-error"
                      role="alert"
                      className="text-red-400 text-xs font-semibold px-1"
                    >
                      {validationError}
                    </p>
                  )}

                  <button
                    type="submit"
                    className="w-full flex items-center justify-center gap-2 bg-[#075E54] hover:bg-[#064e46] text-white font-black py-3 rounded-xl transition-colors text-xs uppercase tracking-wide cursor-pointer shadow-md"
                  >
                    <MessageSquare size={14} />
                    <span>Prepare WhatsApp Enquiry</span>
                  </button>

                  <button
                    type="button"
                    onClick={(): void => {
                      if (inQuoteList) {
                        openDrawer();
                        return;
                      }
                      addItem(
                        product.slug,
                        isValidQty ? parsedQty : MIN_QTY,
                        "detail"
                      );
                    }}
                    className="w-full flex items-center justify-center gap-2 bg-white/10 hover:bg-white/15 border border-white/15 text-white font-bold py-2.5 rounded-xl transition-colors text-xs cursor-pointer"
                  >
                    <ClipboardList size={14} className="text-[#FFBE00]" />
                    <span>
                      {inQuoteList
                        ? "In Quotes — View Quotes"
                        : "Add to Quotes (Multi-Part)"}
                    </span>
                  </button>

                  <p className="text-[10px] text-slate-400 text-center leading-relaxed">
                    Opens a WhatsApp draft on your device. Nothing is sent until
                    you tap Send in WhatsApp.
                  </p>
                </motion.form>
              ) : (
                <motion.div
                  key="rfq-prepared"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="bg-white/5 border border-[#FFBE00]/30 rounded-2xl p-5 text-center space-y-4 shadow-inner"
                >
                  <div className="w-10 h-10 rounded-full bg-[#FFBE00]/20 flex items-center justify-center mx-auto">
                    <Check size={20} className="text-[#FFBE00]" />
                  </div>
                  <div className="space-y-1">
                    <h5 className="text-white font-black text-sm">
                      WhatsApp Message Prepared
                    </h5>
                    <p className="text-slate-300 text-xs leading-relaxed">
                      Tap <strong>Send</strong> in WhatsApp to complete your
                      enquiry for{" "}
                      <strong>
                        {parsedQty}× {product.name}
                      </strong>{" "}
                      ({product.model}).
                    </p>
                  </div>

                  {preparedDraft.popupBlocked && (
                    <div className="flex items-start gap-2 bg-amber-500/10 border border-amber-400/30 rounded-xl px-3 py-2 text-left">
                      <AlertTriangle
                        size={14}
                        className="text-amber-400 mt-0.5 shrink-0"
                      />
                      <span className="text-[11px] text-amber-200 leading-relaxed">
                        Your browser blocked the WhatsApp tab. Use{" "}
                        <strong>Open WhatsApp</strong> below, or copy the
                        message manually.
                      </span>
                    </div>
                  )}

                  <div className="flex flex-col sm:flex-row gap-2 justify-center">
                    <a
                      href={preparedDraft.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 flex items-center justify-center gap-1.5 bg-[#075E54] hover:bg-[#064e46] text-white font-bold px-4 py-2.5 rounded-xl text-xs transition-colors"
                    >
                      <ExternalLink size={13} />
                      <span>Open WhatsApp</span>
                    </a>
                    <button
                      type="button"
                      onClick={handleCopyMessage}
                      className="flex-1 flex items-center justify-center gap-1.5 bg-white/10 hover:bg-white/15 border border-white/10 text-white font-bold px-4 py-2.5 rounded-xl text-xs transition-colors cursor-pointer"
                    >
                      {copied ? <Check size={13} /> : <Copy size={13} />}
                      <span>{copied ? "Copied!" : "Copy Message"}</span>
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center justify-center gap-4 pt-1 border-t border-white/10 text-[11px]">
                    <a
                      href={buildTelUrl()}
                      className="inline-flex items-center gap-1 text-[#FFBE00] hover:underline font-semibold"
                    >
                      <Phone size={12} />
                      <span>Call {COMPANY.phones.main}</span>
                    </a>
                    <button
                      type="button"
                      onClick={(): void => setPreparedDraft(null)}
                      className="inline-flex items-center gap-1 text-slate-300 hover:text-white font-semibold cursor-pointer"
                    >
                      <Pencil size={12} />
                      <span>Edit Details</span>
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}
