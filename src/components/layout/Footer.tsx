"use client";

import Link from "next/link";
import Image from "next/image";
import { MessageCircle, Mail, Phone, MapPin, ChevronRight } from "lucide-react";
import { COMPANY } from "@/lib/company";
import BrandLogo from "@/components/ui/BrandLogo";
import { triggerPreloader } from "@/components/layout/preloaderConfig";

export default function Footer(): React.JSX.Element {
  const year: number = 2026;
  return (
    <footer className="bg-teckon-dark-blue text-white">
      {/* Main footer grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
          {/* Column 1: Brand */}
          <div className="md:col-span-6 lg:col-span-4">
            <div className="flex items-center gap-2 mb-4">
              <Link
                href="/"
                onClick={triggerPreloader}
                className="inline-flex items-end group shrink-0"
              >
                <BrandLogo
                  variant="yellow"
                  className="h-9 sm:h-10 w-auto transition-opacity duration-200 group-hover:opacity-90"
                  sizes="140px"
                />
                <span
                  aria-hidden="true"
                  className="w-px h-[26px] bg-[#FFBE00]/60 rounded-full shrink-0 mb-[1px] ml-1.5 mr-3"
                />
                <div className="flex flex-col justify-end leading-none">
                  <div className="text-white font-bold text-sm leading-none">
                    Quality Spares
                  </div>
                  <div className="text-white/70 text-xs leading-none mt-[2px]">
                    Shreeji Hydraulics
                  </div>
                </div>
              </Link>
            </div>
            <p className="text-white/70 text-sm leading-relaxed mb-4">
              Wholesaler &amp; Suppliers Store for Auto Parts &amp; Earthmoving
              Spares. Supplying precision-engineered replacement parts for JCB,
              L&amp;T, JD, Terex, and CAT machinery since 2000.
            </p>
            <div className="flex items-center gap-3">
              {/* Facebook */}
              <a
                href="https://facebook.com/shreejihydraulics"
                target="_blank"
                rel="noopener noreferrer"
                className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center hover:bg-[#FFBE00] hover:text-[#0B0F19] transition-colors"
                aria-label="Facebook"
              >
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                >
                  <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
                </svg>
              </a>
              {/* WhatsApp */}
              <a
                href="https://wa.me/919426915578"
                target="_blank"
                rel="noopener noreferrer"
                className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center hover:bg-[#25D366] transition-colors"
                aria-label="WhatsApp"
              >
                <MessageCircle size={14} />
              </a>
              {/* LinkedIn */}
              <a
                href="https://linkedin.com/company/shreeji-hydraulics"
                target="_blank"
                rel="noopener noreferrer"
                className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center hover:bg-[#0077B5] transition-colors"
                aria-label="LinkedIn"
              >
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                >
                  <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
                  <rect x="2" y="9" width="4" height="12" />
                  <circle cx="4" cy="4" r="2" />
                </svg>
              </a>
              {/* Instagram */}
              <a
                href="https://instagram.com/shreejihydraulics"
                target="_blank"
                rel="noopener noreferrer"
                className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center hover:bg-[#E1306C] transition-colors"
                aria-label="Instagram"
              >
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                </svg>
              </a>
            </div>

            {/* Certifications & Badges */}
            <div className="flex flex-wrap items-center gap-4 mt-6">
              {/* ISO 9001 Badge */}
              <div className="bg-white rounded-xl p-2 flex items-center justify-center h-24 w-24 shadow-md shrink-0 relative">
                <Image
                  src="/images/iso-certified.webp"
                  alt="ISO 9001:2015 Certified Logo"
                  fill
                  sizes="96px"
                  className="object-contain p-2 transition-transform duration-300 hover:scale-105"
                  loading="lazy"
                />
              </div>
              {/* Make in India Badge */}
              <div className="bg-white rounded-xl shadow-md shrink-0 relative overflow-hidden h-24 w-36 flex items-center justify-center">
                <Image
                  src="/images/make-in-india.webp"
                  alt="Make in India Logo"
                  fill
                  sizes="144px"
                  className="object-contain scale-[1.35] transition-transform duration-300 hover:scale-[1.5]"
                  loading="lazy"
                />
              </div>
            </div>
          </div>

          {/* Column 2: Quick Links */}
          <div className="md:col-span-6 lg:col-span-2">
            <h3 className="font-bold text-[#FFBE00] mb-4 uppercase tracking-wider text-xs">
              Quick Links
            </h3>
            <ul className="flex flex-col gap-2">
              {[
                { name: "Home", href: "/" },
                { name: "About Us", href: "/about" },
                { name: "Products", href: "/products" },
                { name: "Quality", href: "/quality" },
                { name: "Events", href: "/events" },
                { name: "Careers", href: "/careers" },
                { name: "Blog", href: "/blog" },
                { name: "Contact Us", href: "/contact" },
              ].map(
                (link: { name: string; href: string }): React.JSX.Element => (
                  <li key={link.name}>
                    <Link
                      href={link.href}
                      className="group flex items-center gap-1.5 text-white/70 text-sm hover:text-[#FFBE00] transition-colors"
                    >
                      <ChevronRight
                        size={12}
                        className="text-[#FFBE00]/40 group-hover:text-[#FFBE00] group-hover:translate-x-0.5 transition-all duration-200 shrink-0"
                      />
                      <span className="group-hover:translate-x-1 transition-transform duration-200">
                        {link.name}
                      </span>
                    </Link>
                  </li>
                )
              )}
            </ul>
          </div>

          {/* Column 3: Products */}
          <div className="md:col-span-6 lg:col-span-3">
            <h3 className="font-bold text-[#FFBE00] mb-4 uppercase tracking-wider text-xs">
              Product Range
            </h3>
            <ul className="flex flex-col gap-2">
              {[
                { name: "JCB Spares", href: "/products?category=jcb" },
                { name: "Hitachi Parts", href: "/products?category=hitachi" },
                { name: "Terex Parts", href: "/products?category=terex" },
                { name: "CAT Components", href: "/products?category=cat" },
                {
                  name: "Breakers & Tippers",
                  href: "/products?category=breakers",
                },
                { name: "L&T / JD (Tata JD)", href: "/products?category=l770" },
                {
                  name: "Excavator Parts",
                  href: "/products?category=excavator",
                },
                {
                  name: "Filters & Service",
                  href: "/products?category=filters",
                },
                {
                  name: "General Hydraulics",
                  href: "/products?category=general",
                },
              ].map(
                (link: { name: string; href: string }): React.JSX.Element => (
                  <li key={link.name}>
                    <Link
                      href={link.href}
                      rel="nofollow"
                      className="group flex items-center gap-1.5 text-white/70 text-sm hover:text-[#FFBE00] transition-colors"
                    >
                      <ChevronRight
                        size={12}
                        className="text-[#FFBE00]/40 group-hover:text-[#FFBE00] group-hover:translate-x-0.5 transition-all duration-200 shrink-0"
                      />
                      <span className="group-hover:translate-x-1 transition-transform duration-200">
                        {link.name}
                      </span>
                    </Link>
                  </li>
                )
              )}
            </ul>
          </div>

          {/* Column 4: Contact */}
          <div className="md:col-span-6 lg:col-span-3">
            <h3 className="font-bold text-[#FFBE00] mb-4 uppercase tracking-wider text-xs">
              Contact Us
            </h3>
            <ul className="flex flex-col gap-3">
              <li>
                <a
                  href={COMPANY.address.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-start gap-2 text-sm text-white/70 hover:text-[#FFBE00] transition-colors"
                  aria-label="View location on Google Maps (opens in a new tab)"
                >
                  <MapPin
                    size={14}
                    className="mt-0.5 text-[#FFBE00] shrink-0 group-hover:scale-110 transition-transform"
                  />
                  <span>
                    36-C, Gondal Rd, UDHYOGNAGAR, Bhakti Nagar, Rajkot, Gujarat
                    360002
                  </span>
                </a>
              </li>
              <li>
                <a
                  href={`tel:${COMPANY.phones.mainRaw}`}
                  className="flex items-center gap-2 text-sm text-white/70 hover:text-[#FFBE00] transition-colors"
                >
                  <Phone size={14} className="text-[#FFBE00] shrink-0" />{" "}
                  {COMPANY.phones.main} (Office)
                </a>
              </li>
              <li>
                <a
                  href={`tel:${COMPANY.phones.jcRaw}`}
                  className="flex items-center gap-2 text-sm text-white/70 hover:text-[#FFBE00] transition-colors"
                >
                  <Phone size={14} className="text-[#FFBE00] shrink-0" />{" "}
                  {COMPANY.phones.jc} (J.C. Patel)
                </a>
              </li>
              <li>
                <a
                  href={`tel:${COMPANY.phones.alpeshRaw}`}
                  className="flex items-center gap-2 text-sm text-white/70 hover:text-[#FFBE00] transition-colors"
                >
                  <Phone size={14} className="text-[#FFBE00] shrink-0" />{" "}
                  {COMPANY.phones.alpesh} (Alpesh Patel)
                </a>
              </li>
              <li>
                <a
                  href="mailto:shreejihyd4008@gmail.com"
                  className="flex items-center gap-2 text-sm text-white/70 hover:text-[#FFBE00] transition-colors"
                >
                  <Mail size={14} className="text-[#FFBE00]" />{" "}
                  shreejihyd4008@gmail.com
                </a>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Disclaimer Bar */}
      <div className="border-t border-white/5 py-6 bg-black/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center sm:text-left">
          <p className="text-white/40 text-[11px] leading-relaxed">
            <span className="font-bold text-white/50 block sm:inline mr-1">
              Disclaimer:
            </span>
            All manufacturer names, OEM part numbers, symbols, and descriptions
            (such as JCB, L&amp;T, JD, TARAX, Terex, CAT, Case, Tata JD,
            Carraro, Dana, etc.) are used for identification and reference
            purposes only. It is not implied that any part listed is the product
            of these original equipment manufacturers. We are an independent
            supplier of high-quality aftermarket replacement parts.
          </p>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="text-white/50 text-xs">
            © {year} Shreeji Hydraulics.{" "}
            <Link href="/" className="hover:text-white underline">
              TECKON®
            </Link>{" "}
            is a registered trademark of Shreeji Hydraulics in India. All rights
            reserved.
          </p>
          <div className="flex items-center gap-4">
            <Link
              href="/privacy-policy"
              className="text-white/50 text-xs hover:text-[#FFBE00] transition-colors"
            >
              Privacy Policy
            </Link>
            <Link
              href="/terms"
              className="text-white/50 text-xs hover:text-[#FFBE00] transition-colors"
            >
              Terms & Conditions
            </Link>
            <a
              href="/sitemap.xml"
              target="_blank"
              rel="noopener noreferrer"
              className="text-white/50 text-xs hover:text-[#FFBE00] transition-colors"
            >
              Sitemap
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
