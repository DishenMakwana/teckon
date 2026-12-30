/**
 * Shape for each blog post stored in the content system.
 */
export interface BlogPost {
  slug: string;
  title: string;
  excerpt: string;
  date: string; // ISO format: YYYY-MM-DD
  author: string;
  category: string;
  image: string;
  content: string;
}

export type BlogPostSummary = Omit<BlogPost, "content">;

export interface BlogCardProps {
  post: BlogPostSummary;
  clickedSlug: string | null;
  setClickedSlug: (slug: string | null) => void;
}

export interface BlogListProps {
  posts: BlogPostSummary[];
}

export type BlogCategoryFilter =
  | "All"
  | "Maintenance"
  | "Hydraulics"
  | "Technology"
  | "Troubleshooting"
  | "Heavy Machinery"
  | "Company News";
