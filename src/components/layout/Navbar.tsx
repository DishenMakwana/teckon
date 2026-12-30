"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Menu,
  X,
  ChevronDown,
  Boxes,
  Cpu,
  Wrench,
  Settings,
  Hammer,
  Zap,
  Activity,
  Droplet,
  Layers,
  Phone,
  MessageSquare,
  Mail,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { ProductCategory, NavLink } from "@/types/navbar";
import BrandLogo from "@/components/ui/BrandLogo";
import { triggerPreloader } from "@/components/layout/preloaderConfig";

const productCategories: ProductCategory[] = [
  {
    name: "JCB Spares",
    href: "/products?category=jcb",
    desc: "Hydraulic valves, pumps & seal kits",
    icon: Boxes,
  },
  {
    name: "Hitachi Parts",
    href: "/products?category=hitachi",
    desc: "Heavy excavator pumps & components",
    icon: Cpu,
  },
  {
    name: "Terex Parts",
    href: "/products?category=terex",
    desc: "Dumper & loader replacement spares",
    icon: Wrench,
  },
  {
    name: "CAT Components",
    href: "/products?category=cat",
    desc: "Precision parts for Caterpillar systems",
    icon: Settings,
  },
  {
    name: "Breakers & Tippers",
    href: "/products?category=breakers",
    desc: "Hammer spares & tipper cylinders",
    icon: Hammer,
  },
  {
    name: "L&T / JD (Tata JD)",
    href: "/products?category=l770",
    desc: "Compatible loader spares & seal kits",
    icon: Zap,
  },
  {
    name: "Excavator Parts",
    href: "/products?category=excavator",
    desc: "Hydraulic cylinders & control valves",
    icon: Activity,
  },
  {
    name: "Filters & Service",
    href: "/products?category=filters",
    desc: "High-grade hydraulic filter elements",
    icon: Droplet,
  },
  {
    name: "General Hydraulics",
    href: "/products?category=general",
    desc: "Hose fittings, adaptors & custom spares",
    icon: Layers,
  },
];

const navLinks: NavLink[] = [
  { name: "Home", href: "/" },
  { name: "About Us", href: "/about" },
  { name: "Products", href: "/products", dropdown: productCategories },
  { name: "Quality", href: "/quality" },
  { name: "Events", href: "/events" },
  { name: "Careers", href: "/careers" },
  { name: "Blog", href: "/blog" },
  { name: "Contact", href: "/contact" },
];

export default function Navbar(): React.JSX.Element {
  const [scrolled, setScrolled] = useState<boolean>(false);
  const [mobileOpen, setMobileOpen] = useState<boolean>(false);
  const [dropdownOpen, setDropdownOpen] = useState<boolean>(false);
  const pathname: string = usePathname();

  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect((): (() => void) => {
    const handleScroll = (): void => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    return (): void => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect((): (() => void) => {
    const handle: NodeJS.Timeout = setTimeout((): void => {
      setMobileOpen((open: boolean): boolean => (open ? false : open));
      setDropdownOpen(false);
    }, 0);
    return (): void => clearTimeout(handle);
  }, [pathname]);

  useEffect((): (() => void) => {
    const handleOutsideClick = (event: MouseEvent): void => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setDropdownOpen(false);
      }
    };

    if (dropdownOpen) {
      document.addEventListener("click", handleOutsideClick);
    }
    return (): void => {
      document.removeEventListener("click", handleOutsideClick);
    };
  }, [dropdownOpen]);

  return (
    <header
      className={`sticky top-0 z-50 bg-teckon-dark-blue text-white border-b border-white/10 transition-all duration-300 ${
        scrolled ? "shadow-xl shadow-black/40" : ""
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link
            href="/"
            onClick={triggerPreloader}
            className="flex items-end group shrink-0 sm:-translate-y-[6px]"
          >
            <BrandLogo
              variant="yellow"
              preload
              className="h-9 sm:h-10 w-auto transition-opacity duration-200 group-hover:opacity-90"
            />
            <span
              aria-hidden="true"
              className="hidden sm:block w-px h-[26px] bg-[#FFBE00]/60 rounded-full shrink-0 mb-[1px] ml-1.5 mr-3"
            />
            <div className="hidden sm:flex flex-col justify-end leading-none">
              <div className="text-white font-bold text-sm leading-none">
                Quality Spares
              </div>
              <div className="text-white/70 text-xs leading-none mt-[2px]">
                Shreeji Hydraulics
              </div>
            </div>
          </Link>

          <nav className="hidden lg:flex items-center gap-1">
            {navLinks.map(
              (link: NavLink): React.JSX.Element =>
                link.dropdown ? (
                  <div
                    key={link.name}
                    ref={dropdownRef}
                    className="relative"
                    onMouseEnter={(): void => setDropdownOpen(true)}
                    onMouseLeave={(): void => setDropdownOpen(false)}
                  >
                    <Link
                      href={link.href}
                      onClick={(): void => setDropdownOpen(false)}
                      className={`flex items-center gap-1 px-3 py-2 rounded-lg text-sm font-semibold transition-colors ${
                        pathname.startsWith("/products")
                          ? "text-[#FFBE00] bg-white/10 font-bold"
                          : "text-white/70 hover:text-[#FFBE00] hover:bg-white/5"
                      }`}
                    >
                      {link.name}
                      <ChevronDown
                        size={14}
                        className={`transition-transform ${dropdownOpen ? "rotate-180" : ""}`}
                      />
                    </Link>
                    <AnimatePresence>
                      {dropdownOpen && (
                        <motion.div
                          initial={{ opacity: 0, y: 15 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: 15 }}
                          transition={{
                            type: "spring",
                            stiffness: 380,
                            damping: 30,
                          }}
                          className="absolute top-full left-1/2 -translate-x-[35%] w-[720px] bg-teckon-dark-blue/95 backdrop-blur-xl shadow-2xl shadow-black/60 border border-white/10 rounded-3xl overflow-hidden mt-3 p-6 z-50 grid grid-cols-12 gap-6 before:content-[''] before:absolute before:-top-3 before:left-0 before:right-0 before:h-3"
                        >
                          {/* Categories List */}
                          <div className="col-span-8">
                            <div className="flex justify-between items-center mb-4 pb-2 border-b border-white/10">
                              <span className="text-xs font-bold text-[#FFBE00] uppercase tracking-wider">
                                Category Catalog
                              </span>
                              <Link
                                href="/products"
                                onClick={(): void => setDropdownOpen(false)}
                                className="text-xs font-bold text-white/80 hover:text-[#FFBE00] transition-colors flex items-center gap-1 group/all"
                              >
                                View All Products
                                <span className="group-hover/all:translate-x-0.5 transition-transform">
                                  →
                                </span>
                              </Link>
                            </div>

                            <div className="grid grid-cols-2 gap-x-4 gap-y-3">
                              {link.dropdown.map(
                                (item: ProductCategory): React.JSX.Element => (
                                  <Link
                                    key={item.name}
                                    href={item.href}
                                    rel="nofollow"
                                    onClick={(): void => setDropdownOpen(false)}
                                    className="flex gap-3.5 p-2 rounded-2xl hover:bg-white transition-all duration-200 group/item"
                                  >
                                    <div className="w-10 h-10 rounded-xl bg-white/10 text-white/80 flex items-center justify-center group-hover/item:bg-[#0B0F19] group-hover/item:text-[#FFBE00] transition-colors shrink-0">
                                      <item.icon size={18} />
                                    </div>
                                    <div>
                                      <div className="text-sm font-bold text-white group-hover/item:text-[#0B0F19] transition-colors">
                                        {item.name}
                                      </div>
                                      <div className="text-[11px] text-white/60 group-hover/item:text-[#0B0F19]/70 font-medium leading-normal mt-0.5 transition-colors">
                                        {item.desc}
                                      </div>
                                    </div>
                                  </Link>
                                )
                              )}
                            </div>
                          </div>

                          {/* Interactive Calculator Sidebar Callout */}
                          <div className="col-span-4 flex flex-col">
                            <div className="bg-white rounded-2xl p-5 relative overflow-hidden flex flex-col justify-between h-full border border-[#0B0F19]/10 shadow-lg">
                              {/* Grid bg overlay */}
                              <div className="absolute inset-0 bg-[linear-gradient(to_right,#0b0f1908_1px,transparent_1px),linear-gradient(to_bottom,#0b0f1908_1px,transparent_1px)] bg-[size:12px_12px] pointer-events-none" />
                              {/* Glow accent */}
                              <div className="absolute -right-8 -bottom-8 w-24 h-24 bg-[#FFBE00]/20 rounded-full blur-xl pointer-events-none" />

                              <div className="relative z-10">
                                <span className="text-[9px] font-mono text-[#FFBE00] uppercase tracking-wider font-extrabold bg-[#0B0F19] px-2.5 py-1 rounded-md">
                                  Interactive Tool
                                </span>
                                <h4 className="text-[#0B0F19] font-black text-base mt-4 leading-tight">
                                  Telemetry &amp; Force Bench
                                </h4>
                                <p className="text-[#0B0F19]/70 text-[11px] mt-2.5 leading-relaxed font-medium">
                                  Simulate bore, rod, and stroke dimensions to
                                  calculate operating forces in real-time.
                                </p>
                              </div>

                              <div className="relative z-10 mt-6 pt-4 border-t border-[#0B0F19]/10">
                                <Link
                                  href="/#diagnostics"
                                  onClick={(): void => setDropdownOpen(false)}
                                  className="inline-flex items-center gap-1.5 text-xs text-[#0B0F19] hover:text-teckon-orange font-bold transition-colors group/btn"
                                >
                                  Launch Calculator
                                  <span className="group-hover/btn:translate-x-1 transition-transform">
                                    →
                                  </span>
                                </Link>
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                ) : (
                  <Link
                    key={link.name}
                    href={link.href}
                    className={`px-3 py-2 rounded-lg text-sm font-semibold transition-colors ${
                      pathname === link.href
                        ? "text-[#FFBE00] bg-white/10 font-bold"
                        : "text-white/70 hover:text-[#FFBE00] hover:bg-white/5"
                    }`}
                  >
                    {link.name}
                  </Link>
                )
            )}
          </nav>

          {/* Right actions */}
          <div className="flex items-center gap-2">
            {/* 
            <button className="p-2 text-gray-600 hover:text-[#1E293B] hover:bg-gray-100 rounded-lg transition-colors" aria-label="Search">
              <Search size={18} />
            </button>
            */}
            <Link
              href="/contact"
              className="hidden lg:flex items-center gap-2 bg-[#FFBE00] text-[#0B0F19] font-bold px-4 py-2 rounded-lg text-sm hover:bg-[#d99e00] transition-colors"
            >
              Get Quote
            </Link>
            <button
              className="lg:hidden p-2 text-white/80 hover:text-[#FFBE00] hover:bg-white/10 rounded-lg transition-colors"
              onClick={(): void => setMobileOpen(!mobileOpen)}
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 z-40 lg:hidden"
              onClick={(): void => setMobileOpen(false)}
            />
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="fixed right-0 top-0 h-full w-80 bg-teckon-dark-blue text-white shadow-2xl border-l border-white/10 z-50 lg:hidden overflow-y-auto"
            >
              <div className="p-4 border-b border-white/10 flex items-center justify-between">
                <Link
                  href="/"
                  onClick={(): void => {
                    setMobileOpen(false);
                    triggerPreloader();
                  }}
                >
                  <BrandLogo
                    variant="yellow"
                    className="h-9 w-auto"
                    sizes="118px"
                  />
                </Link>
                <button
                  onClick={(): void => setMobileOpen(false)}
                  className="p-2 text-white/80 hover:text-[#FFBE00] hover:bg-white/10 rounded-lg transition-colors"
                >
                  <X size={20} />
                </button>
              </div>
              <nav className="p-4 flex flex-col gap-1">
                {navLinks.map(
                  (link: NavLink): React.JSX.Element => (
                    <div key={link.name}>
                      <Link
                        href={link.href}
                        onClick={(): void => setMobileOpen(false)}
                        className={`block px-4 py-3 rounded-xl text-sm font-semibold transition-colors ${
                          pathname === link.href
                            ? "bg-[#FFBE00] text-[#0B0F19] font-bold"
                            : "text-white/70 hover:text-[#FFBE00] hover:bg-white/5"
                        }`}
                      >
                        {link.name}
                      </Link>
                      {link.dropdown && (
                        <div className="ml-4 mt-1 flex flex-col gap-1">
                          {link.dropdown.map(
                            (item: ProductCategory): React.JSX.Element => (
                              <Link
                                key={item.name}
                                href={item.href}
                                rel="nofollow"
                                onClick={(): void => setMobileOpen(false)}
                                className="flex items-center gap-2 px-4 py-2 rounded-lg text-xs text-white/60 hover:text-[#FFBE00] hover:bg-white/5 transition-colors"
                              >
                                <item.icon
                                  size={13}
                                  className="text-[#FFBE00]/60 shrink-0"
                                />
                                <span>{item.name}</span>
                              </Link>
                            )
                          )}
                        </div>
                      )}
                    </div>
                  )
                )}
              </nav>
              <div className="p-4 pb-24 border-t border-white/10 flex flex-col gap-3">
                <a
                  href="tel:+916351879842"
                  className="flex items-center justify-center gap-2 bg-white/10 text-white hover:bg-[#FFBE00] hover:text-[#0B0F19] py-3 rounded-xl font-semibold text-sm transition-colors"
                >
                  <Phone className="w-4 h-4 shrink-0" />
                  <span>Call +91-63518 79842</span>
                </a>
                <a
                  href="https://wa.me/919426915578?text=Hello%20Shreeji%20Hydraulics,%20I%20want%20to%20inquire%20about%20hydraulic%20spares"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 bg-[#128C7E] text-white py-3 rounded-xl font-semibold text-sm"
                >
                  <MessageSquare className="w-4 h-4 shrink-0" />
                  <span>WhatsApp Inquiry</span>
                </a>
                <a
                  href="mailto:shreejihyd4008@gmail.com"
                  className="flex items-center justify-center gap-2 bg-teckon-orange hover:bg-teckon-orange/90 text-white py-3 rounded-xl font-semibold text-sm transition-colors"
                >
                  <Mail className="w-4 h-4 shrink-0" />
                  <span>shreejihyd4008@gmail.com</span>
                </a>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </header>
  );
}
