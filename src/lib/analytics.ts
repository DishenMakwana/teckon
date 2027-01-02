/**
 * Minimal, privacy-safe funnel event helper.
 *
 * Strictly gated behind `NEXT_PUBLIC_ENABLE_FUNNEL_EVENTS="true"`.
 * Never emits raw search queries, phone numbers, emails, names, or other PII.
 */

export type FunnelEvent =
  | {
      name: "catalog_search";
      params: { outcome: "exact" | "prefix" | "text" | "none" };
    }
  | {
      name: "catalog_filter";
      params: { filter_type: "category" | "most_used" | "limited" };
    }
  | {
      name: "quote_list_add";
      params: { source: "card" | "detail" };
    }
  | {
      name: "quote_draft_open";
      params: {
        channel: "whatsapp" | "copy";
        item_count: number;
        scope: "single" | "multi";
      };
    };

type GtagFn = (
  command: "event",
  eventName: string,
  params?: Record<string, string | number | boolean>
) => void;

export function trackFunnelEvent(event: FunnelEvent): void {
  if (typeof window === "undefined") return;
  if (process.env.NEXT_PUBLIC_ENABLE_FUNNEL_EVENTS !== "true") return;

  const w = window as unknown as {
    gtag?: GtagFn;
    dataLayer?: Array<Record<string, unknown>>;
  };

  try {
    if (typeof w.gtag === "function") {
      w.gtag("event", event.name, event.params);
      return;
    }
    if (Array.isArray(w.dataLayer)) {
      w.dataLayer.push({ event: event.name, ...event.params });
    }
  } catch {
    // Analytics must never interrupt user flows.
  }
}
