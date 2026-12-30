import type { Metadata } from "next";
import dynamic from "next/dynamic";
import { COMPANY } from "@/lib/data";

const ContactClient = dynamic(
  (): Promise<typeof import("@/components/contact/ContactClient")> =>
    import("@/components/contact/ContactClient"),
  { ssr: true }
);

export const metadata: Metadata = {
  alternates: { canonical: "/contact" },
  title: "Request a Quote & Contact Us | Teckon® Quality Spares",
  description:
    "Get in touch with Shreeji Hydraulics (Teckon®) in Rajkot, Gujarat. Request custom quotes for hydraulic pumps, cylinder seal kits, and spares. Direct WhatsApp and phone contacts available.",
  keywords: [
    "contact Shreeji Hydraulics",
    "JCB parts quotation",
    "request hydraulic spares price",
    "Rajkot hydraulic factory address",
    "Alpesh Patel phone number",
    "Teckon contact",
    "hydraulic spares WhatsApp inquiry",
    "request bulk quote for JCB 3DX hydraulic pumps",
    "Shreeji Hydraulics contact number and factory address Rajkot",
    "inquire wholesale prices for excavator seal kits",
    "industrial heavy machinery spares supplier contact detail",
  ],
};

export default function ContactPage(): React.JSX.Element {
  const contactSchema: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "ContactPage",
    name: "Request a Quote & Contact Us | Teckon® Quality Spares",
    description:
      "Get in touch with Shreeji Hydraulics (Teckon®) in Rajkot, Gujarat. Request custom quotes for hydraulic pumps, cylinder seal kits, and spares. Direct WhatsApp and phone contacts available.",
    url: `${COMPANY.url}/contact`,
    mainEntity: {
      "@type": "LocalBusiness",
      name: COMPANY.name,
      telephone: COMPANY.phones.main,
      email: COMPANY.email,
      address: {
        "@type": "PostalAddress",
        streetAddress: "36-C, Gondal Rd, UDHYOGNAGAR, Bhakti Nagar",
        addressLocality: "Rajkot",
        addressRegion: "Gujarat",
        postalCode: "360002",
        addressCountry: "IN",
      },
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(contactSchema) }}
      />
      <ContactClient />
    </>
  );
}
