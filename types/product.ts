export type CropStage = 'seed' | 'sprout' | 'crop' | 'tree' | 'golden_harvest';
export type PricingModel = 'Free' | 'Freemium' | 'Paid' | 'Open source';
export interface Category {
  slug: string;
  name: string;
  description: string;
  guidance: string;
}
export interface Product {
  website_url?: string;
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
  /** Optional flags populated only when verified backend state grants entitlement/placement. */
  is_premium?: boolean;
  is_sponsored?: boolean;
  weekly_rank?: 1 | 2 | 3 | null;
  weekly_vote_count?: number;
}
export type SortOrder = 'needs-feedback' | 'newest' | 'most-tested';
export interface CatalogFilters {
  query: string;
  category: string;
  pricing: string;
  sort: SortOrder;
  page: number;
}
