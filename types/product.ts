export type CropStage = 'seed' | 'sprout' | 'crop' | 'tree' | 'golden_harvest';
export type PricingModel = 'Free' | 'Freemium' | 'Paid' | 'Open source';
export interface Category {
  slug: string;
  name: string;
  description: string;
  guidance: string;
}
export interface Product {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  audience: string;
  features: readonly string[];
  categories: readonly string[];
  pricing: PricingModel;
  platform: string;
  maker: string;
  color: string;
  completed_test_count: number;
  outbound_click_count: number;
  published_at: string;
  is_sample: boolean;
}
export type SortOrder = 'needs-feedback' | 'newest' | 'most-tested';
export interface CatalogFilters {
  query: string;
  category: string;
  pricing: string;
  sort: SortOrder;
  page: number;
}
