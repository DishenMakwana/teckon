"use client";

import type { Product } from "@/types/product";
import type { ProductsCarouselProps } from "@/types/home";
import { useRef, useState } from "react";
import Link from "next/link";
import { motion, useInView } from "framer-motion";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Pagination } from "swiper/modules";
import ProductCard from "@/components/products/ProductCard";

import "swiper/css";
import "swiper/css/pagination";

export default function ProductsCarousel({
  products,
}: ProductsCarouselProps): React.JSX.Element {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });
  const [clickedSlug, setClickedSlug] = useState<string | null>(null);

  return (
    <section id="catalogue" className="py-20 bg-white" ref={ref}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <span className="text-[#C2410C] font-semibold text-sm uppercase tracking-widest mb-3 block">
            Our Catalogue
          </span>
          <h2 className="text-4xl font-black text-[#111111] mb-4">
            Our Top Products
          </h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Wholesaler &amp; suppliers store supplying precision-engineered auto
            parts and earthmoving spares for JCB, L&amp;T, JD, Terex, CAT, and
            heavy fleets since 2000.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7, delay: 0.2 }}
        >
          <Swiper
            modules={[Autoplay, Pagination]}
            spaceBetween={24}
            slidesPerView={1}
            autoplay={{ delay: 4000, disableOnInteraction: false }}
            pagination={{ clickable: true }}
            breakpoints={{
              640: { slidesPerView: 2 },
              1024: { slidesPerView: 4 },
            }}
            className=""
          >
            {products.map(
              (product: Product): React.JSX.Element => (
                <SwiperSlide
                  key={product.slug}
                  className="pb-12 flex animate-fade-in"
                >
                  <ProductCard
                    product={product}
                    clickedSlug={clickedSlug}
                    setClickedSlug={setClickedSlug}
                  />
                </SwiperSlide>
              )
            )}
          </Swiper>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="text-center mt-12"
        >
          <Link
            href="/products"
            className="inline-flex items-center gap-2 border-2 border-[#1E293B] text-[#1E293B] font-bold px-8 py-3 rounded-xl hover:bg-[#1E293B] hover:text-white transition-colors"
          >
            Explore Products
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
