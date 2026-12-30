import { Product } from "@/types/product";
import { BlogPost } from "@/types/blog";
import { CompanyInfo } from "@/types/company-info";

export interface HomePageData {
  products: Product[];
  blogs: BlogPost[];
  company: CompanyInfo;
}

export interface ProductDetailPageData {
  product: Product | undefined;
  related: Product[];
}

export interface BlogDetailPageData {
  post: BlogPost | undefined;
  related: BlogPost[];
}
