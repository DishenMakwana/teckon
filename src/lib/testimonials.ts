import type { Testimonial } from "@/types/home";

// Isolated in its own leaf module so client consumers like Testimonials
// do not pull PRODUCTS, BLOG_POSTS, or EVENTS from src/lib/data.ts.
export const TESTIMONIALS: Testimonial[] = [
  {
    name: "Rajesh Kumar",
    company: "Kumar Construction, Jaipur",
    quote:
      "Teckon has been our go-to supplier for JCB hydraulic spares for over 5 years. The quality is consistently excellent and delivery is always on time. Our fleet downtime has reduced by 30%.",
    rating: 5,
  },
  {
    name: "Manish Desai",
    company: "Desai Earthmovers, Pune",
    quote:
      "When our Terex loader's hydraulic cylinder failed on-site, Teckon had the exact replacement part delivered within 24 hours. Outstanding service and genuine quality parts.",
    rating: 5,
  },
  {
    name: "Suresh Agarwal",
    company: "Agarwal Infrastructure, Indore",
    quote:
      "We've been sourcing CAT 424 hydraulic components from Teckon for 3 years. Their pricing is competitive and the parts match OEM specifications perfectly. Highly recommended.",
    rating: 5,
  },
  {
    name: "Vikram Singh",
    company: "Singh Mining & Earthmovers, Udaipur",
    quote:
      "The Hitachi EX200 hydraulic pump spares we bought from Teckon have outperformed any other aftermarket spares we tried. Pressure stands solid at 350 bar under heavy load.",
    rating: 5,
  },
  {
    name: "Aniket Shinde",
    company: "Shinde Excavations, Nashik",
    quote:
      "Incredibly durable hydraulic seals and cylinder kits for our JCB 3CX fleet. We've experienced zero oil leakage since switching to Teckon's parts. Extremely satisfied!",
    rating: 5,
  },
  {
    name: "Devendra Rathore",
    company: "Rathore Roadworks, Indore",
    quote:
      "Their final drive motors and swing motor parts for Hitachi Zaxis-120 excavators are top-tier. Sourced multiple parts and all fit perfectly. Pricing is very competitive.",
    rating: 5,
  },
];
