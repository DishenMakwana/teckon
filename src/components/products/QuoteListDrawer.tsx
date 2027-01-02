"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  X,
  Trash2,
  ClipboardList,
  MessageSquare,
  Copy,
  Check,
  ExternalLink,
  AlertTriangle,
  Phone,
  Pencil,
} from "lucide-react";
import SafeImage from "@/components/ui/SafeImage";
import { COMPANY, buildTelUrl, buildWhatsAppUrl } from "@/lib/company";
import { useQuoteList } from "@/components/products/QuoteListContext";
import { trackFunnelEvent } from "@/lib/analytics";

interface PreparedQuoteDraft {
  url: string;
  message: string;
  popupBlocked: boolean;
}

export default function QuoteListDrawer(): React.JSX.Element {
  const {
    resolvedItems,
    totalUnits,
    isOpen,
    closeDrawer,
    updateQty,
    removeItem,
    clearList,
  } = useQuoteList();
  const [copied, setCopied] = useState<boolean>(false);
  const [fullName, setFullName] = useState<string>("");
  const [contactInfo, setContactInfo] = useState<string>("");
  const [attemptedSubmit, setAttemptedSubmit] = useState<boolean>(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [preparedDraft, setPreparedDraft] = useState<PreparedQuoteDraft | null>(
    null
  );

  useEffect((): (() => void) | undefined => {
    if (!isOpen) return undefined;
    const handleKeyDown = (e: KeyboardEvent): void => {
      if (e.key === "Escape") closeDrawer();
    };
    window.addEventListener("keydown", handleKeyDown);
    return (): void => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, closeDrawer]);

  const draftMessage: string = useMemo((): string => {
    if (resolvedItems.length === 0) return "";
    const lines: string[] = [
      `Hello ${COMPANY.name}, I would like to check availability and pricing for the following parts:`,
    ];
    if (fullName.trim()) lines.push(`- *Name*: ${fullName.trim()}`);
    if (contactInfo.trim()) lines.push(`- *Contact*: ${contactInfo.trim()}`);
    lines.push("");
    resolvedItems.forEach((item, index) => {
      const productUrl = `${COMPANY.url}/products/${item.slug}`;
      lines.push(
        `${index + 1}. ${item.product.name} | SKU: ${item.product.model} | OEM: ${item.product.ref} | Qty: ${item.qty}\n   Link: ${productUrl}`
      );
    });
    lines.push("");
    lines.push(
      `Total line items: ${resolvedItems.length} (${totalUnits} ${totalUnits === 1 ? "unit" : "units"})`
    );
    return lines.join("\n");
  }, [resolvedItems, totalUnits, fullName, contactInfo]);

  const handlePrepareWhatsApp = (e: React.FormEvent): void => {
    e.preventDefault();
    setAttemptedSubmit(true);

    if (!fullName.trim() || !contactInfo.trim()) {
      setValidationError("Please fill out your name and phone or email.");
      return;
    }

    setValidationError(null);
    const url = buildWhatsAppUrl(draftMessage);
    const popup = window.open(url, "_blank", "noopener,noreferrer");

    trackFunnelEvent({
      name: "quote_draft_open",
      params: {
        channel: "whatsapp",
        item_count: resolvedItems.length,
        scope: resolvedItems.length > 1 ? "multi" : "single",
      },
    });

    setCopied(false);
    setPreparedDraft({
      url,
      message: draftMessage,
      popupBlocked: popup === null,
    });
  };

  const handleCopy = async (): Promise<void> => {
    const textToCopy = preparedDraft?.message ?? draftMessage;
    if (!textToCopy) return;
    try {
      await navigator.clipboard.writeText(textToCopy);
      setCopied(true);
      trackFunnelEvent({
        name: "quote_draft_open",
        params: {
          channel: "copy",
          item_count: resolvedItems.length,
          scope: resolvedItems.length > 1 ? "multi" : "single",
        },
      });
      setTimeout((): void => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Quotes"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={closeDrawer}
            className="absolute inset-0 bg-[#0B0F19]/60 backdrop-blur-sm"
          />

          {/* Drawer panel */}
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            className="relative z-10 w-full max-w-md bg-white h-full shadow-2xl flex flex-col"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 bg-[#0B0F19] text-white">
              <div className="flex items-center gap-2.5">
                <ClipboardList className="w-5 h-5 text-[#FFBE00]" />
                <div>
                  <h2 className="font-black text-base leading-tight">Quotes</h2>
                  <p className="text-[11px] text-slate-300 tabular-nums">
                    {resolvedItems.length}{" "}
                    {resolvedItems.length === 1 ? "part" : "parts"} ·{" "}
                    {totalUnits} {totalUnits === 1 ? "unit" : "units"}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {resolvedItems.length > 0 && (
                  <button
                    type="button"
                    onClick={(): void => {
                      setPreparedDraft(null);
                      clearList();
                    }}
                    aria-label="Clear all items from quotes"
                    className="inline-flex items-center gap-1 px-2.5 h-8 rounded-lg bg-white/10 hover:bg-red-600 text-slate-200 hover:text-white text-xs font-bold transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Clear</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={closeDrawer}
                  aria-label="Close quotes"
                  className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50">
              {resolvedItems.length === 0 ? (
                <div className="text-center py-16 px-4">
                  <div className="w-12 h-12 rounded-2xl bg-slate-200/70 flex items-center justify-center mx-auto mb-3">
                    <ClipboardList className="w-6 h-6 text-slate-500" />
                  </div>
                  <p className="font-bold text-[#0B0F19] text-sm">
                    Your quotes list is empty
                  </p>
                  <p className="text-xs text-slate-600 mt-1">
                    Tap <strong>+ Quote</strong> on any part to combine multiple
                    items into one WhatsApp enquiry.
                  </p>
                </div>
              ) : (
                resolvedItems.map((item) => (
                  <div
                    key={item.slug}
                    className="bg-white rounded-2xl border border-slate-200/80 p-3 flex gap-3 items-start shadow-xs"
                  >
                    <Link
                      href={`/products/${item.slug}`}
                      onClick={closeDrawer}
                      className="relative w-14 h-14 rounded-xl border border-slate-100 overflow-hidden shrink-0"
                      style={{
                        backgroundColor:
                          item.product.backgroundColor || "#F2F3F4",
                      }}
                    >
                      <SafeImage
                        src={item.product.image}
                        alt={item.product.name}
                        fill
                        sizes="56px"
                        className="object-contain p-1"
                      />
                    </Link>

                    <div className="flex-1 min-w-0">
                      <Link
                        href={`/products/${item.slug}`}
                        onClick={closeDrawer}
                        className="font-bold text-xs text-[#0B0F19] hover:text-[#D03E0B] line-clamp-2 leading-snug"
                      >
                        {item.product.name}
                      </Link>
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 mt-1 text-[10px] font-mono tabular-nums">
                        <span className="font-bold text-[#D03E0B]">
                          {item.product.model}
                        </span>
                        <span className="text-slate-600 truncate">
                          OEM: {item.product.ref}
                        </span>
                      </div>

                      <div className="flex items-center justify-between gap-2 mt-2.5">
                        <div className="inline-flex items-center border border-slate-200 rounded-lg bg-slate-50">
                          <button
                            type="button"
                            aria-label={`Decrease quantity for ${item.product.name}`}
                            onClick={(): void =>
                              updateQty(item.slug, item.qty - 1)
                            }
                            disabled={item.qty <= 1}
                            className="px-2.5 py-1 text-xs font-black text-slate-700 hover:text-[#0B0F19] disabled:opacity-30 cursor-pointer"
                          >
                            -
                          </button>
                          <input
                            type="number"
                            inputMode="numeric"
                            min={1}
                            max={99999}
                            value={item.qty}
                            aria-label={`Quantity for ${item.product.name}`}
                            onChange={(e): void =>
                              updateQty(
                                item.slug,
                                Number.parseInt(e.target.value, 10) || 1
                              )
                            }
                            className="w-12 bg-transparent text-center text-xs font-black text-[#0B0F19] focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                          />
                          <button
                            type="button"
                            aria-label={`Increase quantity for ${item.product.name}`}
                            onClick={(): void =>
                              updateQty(item.slug, item.qty + 1)
                            }
                            className="px-2.5 py-1 text-xs font-black text-slate-700 hover:text-[#0B0F19] cursor-pointer"
                          >
                            +
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={(): void => removeItem(item.slug)}
                          aria-label={`Remove ${item.product.name}`}
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 hover:text-red-700 px-2 py-1 rounded-lg hover:bg-red-50 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Remove</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Footer */}
            {resolvedItems.length > 0 && (
              <div className="p-4 border-t border-slate-200 bg-white space-y-3">
                {!preparedDraft ? (
                  <form
                    onSubmit={handlePrepareWhatsApp}
                    className="space-y-2.5"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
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
                          validationError
                            ? "quote-drawer-validation-error"
                            : undefined
                        }
                        className={`w-full px-3 py-2 bg-slate-50 border rounded-xl text-xs text-[#0B0F19] placeholder-slate-500 focus:outline-none focus:ring-1 ${
                          attemptedSubmit && !fullName.trim()
                            ? "border-red-500 focus:ring-red-500 focus:border-red-500"
                            : "border-slate-200 focus:ring-[#0B0F19] focus:border-[#0B0F19]"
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
                          validationError
                            ? "quote-drawer-validation-error"
                            : undefined
                        }
                        className={`w-full px-3 py-2 bg-slate-50 border rounded-xl text-xs text-[#0B0F19] placeholder-slate-500 focus:outline-none focus:ring-1 ${
                          attemptedSubmit && !contactInfo.trim()
                            ? "border-red-500 focus:ring-red-500 focus:border-red-500"
                            : "border-slate-200 focus:ring-[#0B0F19] focus:border-[#0B0F19]"
                        }`}
                      />
                    </div>

                    {validationError && (
                      <p
                        id="quote-drawer-validation-error"
                        role="alert"
                        className="text-red-600 text-[11px] font-semibold"
                      >
                        {validationError}
                      </p>
                    )}

                    <button
                      type="submit"
                      className="w-full inline-flex items-center justify-center gap-2 bg-[#075E54] hover:bg-[#064e46] text-white font-black text-xs uppercase tracking-wide py-3 rounded-xl transition-colors shadow-sm cursor-pointer"
                    >
                      <MessageSquare className="w-4 h-4 shrink-0" />
                      <span>Prepare WhatsApp Enquiry</span>
                    </button>

                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={handleCopy}
                        className="inline-flex items-center justify-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-[#0B0F19] font-bold text-xs py-2 rounded-xl transition-colors cursor-pointer"
                      >
                        {copied ? (
                          <Check className="w-3.5 h-3.5 text-emerald-700" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                        <span>{copied ? "Copied!" : "Copy Draft"}</span>
                      </button>
                      <Link
                        href="/contact"
                        onClick={closeDrawer}
                        className="inline-flex items-center justify-center bg-slate-100 hover:bg-slate-200 text-[#0B0F19] font-bold text-xs py-2 rounded-xl transition-colors"
                      >
                        Contact Form
                      </Link>
                    </div>
                  </form>
                ) : (
                  <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5 text-center space-y-2.5">
                    <div className="flex items-center justify-center gap-1.5 text-emerald-700 font-black text-xs">
                      <Check className="w-4 h-4 shrink-0" />
                      <span>WhatsApp Message Prepared</span>
                    </div>
                    <p className="text-[11px] text-slate-600 leading-relaxed">
                      Tap <strong>Send</strong> in WhatsApp to complete your
                      enquiry for{" "}
                      <strong>
                        {resolvedItems.length}{" "}
                        {resolvedItems.length === 1 ? "part" : "parts"}
                      </strong>
                      .
                    </p>

                    {preparedDraft.popupBlocked && (
                      <div className="flex items-start gap-1.5 bg-amber-50 border border-amber-200 rounded-xl px-2.5 py-2 text-left">
                        <AlertTriangle className="w-3.5 h-3.5 text-amber-600 mt-0.5 shrink-0" />
                        <span className="text-[10px] text-amber-900 leading-relaxed">
                          Popup blocked. Tap <strong>Open WhatsApp</strong>{" "}
                          below or copy the draft manually.
                        </span>
                      </div>
                    )}

                    <div className="grid grid-cols-2 gap-2">
                      <a
                        href={preparedDraft.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-1.5 bg-[#075E54] hover:bg-[#064e46] text-white font-bold text-xs py-2.5 rounded-xl transition-colors"
                      >
                        <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                        <span>Open WhatsApp</span>
                      </a>
                      <button
                        type="button"
                        onClick={handleCopy}
                        className="inline-flex items-center justify-center gap-1.5 bg-white hover:bg-slate-100 border border-slate-200 text-[#0B0F19] font-bold text-xs py-2.5 rounded-xl transition-colors cursor-pointer"
                      >
                        {copied ? (
                          <Check className="w-3.5 h-3.5 text-emerald-700" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                        <span>{copied ? "Copied!" : "Copy Draft"}</span>
                      </button>
                    </div>

                    <div className="flex items-center justify-center gap-4 pt-1 border-t border-slate-200 text-[11px]">
                      <a
                        href={buildTelUrl()}
                        className="inline-flex items-center gap-1 text-[#0B0F19] hover:text-[#D03E0B] font-semibold"
                      >
                        <Phone className="w-3 h-3" />
                        <span>Call Sales</span>
                      </a>
                      <button
                        type="button"
                        onClick={(): void => setPreparedDraft(null)}
                        className="inline-flex items-center gap-1 text-slate-600 hover:text-[#0B0F19] font-semibold cursor-pointer"
                      >
                        <Pencil className="w-3 h-3" />
                        <span>Edit Details</span>
                      </button>
                    </div>
                  </div>
                )}

                <p className="text-[10px] text-slate-500 leading-snug text-center pt-0.5">
                  Nothing is sent until you tap Send in WhatsApp. Details are
                  not stored in your browser.
                </p>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
