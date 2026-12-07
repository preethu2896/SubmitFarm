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
  audience: string;
  features: string[];
  pricing: 'Free' | 'Freemium' | 'Paid' | 'Open source';
  platform: string;
  status: ProductStatus;
  is_sample: boolean;
  is_bootstrap: boolean;
  completed_test_count: number;
  outbound_click_count: number;
  published_at: string | null;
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
          features?: string[];
          pricing?: 'Free' | 'Freemium' | 'Paid' | 'Open source';
          platform?: string;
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
          features: string[];
          pricing: 'Free' | 'Freemium' | 'Paid' | 'Open source';
          platform: string;
          status: ProductStatus;
          published_at: string | null;
        }>;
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
    };
    Enums: Record<never, never>;
    CompositeTypes: Record<never, never>;
  };
}
