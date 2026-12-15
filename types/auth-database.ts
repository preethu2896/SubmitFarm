/** Narrow application database contract, not generated full-schema types. */
import type {
  ModerationAction,
  ProductStatus,
  ReportReason,
  ReportStatus,
} from '@/lib/products/moderation';

export type AccountProfile = {
  id: string;
  handle: string;
  display_name: string;
  bio: string;
  avatar_url: string | null;
  country_code: string | null;
  created_at: string;
  updated_at: string;
};

export type DraftAssetRow = {
  id: string;
  draft_id: string;
  maker_id: string;
  kind: 'logo' | 'screenshot';
  storage_bucket: string;
  object_path: string;
  mime_type: 'image/png' | 'image/jpeg' | 'image/webp' | 'image/avif';
  byte_size: number;
  alt_text: string;
  status: 'pending' | 'approved' | 'rejected';
  created_at: string;
};

export type ProductRow = {
  id: string;
  maker_id: string;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  website_url: string;
  canonical_url: string | null;
  source_draft_id: string | null;
  founding_free_requested: boolean;
  launch_week_start: string | null;
  launch_activation_issue: 'cancelled' | 'eligibility' | 'missed_start' | null;
  free_booking_issue: 'premium_required' | 'no_seats' | null;
  audience: string;
  alternatives: string;
  features: string[];
  technologies: string[];
  social_links: Record<string, string>;
  pricing: 'Free' | 'Freemium' | 'Paid' | 'Open source';
  platform: string;
  platforms: string[];
  status: ProductStatus;
  is_sample: boolean;
  is_bootstrap: boolean;
  completed_test_count: number;
  outbound_click_count: number;
  published_at: string | null;
  created_at: string;
  updated_at: string;
};

export type ProductLaunchCommentRow = {
  product_id: string;
  comment: string;
  created_at: string;
  updated_at: string;
};

export type ProductAssetRow = {
  id: string;
  product_id: string;
  kind: 'logo' | 'screenshot';
  storage_bucket: string;
  object_path: string;
  mime_type: 'image/png' | 'image/jpeg' | 'image/webp' | 'image/avif';
  byte_size: number;
  alt_text: string;
  sort_order: number;
  status: 'pending' | 'approved' | 'rejected';
  created_at: string;
  updated_at: string;
};

export type ModerationEventRow = {
  id: string;
  product_id: string;
  actor_id: string | null;
  action: ModerationAction;
  from_status: ProductStatus | null;
  to_status: ProductStatus | null;
  maker_note: string;
  created_at: string;
};

export type ModerationInternalNoteRow = {
  id: string;
  event_id: string | null;
  product_id: string;
  author_id: string | null;
  note: string;
  created_at: string;
};

export type ProductReportRow = {
  id: string;
  product_id: string;
  reporter_id: string;
  reason: ReportReason;
  details: string;
  evidence_url: string | null;
  status: ReportStatus;
  resolution_note: string;
  resolved_by: string | null;
  resolved_at: string | null;
  created_at: string;
  updated_at: string;
};

export type TestChallengeStatus = 'active' | 'completed' | 'expired' | 'invalidated';

export type TestChallengeRow = {
  id: string;
  tester_id: string;
  product_id: string;
  clerk_session_id: string;
  nonce_hash: string;
  challenge_signature: string;
  target_url: string;
  minimum_seconds: number;
  status: TestChallengeStatus;
  started_at: string;
  minimum_ready_at: string;
  expires_at: string;
  consumed_at: string | null;
  invalidated_at: string | null;
  created_at: string;
  updated_at: string;
};

export interface AuthDatabase {
  public: {
    Tables: {
      directory_campaign_batches: {
        Row: import('@/lib/directories/campaign-batches').DirectoryBatch & { maker_id: string; product_host: string };
        Insert: never;
        Update: never;
        Relationships: [];
      };
      directory_campaign_products: {
        Row: import('@/lib/directories/campaign-products').CampaignProduct & {
          maker_id: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          source_product_id: string | null;
          package_id: import('@/lib/directories/campaign-products').CampaignPackage;
          data: import('@/lib/directories/campaign-products').CampaignProductData;
        };
        Update: Pick<import('@/lib/directories/campaign-products').CampaignProduct, 'package_id' | 'data'>;
        Relationships: [];
      };
      draft_badge_checks: {
        Row: { draft_id: string; revision: number; badge_found: boolean; checked_at: string };
        Insert: { draft_id: string; revision: number; badge_found: boolean; checked_at?: string };
        Update: { revision?: number; badge_found?: boolean; checked_at?: string };
        Relationships: [];
      };
      account_drafts: {
        Row: {
          id: string;
          maker_id: string;
          data: import('@/lib/account-drafts').AccountDraftData;
          import_key: string | null;
          revision: number;
          created_at: string;
          updated_at: string;
        };
        Insert: { data: import('@/lib/account-drafts').AccountDraftData; import_key?: string };
        Update: { data: import('@/lib/account-drafts').AccountDraftData };
        Relationships: [];
      };
      draft_assets: {
        Row: DraftAssetRow;
        Insert: {
          id?: string;
          draft_id: string;
          maker_id: string;
          kind: 'logo' | 'screenshot';
          storage_bucket?: string;
          object_path: string;
          mime_type: 'image/png' | 'image/jpeg' | 'image/webp' | 'image/avif';
          byte_size: number;
          alt_text?: string;
          status?: 'pending' | 'approved' | 'rejected';
        };
        Update: { alt_text?: string };
        Relationships: [];
      };
      products: {
        Row: ProductRow;
        Insert: {
          id?: string;
          maker_id: string;
          slug: string;
          name: string;
          tagline?: string;
          description?: string;
          website_url: string;
          canonical_url?: string | null;
          source_draft_id?: string | null;
          audience?: string;
          alternatives?: string;
          features?: string[];
          technologies?: string[];
          social_links?: Record<string, string>;
          pricing?: 'Free' | 'Freemium' | 'Paid' | 'Open source';
          platform?: string;
          platforms?: string[];
          status?: ProductStatus;
          is_sample?: boolean;
          is_bootstrap?: boolean;
          completed_test_count?: number;
          outbound_click_count?: number;
          published_at?: string | null;
        };
        Update: Partial<{
          maker_id: string;
          slug: string;
          name: string;
          tagline: string;
          description: string;
          website_url: string;
          canonical_url: string | null;
          source_draft_id: string | null;
          audience: string;
          alternatives: string;
          features: string[];
          technologies: string[];
          social_links: Record<string, string>;
          pricing: 'Free' | 'Freemium' | 'Paid' | 'Open source';
          platform: string;
          platforms: string[];
          status: ProductStatus;
          published_at: string | null;
        }>;
        Relationships: [];
      };
      product_launch_comments: {
        Row: ProductLaunchCommentRow;
        Insert: {
          product_id: string;
          comment?: string;
        };
        Update: {
          comment?: string;
        };
        Relationships: [];
      };
      product_categories: {
        Row: { product_id: string; category_slug: string };
        Insert: { product_id: string; category_slug: string };
        Update: { product_id?: string; category_slug?: string };
        Relationships: [];
      };
      product_assets: {
        Row: ProductAssetRow;
        Insert: {
          id?: string;
          product_id: string;
          kind: 'logo' | 'screenshot';
          storage_bucket?: string;
          object_path: string;
          mime_type: 'image/png' | 'image/jpeg' | 'image/webp' | 'image/avif';
          byte_size: number;
          alt_text?: string;
          sort_order?: number;
          status?: 'pending' | 'approved' | 'rejected';
        };
        Update: { alt_text?: string; sort_order?: number; status?: 'pending' | 'approved' | 'rejected' };
        Relationships: [];
      };
      moderation_events: {
        Row: ModerationEventRow;
        Insert: {
          id?: string;
          product_id: string;
          actor_id?: string | null;
          action: ModerationAction;
          from_status?: ProductStatus | null;
          to_status?: ProductStatus | null;
          maker_note?: string;
        };
        Update: never;
        Relationships: [];
      };
      moderation_internal_notes: {
        Row: ModerationInternalNoteRow;
        Insert: {
          id?: string;
          event_id?: string | null;
          product_id: string;
          author_id?: string | null;
          note: string;
        };
        Update: never;
        Relationships: [];
      };
      product_reports: {
        Row: ProductReportRow;
        Insert: {
          id?: string;
          product_id: string;
          reporter_id?: string;
          reason: ReportReason;
          details: string;
          evidence_url?: string | null;
        };
        Update: {
          status?: ReportStatus;
          resolution_note?: string;
          resolved_by?: string | null;
          resolved_at?: string | null;
        };
        Relationships: [];
      };
      test_challenges: {
        Row: TestChallengeRow;
        Insert: {
          id?: string;
          tester_id: string;
          product_id: string;
          clerk_session_id: string;
          nonce_hash: string;
          challenge_signature: string;
          target_url: string;
          minimum_seconds?: number;
          status?: TestChallengeStatus;
          started_at?: string;
          minimum_ready_at: string;
          expires_at: string;
        };
        Update: {
          status?: TestChallengeStatus;
          consumed_at?: string | null;
          invalidated_at?: string | null;
        };
        Relationships: [];
      };
      profiles: {
        Row: AccountProfile;
        Insert: {
          id?: string;
          handle: string;
          display_name: string;
          bio?: string;
          avatar_url?: string | null;
          country_code?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<AccountProfile>;
        Relationships: [];
      };
    };
    Views: Record<never, never>;
    Functions: {
      my_directory_intakes: { Args: { p_host: string }; Returns: string[] };
      approve_directory_batch: {
        Args: {
          p_owner: string; p_id: string; p_product: string; p_revision: number; p_host: string;
          p_digest: string; p_snapshot: import('@/lib/directories/campaign-batches').DirectoryBatchSnapshot;
        };
        Returns: string;
      };
      cancel_directory_batch: { Args: { p_owner: string; p_id: string }; Returns: boolean };
      read_launch_week_availability: {
        Args: Record<never, never>;
        Returns: import('@/lib/launch-week-preview').LaunchWeek[];
      };
      read_weekly_launch_votes: {
        Args: { p_week_start: string };
        Returns: { product_id: string; slug: string; name: string; vote_count: number; rank_order: number }[];
      };
      read_closed_launch_weeks: {
        Args: Record<never, never>;
        Returns: { week_start: string }[];
      };
      read_my_weekly_votes: {
        Args: Record<never, never>;
        Returns: { product_id: string; voted: boolean; is_own: boolean }[];
      };
      set_weekly_launch_vote: {
        Args: { p_product_id: string; p_voted: boolean };
        Returns: { voted: boolean; vote_count: number }[];
      };
      cancel_founding_free_booking: {
        Args: { p_product_id: string };
        Returns: boolean;
      };
      record_draft_badge_check: {
        Args: { p_draft_id: string; p_maker_id: string; p_revision: number; p_badge_found: boolean; p_checked_at: string };
        Returns: boolean;
      };
      my_account_context: {
        Args: Record<never, never>;
        Returns: { profile_id: string | null; is_admin: boolean; is_blocked: boolean }[];
      };
      provision_profile: {
        Args: { clerk_subject: string; profile_handle: string; profile_name: string };
        Returns: string;
      };
      disable_clerk_identity: {
        Args: { clerk_subject: string; event_id: string };
        Returns: undefined;
      };
      issue_test_challenge: {
        Args: {
          p_id: string;
          p_tester_id: string;
          p_product_id: string;
          p_clerk_session_id: string;
          p_nonce_hash: string;
          p_signature: string;
          p_started_at: string;
          p_expires_at: string;
        };
        Returns: {
          session_id: string;
          target_url: string;
          minimum_seconds: number;
          started_at: string;
          minimum_ready_at: string;
          expires_at: string;
        }[];
      };
      replace_product_categories: {
        Args: {
          p_product_id: string;
          p_categories: string[];
        };
        Returns: string[];
      };
      submit_draft_product: {
        Args: {
          p_maker_id: string;
          p_source_draft_id: string;
          p_slug: string;
          p_name: string;
          p_tagline: string;
          p_description: string;
          p_website_url: string;
          p_canonical_url: string;
          p_pricing: string;
          p_platform: string;
          p_platforms: string[];
          p_technologies: string[];
          p_social_links: Record<string, string>;
          p_audience: string;
          p_alternatives: string;
          p_categories: string[];
          p_launch_comment: string;
        };
        Returns: {
          id: string;
          slug: string;
          name: string;
          status: ProductStatus;
          canonical_url: string | null;
        }[];
      };
      finalize_draft_product_submission: {
        Args: {
          p_product_id: string;
          p_maker_id: string;
          p_expected_asset_count: number;
        };
        Returns: {
          id: string;
          slug: string;
          name: string;
          status: ProductStatus;
          canonical_url: string | null;
        }[];
      };
      finalize_founding_free_launch: {
        Args: {
          p_product_id: string;
          p_maker_id: string;
          p_draft_id: string;
          p_revision: number;
          p_expected_asset_count: number;
          p_flag: string | null;
        };
        Returns: {
          id: string;
          slug: string;
          name: string;
          status: ProductStatus;
          launch_week_start: string | null;
        }[];
      };
      resubmit_product_revision: {
        Args: {
          p_product_id: string;
          p_maker_id: string;
          p_slug: string;
          p_name: string;
          p_tagline: string;
          p_description: string;
          p_website_url: string;
          p_canonical_url: string;
          p_pricing: string;
          p_platform: string;
          p_platforms: string[];
          p_technologies: string[];
          p_social_links: Record<string, string>;
          p_audience: string;
          p_alternatives: string;
          p_categories: string[];
          p_launch_comment: string;
        };
        Returns: {
          id: string;
          slug: string;
          name: string;
          status: ProductStatus;
          canonical_url: string | null;
        }[];
      };
      admin_edit_product_revision: {
        Args: {
          p_product_id: string;
          p_actor_id: string;
          p_name: string;
          p_tagline: string;
          p_description: string;
          p_website_url: string;
          p_canonical_url: string;
          p_pricing: string;
          p_platform: string;
          p_platforms: string[] | null;
          p_technologies: string[] | null;
          p_social_links: Record<string, string> | null;
          p_audience: string;
          p_alternatives: string;
          p_features: string[];
          p_categories: string[];
          p_launch_comment: string;
          p_maker_note: string;
          p_internal_note: string;
        };
        Returns: {
          id: string;
          name: string;
          tagline: string;
          description: string;
          website_url: string;
          canonical_url: string | null;
          pricing: 'Free' | 'Freemium' | 'Paid' | 'Open source';
          platform: string;
          platforms: string[];
          technologies: string[];
          social_links: Record<string, string>;
          audience: string;
          alternatives: string;
          launch_comment: string;
          features: string[];
          status: ProductStatus;
        }[];
      };
    };
    Enums: Record<never, never>;
    CompositeTypes: Record<never, never>;
  };
}
