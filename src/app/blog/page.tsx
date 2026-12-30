import type { Metadata } from "next";
import Image from "next/image";
import { Suspense } from "react";
import BreadcrumbBar from "@/components/ui/BreadcrumbBar";
import BlogList from "@/components/blog/BlogList";
import { getBlogPosts } from "@/lib/db";
import { BlogPost, type BlogPostSummary } from "@/types/blog";
import { COMPANY } from "@/lib/company";

export const unstable_instant = false;

export const metadata: Metadata = {
  alternates: { canonical: "/blog" },
  title: "Blog & News | Teckon® Quality Spares",
  description:
    "Technical guides, industry news, and company updates from Teckon® — India's hydraulic parts specialists.",
  keywords: [
    "JCB spares maintenance",
    "excavator parts guides",
    "hydraulic troubleshooting tips",
    "heavy machinery blogs",
    "construction equipment spares news",
    "hydraulic pump rebuild guide",
    "heavy machinery hydraulic maintenance guide",
    "how to troubleshoot JCB backhoe loader hydraulic system",
    "step by step hydraulic pump rebuild tutorial",
    "excavator loader maintenance and service tips",
  ],
};

export default async function BlogPage(): Promise<React.JSX.Element> {
  const blogPosts: BlogPost[] = await getBlogPosts();
  const blogSummaries: BlogPostSummary[] = blogPosts.map(
    ({ content: _content, ...summary }: BlogPost): BlogPostSummary => summary
  );

  const blogListSchema: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Blog",
    name: "Blog & News | Teckon® Quality Spares",
    description:
      "Technical guides, industry news, and company updates from Teckon® — India's hydraulic parts specialists.",
    url: `${COMPANY.url}/blog`,
    blogPost: blogPosts.map(
      (post: BlogPost): Record<string, unknown> => ({
        "@type": "BlogPosting",
        headline: post.title,
        description: post.excerpt,
        datePublished: post.date,
        url: `${COMPANY.url}/blog/${post.slug}`,
        image: post.image,
      })
    ),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(blogListSchema) }}
      />
      <section
        id="blog-hero"
        className="bg-teckon-dark-blue py-20 relative overflow-hidden"
      >
        <div className="absolute inset-0 opacity-10">
          <Image
            src="/images/blog-hydraulics.webp"
            alt="Hydraulic components, control valves, and precision parts display"
            fill
            sizes="100vw"
            className="object-cover"
          />
        </div>
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <BreadcrumbBar items={[{ label: "Blog" }]} />
          <h1 className="text-4xl sm:text-5xl font-black text-white mt-6 mb-4">
            Blog & Industry News
          </h1>
          <p className="text-white/70 text-xl max-w-2xl">
            Technical guides, maintenance tips, and updates from the Teckon®
            team.
          </p>
        </div>
      </section>

      <section id="blog-list" className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Suspense
            fallback={
              <div className="h-96 flex items-center justify-center">
                <div className="w-8 h-8 border-4 border-[#FFBE00] border-t-transparent rounded-full animate-spin" />
              </div>
            }
          >
            <BlogList posts={blogSummaries} />
          </Suspense>
        </div>
      </section>
    </>
  );
}
