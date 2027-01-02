import type { Metadata } from "next";
import Image from "next/image";
import { ViewTransition } from "react";
import SafeImage from "@/components/ui/SafeImage";
import Link from "next/link";
import { notFound } from "next/navigation";
import BreadcrumbBar from "@/components/ui/BreadcrumbBar";
import { COMPANY } from "@/lib/company";
import {
  getProductBySlug,
  getProducts,
  getProductDetailPageData,
} from "@/lib/db";
import { Product } from "@/types/product";
import { SlugPageProps } from "@/types/page";
import { buildDisplaySpecs } from "@/lib/utils";
import ProductImageViewer from "@/components/products/ProductImageViewer";
import ProductB2BPanel from "@/components/products/ProductB2BPanel";
import CopyRefButton from "@/components/products/CopyRefButton";
import {
  ArrowRight,
  RotateCw,
  Shield,
  Layers,
  Award,
  Wrench,
  Scale,
} from "lucide-react";

/**
 * Builds factual Product JSON-LD structured data for a quote-based catalogue item.
 *
 * Avoids emitting unverified `InStock` Offers, prices, or claiming Teckon
 * manufactures every OEM-referenced third-party replacement part.
 */
function buildProductSchema(
  slug: string,
  product: Product
): Record<string, unknown> {
  const schema: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    sku: product.model,
    category: product.categoryLabel,
    url: `${COMPANY.url}/products/${slug}`,
    image: `${COMPANY.url}${product.image}`,
    additionalProperty: [
      {
        "@type": "PropertyValue",
        name: "OEM Reference",
        value: product.ref,
      },
    ],
  };

  if (product.weight) {
    schema.weight = {
      "@type": "QuantitativeValue",
      name: product.weight,
    };
  }

  return schema;
}

export async function generateMetadata({
  params,
}: SlugPageProps): Promise<Metadata> {
  const { slug }: { slug: string } = await params;
  const product: Product | undefined = await getProductBySlug(slug);
  if (!product) return { title: "Product Not Found" };
  return {
    alternates: { canonical: `/products/${slug}` },
    title: `${product.name} | Teckon® Quality Spares`,
    description: product.description,
    keywords: [
      product.name,
      `${product.name} replacement`,
      `${product.name} spares`,
      product.model,
      product.ref,
      product.categoryLabel,
      "heavy machinery hydraulic parts",
      "aftermarket OEM replacement spares",
      `buy replacement ${product.name} online`,
      `aftermarket ${product.name} for ${product.model}`,
      `heavy duty ${product.name} specifications and price`,
      `hydraulic parts supplier for ${product.model} backhoe loader`,
    ],
    openGraph: {
      title: `${product.name} | Teckon® Quality Spares`,
      description: product.description,
      images: [{ url: product.image, alt: product.name }],
      type: "website",
    },
  };
}

export const unstable_instant = false;

export async function generateStaticParams(): Promise<Array<{ slug: string }>> {
  const products: Product[] = await getProducts();
  return products.map((p: Product): { slug: string } => ({ slug: p.slug }));
}

export default async function ProductDetailPage({
  params,
}: SlugPageProps): Promise<React.JSX.Element> {
  const { slug }: { slug: string } = await params;
  const { product, related: relatedProducts } =
    await getProductDetailPageData(slug);
  if (!product) notFound();

  // Merge product.specs with optional weight and material fields into a
  // clean display map. buildDisplaySpecs handles deduplication of Material keys.
  const displaySpecs: Record<string, string> = buildDisplaySpecs(
    product.specs,
    product.weight,
    product.material
  );

  // Product JSON-LD — in server-rendered HTML so Google indexes it immediately
  // without waiting for JavaScript execution.
  const productSchema: Record<string, unknown> = buildProductSchema(
    product.slug,
    product
  );

  return (
    <ViewTransition name={`product-detail-${slug}`}>
      {/* Product structured data — server-rendered so Googlebot reads it
          on the first HTTP response without needing JavaScript execution. */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productSchema) }}
      />
      {/* Compact Header — keeps product ID and actions closer to the opening viewport */}
      <section
        id="product-hero"
        className="bg-teckon-dark-blue py-7 sm:py-10 relative overflow-hidden"
      >
        {/* Decorative Grid & Blur */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff02_1px,transparent_1px),linear-gradient(to_bottom,#ffffff02_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none opacity-40" />
        <div className="absolute top-0 right-0 w-96 h-96 bg-[#FFBE00]/5 rounded-full filter blur-3xl pointer-events-none" />
        <div className="absolute inset-0 opacity-15">
          <Image
            src="/images/product-details-hero.webp"
            alt="Close-up of premium hydraulic cylinders and precision machinery components"
            fill
            sizes="100vw"
            className="object-cover"
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-r from-[#0B0F19] via-[#0B0F19]/92 to-[#0B0F19]/75" />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <BreadcrumbBar
            items={[
              { label: "Products", href: "/products" },
              { label: product.name },
            ]}
          />
          <h1 className="text-2xl sm:text-4xl font-black text-white mt-3 sm:mt-4 mb-3 leading-tight">
            {product.name}
          </h1>
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="inline-flex items-center gap-2 bg-[#FFBE00]/10 border border-[#FFBE00]/20 rounded-full px-3 py-1 text-xs font-bold text-[#FFBE00]">
              <Layers className="w-3.5 h-3.5 text-[#FFBE00] shrink-0" />
              <span>{product.categoryLabel}</span>
            </div>
            {product.stockStatus === "limited" ? (
              <div className="inline-flex items-center gap-1.5 bg-amber-500/15 border border-amber-400/30 rounded-full px-3 py-1 text-xs font-bold text-amber-200">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0" />
                <span>Limited Stock · Confirm Before Order</span>
              </div>
            ) : product.stockStatus === "out-of-stock" ? (
              <div className="inline-flex items-center gap-1.5 bg-red-500/15 border border-red-400/30 rounded-full px-3 py-1 text-xs font-bold text-red-200">
                <span className="w-1.5 h-1.5 rounded-full bg-red-400 shrink-0" />
                <span>Out of Stock</span>
              </div>
            ) : (
              <div className="inline-flex items-center gap-1.5 bg-white/10 border border-white/15 rounded-full px-3 py-1 text-xs font-semibold text-slate-200">
                <span className="w-1.5 h-1.5 rounded-full bg-slate-300 shrink-0" />
                <span>Confirm Availability</span>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Main Details Body */}
      <section id="details" className="py-8 sm:py-12 bg-white relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            {/* Left Column: Interactive Image Viewer & Blueprint Grid (lg:col-span-5) */}
            <div className="lg:col-span-5 space-y-6">
              {/* Product Main Zoom Viewer */}
              <div className="relative rounded-3xl overflow-hidden shadow-lg border border-gray-100">
                <ViewTransition name={`product-image-${product.slug}`}>
                  <ProductImageViewer
                    src={product.image}
                    alt={product.name}
                    backgroundColor={product.backgroundColor}
                  />
                </ViewTransition>
              </div>

              {/* Technical Blueprint Thumbnail Box */}
              <div className="grid grid-cols-2 gap-4">
                <div
                  className="relative h-32 rounded-2xl overflow-hidden border border-gray-200/50 shadow-sm flex items-center justify-center p-3 select-none"
                  style={{
                    backgroundColor: product.backgroundColor || "#F2F3F4",
                  }}
                >
                  <SafeImage
                    src={product.image}
                    alt={`${product.name} detail view`}
                    fill
                    sizes="(max-width: 1024px) 50vw, 20vw"
                    className="object-contain p-2 opacity-70"
                  />
                  <div className="absolute bottom-2 left-2 bg-[#0B0F19]/60 backdrop-blur-md rounded px-1.5 py-0.5 text-[8px] font-mono text-white/80 border border-white/5 uppercase">
                    Studio Photo
                  </div>
                </div>

                <div className="relative h-32 rounded-2xl overflow-hidden bg-[#0B0F19] border border-white/10 flex flex-col items-center justify-center text-center p-4 select-none shadow-inner">
                  {/* Grid overlay */}
                  <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff03_1px,transparent_1px),linear-gradient(to_bottom,#ffffff03_1px,transparent_1px)] bg-[size:10px_10px] pointer-events-none" />
                  <div className="relative z-10 text-[#FFBE00] mb-2">
                    <Shield className="w-6 h-6 text-[#FFBE00]" />
                  </div>
                  <div className="relative z-10 text-[9px] font-mono font-bold text-white/60 tracking-wider uppercase mb-1">
                    Fitment Check
                  </div>
                  <div className="relative z-10 text-[10px] font-bold text-white/90 leading-snug">
                    Spec Sheet on Request
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Spec Bento Grid & CTAs (lg:col-span-7) */}
            <div className="lg:col-span-7 space-y-8">
              {/* Product Description */}
              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-2.5 text-xs font-mono tabular-nums text-slate-700 bg-slate-50 border border-slate-200 rounded-2xl px-3.5 py-2.5 w-full sm:w-fit">
                  <div className="inline-flex items-center gap-1.5">
                    <span className="font-bold text-[#D03E0B]">
                      SKU: {product.model}
                    </span>
                    <CopyRefButton value={product.model} label="SKU" />
                  </div>
                  <span className="hidden sm:inline text-slate-300">|</span>
                  <div className="inline-flex items-center gap-1.5">
                    <span className="font-semibold text-slate-700">
                      OEM Ref: {product.ref}
                    </span>
                    <CopyRefButton value={product.ref} label="OEM Reference" />
                  </div>
                </div>
                <p className="text-[11px] text-slate-500 leading-relaxed">
                  OEM references are used for identification and cross-reference
                  only. Confirm exact machine model and serial compatibility
                  with our sales team before ordering.
                </p>
                <p className="text-slate-600 leading-relaxed text-lg font-medium">
                  {product.description}
                </p>
              </div>

              {/* Dribbble Bento Specs Grid */}
              <div className="space-y-4">
                <h3 className="font-black text-[#0B0F19] text-xl tracking-wide uppercase font-mono flex items-center gap-2">
                  <Wrench className="h-5 w-5 text-[#FFBE00]" />
                  Technical Specifications
                </h3>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  {Object.entries(displaySpecs).map(
                    ([key, val]: [string, string]): React.JSX.Element => {
                      const isRotation: boolean = key
                        .toLowerCase()
                        .includes("rotation");
                      const isDisplacement: boolean =
                        key.toLowerCase().includes("displacement") ||
                        key.toLowerCase().includes("cc");
                      const isMaterial: boolean = key
                        .toLowerCase()
                        .includes("material");
                      const isWeight: boolean = key
                        .toLowerCase()
                        .includes("weight");

                      if (isRotation) {
                        const isClockwise: boolean =
                          val.toLowerCase().includes("clockwise") &&
                          !val.toLowerCase().includes("anti");
                        return (
                          <div
                            key={key}
                            className="col-span-1 bg-gradient-to-br from-slate-900 to-[#1E293B] border border-white/10 rounded-2xl p-4 flex flex-col justify-between items-center text-center shadow-md min-h-[140px] relative overflow-hidden group"
                          >
                            {/* Rotating Gear/Arrow overlay */}
                            <div className="w-12 h-12 flex items-center justify-center rounded-full bg-white/5 border border-white/10 mb-2 relative">
                              <RotateCw
                                className="h-6 w-6 text-[#FFBE00]"
                                style={{
                                  animation: `spin 6s linear infinite ${isClockwise ? "" : "reverse"}`,
                                }}
                              />
                              <span className="absolute text-[8px] font-mono font-bold text-white/40">
                                ROT
                              </span>
                            </div>
                            <div>
                              <div className="text-[10px] font-mono font-semibold text-white/50 uppercase tracking-wider mb-1">
                                {key}
                              </div>
                              <div className="text-xs font-black text-white">
                                {val}
                              </div>
                            </div>
                          </div>
                        );
                      }

                      if (isDisplacement) {
                        return (
                          <div
                            key={key}
                            className="col-span-1 bg-slate-50 border border-slate-100 rounded-2xl p-4 flex flex-col justify-between min-h-[140px] shadow-sm hover:shadow-md transition-shadow"
                          >
                            <div className="w-8 h-8 rounded-lg bg-[#FFBE00]/10 flex items-center justify-center text-lg mb-2">
                              <Layers className="h-4.5 w-4.5 text-[#FFBE00]" />
                            </div>
                            <div>
                              <div className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider mb-1">
                                {key}
                              </div>
                              <div className="text-sm font-black text-slate-900 font-mono">
                                {val}
                              </div>
                            </div>
                          </div>
                        );
                      }

                      if (isMaterial) {
                        return (
                          <div
                            key={key}
                            className="col-span-1 bg-slate-50 border border-slate-100 rounded-2xl p-4 flex flex-col justify-between min-h-[140px] shadow-sm hover:shadow-md transition-shadow"
                          >
                            <div className="w-8 h-8 rounded-lg bg-orange-500/10 flex items-center justify-center text-lg mb-2">
                              <Shield className="h-4.5 w-4.5 text-orange-500" />
                            </div>
                            <div>
                              <div className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider mb-1">
                                {key}
                              </div>
                              <div className="text-sm font-black text-slate-900">
                                {val}
                              </div>
                            </div>
                          </div>
                        );
                      }

                      if (isWeight) {
                        return (
                          <div
                            key={key}
                            className="col-span-1 bg-slate-50 border border-slate-100 rounded-2xl p-4 flex flex-col justify-between min-h-[140px] shadow-sm hover:shadow-md transition-shadow"
                          >
                            <div className="w-8 h-8 rounded-lg bg-blue-500/10 flex items-center justify-center text-lg mb-2">
                              <Scale className="h-4.5 w-4.5 text-blue-500" />
                            </div>
                            <div>
                              <div className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider mb-1">
                                {key}
                              </div>
                              <div className="text-sm font-black text-slate-900 font-mono">
                                {val}
                              </div>
                            </div>
                          </div>
                        );
                      }

                      // General Specs card
                      return (
                        <div
                          key={key}
                          className="col-span-1 bg-slate-50 border border-slate-100 rounded-2xl p-4 flex flex-col justify-between min-h-[140px] shadow-sm hover:shadow-md transition-shadow"
                        >
                          <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-lg mb-2 text-slate-500">
                            <Award className="h-4.5 w-4.5 text-slate-500" />
                          </div>
                          <div>
                            <div
                              className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider mb-1 truncate"
                              title={key}
                            >
                              {key}
                            </div>
                            <div
                              className="text-xs font-extrabold text-slate-800 line-clamp-2 leading-tight"
                              title={val}
                            >
                              {val}
                            </div>
                          </div>
                        </div>
                      );
                    }
                  )}
                </div>
              </div>

              {/* B2B Specs & Interactive Panel */}
              <ProductB2BPanel product={product} />
            </div>
          </div>

          {/* Related Products Grid */}
          {relatedProducts.length > 0 && (
            <div
              id="related-products"
              className="mt-20 border-t border-slate-100 pt-16"
            >
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-2xl font-black text-[#0B0F19] tracking-tight">
                  Related Spares Catalog
                </h2>
                <Link
                  href="/products"
                  className="text-[#FF6B35] hover:text-[#e55a25] text-sm font-bold flex items-center gap-1 group"
                >
                  View full catalog{" "}
                  <ArrowRight className="h-4 w-4 group-hover:translate-x-1.5 transition-transform" />
                </Link>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {relatedProducts.map(
                  (p: Product): React.JSX.Element => (
                    <Link
                      key={p.slug}
                      href={`/products/${p.slug}`}
                      className="group bg-gray-50/50 rounded-2xl p-4 border border-gray-100 hover:shadow-lg hover:bg-white transition-all duration-300 flex flex-col h-full"
                    >
                      <div
                        className="relative h-32 rounded-xl overflow-hidden mb-4 border border-gray-200/50 shrink-0"
                        style={{
                          backgroundColor: p.backgroundColor || "#F2F3F4",
                        }}
                      >
                        <ViewTransition name={`product-image-${p.slug}`}>
                          <SafeImage
                            src={p.image}
                            alt={p.name}
                            fill
                            sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 25vw"
                            className="object-contain p-3 group-hover:scale-105 transition-transform duration-500"
                          />
                        </ViewTransition>
                      </div>
                      <div className="font-extrabold text-sm text-[#0B0F19] mb-1 line-clamp-2 leading-snug group-hover:text-[#FF6B35] transition-colors">
                        {p.name}
                      </div>
                      <div className="text-[10px] text-[#FF6B35] font-mono font-bold mt-auto">
                        {p.model}
                      </div>
                    </Link>
                  )
                )}
              </div>
            </div>
          )}
        </div>
      </section>
    </ViewTransition>
  );
}
