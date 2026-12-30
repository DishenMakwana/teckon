import { cache } from "react";
import { PRODUCTS, BLOG_POSTS, COMPANY } from "@/lib/data";
import { Product } from "@/types/product";
import { BlogPost } from "@/types/blog";
import { CompanyInfo } from "@/types/company-info";
import {
  HomePageData,
  ProductDetailPageData,
  BlogDetailPageData,
} from "@/types/database";

// In-memory local cache store to minimize load times and avoid repeated object allocations
const localCache: Map<string, unknown> = new Map<string, unknown>();

function getOrSetCache<T>(key: string, fetcher: () => T): T {
  if (localCache.has(key)) {
    return localCache.get(key) as T;
  }
  const result: T = fetcher();
  localCache.set(key, result);
  return result;
}

export const getProducts = cache(async (): Promise<Product[]> => {
  return getOrSetCache("all_products", (): Product[] => [...PRODUCTS]);
});

export const getProductBySlug = cache(
  async (slug: string): Promise<Product | undefined> => {
    return getOrSetCache(`product_${slug}`, (): Product | undefined =>
      PRODUCTS.find((p: Product): boolean => p.slug === slug)
    );
  }
);

const getRelatedProducts = cache(
  async (
    category: string,
    currentSlug: string,
    limit: number = 4
  ): Promise<Product[]> => {
    return getOrSetCache(
      `related_products_${category}_${currentSlug}_${limit}`,
      (): Product[] =>
        PRODUCTS.filter(
          (p: Product): boolean =>
            p.category === category && p.slug !== currentSlug
        ).slice(0, limit)
    );
  }
);

export const getBlogPosts = cache(async (): Promise<BlogPost[]> => {
  return getOrSetCache("all_blog_posts", (): BlogPost[] => [...BLOG_POSTS]);
});

export const getBlogPostBySlug = cache(
  async (slug: string): Promise<BlogPost | undefined> => {
    return getOrSetCache(`blog_post_${slug}`, (): BlogPost | undefined =>
      BLOG_POSTS.find((p: BlogPost): boolean => p.slug === slug)
    );
  }
);

const getRelatedBlogPosts = cache(
  async (currentSlug: string, limit: number = 2): Promise<BlogPost[]> => {
    return getOrSetCache(
      `related_blog_posts_${currentSlug}_${limit}`,
      (): BlogPost[] =>
        BLOG_POSTS.filter(
          (p: BlogPost): boolean => p.slug !== currentSlug
        ).slice(0, limit)
    );
  }
);

const getCompanyInfo = cache(async (): Promise<CompanyInfo> => {
  return getOrSetCache("company_info", (): CompanyInfo => ({ ...COMPANY }));
});

export const getHomePageData = cache(async (): Promise<HomePageData> => {
  const [products, blogs, company]: [Product[], BlogPost[], CompanyInfo] =
    await Promise.all([getProducts(), getBlogPosts(), getCompanyInfo()]);
  return { products, blogs, company };
});

export const getProductDetailPageData = cache(
  async (slug: string): Promise<ProductDetailPageData> => {
    const product: Product | undefined = await getProductBySlug(slug);
    if (!product) {
      return { product: undefined, related: [] };
    }
    const related: Product[] = await getRelatedProducts(
      product.category,
      product.slug,
      4
    );
    return { product, related };
  }
);

export const getBlogDetailPageData = cache(
  async (slug: string): Promise<BlogDetailPageData> => {
    const [post, related]: [BlogPost | undefined, BlogPost[]] =
      await Promise.all([
        getBlogPostBySlug(slug),
        getRelatedBlogPosts(slug, 2),
      ]);
    return { post, related };
  }
);
