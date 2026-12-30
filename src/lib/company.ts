import type { CompanyInfo } from "@/types/company-info";

// Company identity & contact metadata (split from src/lib/data.ts so client
// components do not pull PRODUCTS, BLOG_POSTS, EVENTS, or TESTIMONIALS).
export const COMPANY: CompanyInfo = {
  name: "Shreeji Hydraulics",
  brand: "Teckon®",
  brandFull: "Teckon® Quality Spares",
  tagline: "Wholesaler & Suppliers Store for Auto Parts",
  headline: "Wholesaler & Suppliers Store for Auto Parts & Earthmoving Spares",
  subTagline: "JCB, L&T, JD, Terex, CAT, Earthmoving Spares of Wholesaler",
  wholesalerBrands: ["JCB", "L&T", "JD", "Terex", "CAT", "Earthmoving Spares"],
  url: "https://teckon.vercel.app",
  founded: 2000,
  email: "shreejihyd4008@gmail.com",
  phones: {
    main: "+91-63518 79842",
    mainRaw: "+916351879842",
    alpesh: "+91-94269 15578",
    alpeshRaw: "+919426915578",
    jc: "+91-94262 02945",
    jcRaw: "+919426202945",
  },
  whatsapp:
    "https://wa.me/919426915578?text=Hello%20Shreeji%20Hydraulics,%20I%20want%20to%20inquire%20about%20hydraulic%20spares",
  address: {
    line1: "36-C, Gondal Rd, UDHYOGNAGAR, Bhakti Nagar,",
    line2: "Gondal Road, Rajkot-2, Gujarat 360002",
    full: "36-C, Gondal Rd, UDHYOGNAGAR, Bhakti Nagar, Rajkot, Gujarat 360002",
    mapsUrl: "https://maps.app.goo.gl/uxAsDhUD7DvfASts8",
  },
  social: {
    facebook: "https://facebook.com/shreejihydraulics",
    linkedin: "https://linkedin.com/company/shreeji-hydraulics",
    instagram: "https://instagram.com/shreejihydraulics",
  },
  certifications: [
    "ISO 9001:2015 Certified",
    "Make in India",
    "Est. Since 2000",
  ],
};
