import type { Product } from "@/types/product";
import type { BlogPost } from "@/types/blog";
import type { MetadataRoute } from "next";
import { COMPANY } from "@/lib/company";
import { PRODUCTS, BLOG_POSTS } from "@/lib/data";

/**
 * Native Next.js sitemap convention.
 *
 * Previously this was a custom route.ts at src/app/sitemap.xml/route.ts.
 * That pattern conflicts with Next.js's own metadata file handling for
 * "sitemap.xml", causing intermittent "Temporary processing error" in
 * Google Search Console. The native sitemap.ts convention is the correct,
 * stable approach.
 *
 * Note: The `images` field is a Next.js 15.1+ extension to MetadataRoute.Sitemap.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const base: string = COMPANY.url;
  const latestContentDate: string = BLOG_POSTS.reduce(
    (latest: string, post: BlogPost): string =>
      post.date > latest ? post.date : latest,
    "2025-06-18"
  );
  const lastModified: string = `${latestContentDate}T00:00:00.000Z`;

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: `${base}`,
      lastModified,
      changeFrequency: "monthly",
      priority: 1.0,
      images: [`${base}/teckon.png`],
    },
    {
      url: `${base}/about`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.8,
      images: [`${base}/teckon.png`],
    },
    {
      url: `${base}/products`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${base}/quality`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${base}/events`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${base}/careers`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${base}/blog`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${base}/contact`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${base}/terms`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.4,
    },
    {
      url: `${base}/privacy-policy`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.4,
    },
  ];

  const productRoutes: MetadataRoute.Sitemap = PRODUCTS.map(
    (product: Product): MetadataRoute.Sitemap[number] => ({
      url: `${base}/products/${product.slug}`,
      lastModified,
      changeFrequency: "monthly" as const,
      priority: 0.7,
      ...(product.image ? { images: [`${base}${product.image}`] } : {}),
    })
  );

  const blogRoutes: MetadataRoute.Sitemap = BLOG_POSTS.map(
    (post: BlogPost): MetadataRoute.Sitemap[number] => ({
      url: `${base}/blog/${post.slug}`,
      lastModified: `${post.date}T00:00:00.000Z`,
      changeFrequency: "monthly" as const,
      priority: 0.6,
      ...(post.image ? { images: [`${base}${post.image}`] } : {}),
    })
  );

  return [...staticRoutes, ...productRoutes, ...blogRoutes];
}
