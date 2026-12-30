import EventsClient from "@/components/events/EventsClient";
import { COMPANY } from "@/lib/company";
import { EVENTS } from "@/lib/data";
import type { CompanyEvent } from "@/types/company-info";

export default function EventsPage(): React.JSX.Element {
  const eventsListSchema: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "ItemPage",
    name: "Events & Exhibitions | Teckon® Quality Spares",
    description:
      "Our team visits and explores key automotive component and construction equipment expos to stay updated on engineering advancements.",
    url: `${COMPANY.url}/events`,
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: EVENTS.length,
      itemListElement: EVENTS.map(
        (event: CompanyEvent, idx: number): Record<string, unknown> => ({
          "@type": "ListItem",
          position: idx + 1,
          item: {
            "@type": "Event",
            name: event.name,
            startDate: `${event.year}-01-01`,
            location: {
              "@type": "Place",
              name: event.location,
              address: event.location,
            },
            image: event.image,
            description: event.description,
          },
        })
      ),
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(eventsListSchema) }}
      />
      <EventsClient events={EVENTS} />
    </>
  );
}
