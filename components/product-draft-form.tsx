'use client';

import { useCallback, useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  Code2,
  ExternalLink,
  Eye,
  FileText,
  Globe,
  Image as ImageIcon,
  ImagePlus,
  Laptop,
  LoaderCircle,
  MessageSquare,
  Monitor,
  Pencil,
  Plus,
  Puzzle,
  Save,
  Search,
  Send,
  Smartphone,
  Terminal,
  Trash2,
  X,
} from 'lucide-react';
import { categories } from '@/lib/catalog';
import {
  DRAFT_KEY,
  MAX_ALTERNATIVES_LENGTH,
  MAX_AUDIENCE_LENGTH,
  MAX_CATEGORIES,
  MAX_TECH_LENGTH,
  MAX_TECHNOLOGIES,
  PLATFORM_OPTIONS,
  PRICING_OPTIONS,
  SOCIAL_PLATFORM_CONFIG,
  WIZARD_IMPORT_KEY,
  WIZARD_STATE_KEY,
  isPublicWebUrl,
  normalizeInputUrl,
  normalizePlatformList,
  normalizeSocialLinks,
  normalizeTechnologyList,
  parseDraft,
  parseWizardRecoveryState,
  validateSocialUrl,
  type ExtractionSource,
  type PlatformOption,
  type ProductDraft,
  type SocialPlatformKey,
  type ValidatedWizardSteps,
  type WizardInferredFields,
  type WizardStep,
} from '@/lib/drafts';
import type { AccountDraft } from '@/lib/account-drafts';
import {
  normalizeProductSlug,
  slugifyProductName,
  validateProductSlug,
} from '@/lib/products/canonical-url';
import { MAX_DRAFT_SCREENSHOTS, useDraftAssets } from '@/components/draft-assets';
import { ProductListingPreview, type PreviewMedia } from '@/components/submit/listing-preview';
import { SocialPlatformIcon } from '@/components/submit/social-icons';
import { TechnologyBrandIcon } from '@/components/submit/tech-icon';
import type { TechBrandIcon } from '@/lib/technologies';
import {
  LaunchCommentDialogSheet,
  PreviewModalSheet,
  StartOverConfirmDialog,
} from '@/components/submit/wizard-modals';

export interface ProductDraftFormProps {
  initialWebsite?: string;
  account?: boolean;
  initialDraft?: AccountDraft;
  existingDrafts?: AccountDraft[];
  draftsLoadError?: boolean;
  initialTechIcons?: TechBrandIcon[];
}

const STEPS: readonly { num: WizardStep; label: string }[] = [
  { num: 1, label: 'Website' },
  { num: 2, label: 'Product' },
  { num: 3, label: 'Details' },
  { num: 4, label: 'Launch' },
];

const emptyDraft: ProductDraft = {
  website: '',
  name: '',
  tagline: '',
  description: '',
  category: '',
  categories: [],
  pricing: 'Free',
  technologies: [],
  socialLinks: {},
  platforms: [],
  audience: '',
  alternatives: '',
  slug: '',
  launchComment: '',
  savedAt: '',
};

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function platformIcon(platform: PlatformOption): React.JSX.Element {
  switch (platform) {
    case 'Web':
      return <Globe size={14} aria-hidden="true" />;
    case 'iOS':
    case 'Android':
      return <Smartphone size={14} aria-hidden="true" />;
    case 'Mac':
      return <Laptop size={14} aria-hidden="true" />;
    case 'Windows':
    case 'Linux':
      return <Monitor size={14} aria-hidden="true" />;
    case 'Chrome extension':
      return <Puzzle size={14} aria-hidden="true" />;
    case 'API':
      return <Code2 size={14} aria-hidden="true" />;
    case 'CLI':
      return <Terminal size={14} aria-hidden="true" />;
  }
}

function accountDraftToProductDraft(accountDraft: AccountDraft): ProductDraft {
  const cats =
    accountDraft.data.categories && accountDraft.data.categories.length > 0
      ? accountDraft.data.categories
      : accountDraft.data.category
        ? [accountDraft.data.category]
        : [];
  const defaultSlug =
    accountDraft.data.slug?.trim() ||
    slugifyProductName(accountDraft.data.name, accountDraft.data.website);
  return {
    website: accountDraft.data.website,
    name: accountDraft.data.name,
    tagline: accountDraft.data.tagline,
    description: accountDraft.data.description,
    category: cats[0] ?? '',
    categories: cats,
    pricing: accountDraft.data.pricing,
    technologies: accountDraft.data.technologies ?? [],
    socialLinks: accountDraft.data.socialLinks ?? {},
    platforms: accountDraft.data.platforms ?? [],
    audience: accountDraft.data.audience ?? '',
    alternatives: accountDraft.data.alternatives ?? '',
    slug: defaultSlug,
    launchComment: accountDraft.data.launchComment ?? '',
    savedAt: accountDraft.updated_at,
  };
}

function serializeSocialsForCompare(socials: ProductDraft['socialLinks']): string {
  const entries = SOCIAL_PLATFORM_CONFIG.map(cfg => {
    const raw = socials[cfg.key]?.trim() ?? '';
    return [cfg.key, raw ? normalizeInputUrl(raw) : ''] as const;
  }).filter(([, val]) => Boolean(val));
  return JSON.stringify(entries);
}

function draftMatchesCloud(draft: ProductDraft, cloud: AccountDraft): boolean {
  const cloudCats =
    cloud.data.categories && cloud.data.categories.length > 0
      ? cloud.data.categories
      : cloud.data.category
        ? [cloud.data.category]
        : [];
  return (
    normalizeInputUrl(draft.website) === cloud.data.website &&
    draft.name.trim() === cloud.data.name &&
    draft.tagline.trim() === cloud.data.tagline &&
    draft.description.trim() === cloud.data.description &&
    JSON.stringify(draft.categories) === JSON.stringify(cloudCats) &&
    draft.pricing === cloud.data.pricing &&
    JSON.stringify(draft.technologies) === JSON.stringify(cloud.data.technologies ?? []) &&
    serializeSocialsForCompare(draft.socialLinks) === serializeSocialsForCompare(cloud.data.socialLinks ?? {}) &&
    JSON.stringify(draft.platforms) === JSON.stringify(cloud.data.platforms ?? []) &&
    draft.audience.trim() === (cloud.data.audience ?? '').trim() &&
    draft.alternatives.trim() === (cloud.data.alternatives ?? '').trim() &&
    draft.slug.trim().toLowerCase() === (cloud.data.slug ?? '').trim().toLowerCase() &&
    draft.launchComment.trim() === (cloud.data.launchComment ?? '').trim()
  );
}

function formatTimer(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

function formatDisplayDomain(rawWebsite: string): string {
  const normalized = normalizeInputUrl(rawWebsite);
  try {
    return new URL(normalized).hostname.replace(/^www\./i, '');
  } catch {
    return rawWebsite.trim();
  }
}

function buildTechIconLookup(icons: TechBrandIcon[]): Record<string, TechBrandIcon> {
  const map: Record<string, TechBrandIcon> = {};
  for (const item of icons) {
    map[item.title.toLowerCase()] = item;
    map[item.slug.toLowerCase()] = item;
  }
  return map;
}

const TECH_CLIENT_ALIASES: Record<string, string> = {
  'next.js': 'nextdotjs',
  nextjs: 'nextdotjs',
  'tailwind css': 'tailwindcss',
  tailwind: 'tailwindcss',
  'node.js': 'nodedotjs',
  nodejs: 'nodedotjs',
  'anthropic claude': 'anthropic',
  claude: 'anthropic',
  postgres: 'postgresql',
};

function findTechIcon(name: string, iconMap: Record<string, TechBrandIcon>): TechBrandIcon | null {
  const lower = name.trim().toLowerCase();
  if (!lower) return null;
  if (iconMap[lower]) return iconMap[lower];
  const alias = TECH_CLIENT_ALIASES[lower];
  if (alias && iconMap[alias]) return iconMap[alias];
  const compact = lower.replace(/[^a-z0-9]/g, '');
  return iconMap[compact] ?? null;
}

export function ProductDraftForm({
  initialWebsite = '',
  account = false,
  initialDraft,
  existingDrafts = [],
  draftsLoadError = false,
  initialTechIcons = [],
}: ProductDraftFormProps): React.JSX.Element {
  const normalizedInitial = normalizeInputUrl(initialWebsite);

  const [entered, setEntered] = useState<boolean>(() => Boolean(initialDraft));
  const [preparing, setPreparing] = useState<boolean>(() => Boolean(!initialDraft && normalizedInitial));
  const [step, setStep] = useState<WizardStep>(1);
  const [entryUrl, setEntryUrl] = useState<string>(normalizedInitial);
  const [entryError, setEntryError] = useState<string>('');
  const [legacyBrowserDraft, setLegacyBrowserDraft] = useState<ProductDraft | null>(null);

  const [cloud, setCloud] = useState<AccountDraft | undefined>(initialDraft);
  const [draft, setDraft] = useState<ProductDraft>(() =>
    initialDraft
      ? accountDraftToProductDraft(initialDraft)
      : {
          ...emptyDraft,
          website: normalizedInitial,
          slug: normalizedInitial ? slugifyProductName('', normalizedInitial) : '',
        },
  );
  const [inferred, setInferred] = useState<WizardInferredFields>(() => ({
    slugManual: Boolean(initialDraft?.data.slug),
  }));
  const [validatedSteps, setValidatedSteps] = useState<ValidatedWizardSteps>(() =>
    initialDraft ? { product: true, details: true } : {},
  );
  const [preview, setPreview] = useState<PreviewMedia | null>(null);
  const [extractionSource, setExtractionSource] = useState<ExtractionSource>('manual');
  const [brokenFaviconUrl, setBrokenFaviconUrl] = useState<string | null>(null);
  const [changeUrlOpen, setChangeUrlOpen] = useState(false);
  const [changeUrlValue, setChangeUrlValue] = useState('');
  const [changeUrlError, setChangeUrlError] = useState('');
  const [assetGuidance, setAssetGuidance] = useState<'logo' | 'screenshots' | null>(null);
  const [confirmStartOverOpen, setConfirmStartOverOpen] = useState(false);

  const [scraping, setScraping] = useState(false);
  const [scrapeElapsed, setScrapeElapsed] = useState(0);
  const [scrapeMessage, setScrapeMessage] = useState('');
  const [scrapeError, setScrapeError] = useState(false);

  const [techPickerOpen, setTechPickerOpen] = useState(false);
  const [techQuery, setTechQuery] = useState('');
  const [techResults, setTechResults] = useState<TechBrandIcon[]>(() => initialTechIcons);
  const [techSearching, setTechSearching] = useState(false);
  const [techIconMap, setTechIconMap] = useState<Record<string, TechBrandIcon>>(() =>
    buildTechIconLookup(initialTechIcons),
  );
  const [techError, setTechError] = useState('');
  const [categoryError, setCategoryError] = useState('');
  const [lastPickedCategory, setLastPickedCategory] = useState<string>(
    () => (initialDraft?.data.categories?.[0] ?? initialDraft?.data.category ?? ''),
  );

  const [slugStatus, setSlugStatus] = useState<{
    state: 'idle' | 'checking' | 'available' | 'taken' | 'invalid' | 'unavailable';
    message: string;
  }>({ state: 'idle', message: '' });

  const [previewModalOpen, setPreviewModalOpen] = useState(false);
  const [commentModalOpen, setCommentModalOpen] = useState(false);

  const [stepError, setStepError] = useState('');
  const [busy, setBusy] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [statusError, setStatusError] = useState(false);
  const [submittedState, setSubmittedState] = useState<{ status: string; slug: string } | null>(null);
  const [duplicateConflict, setDuplicateConflict] = useState<{ id: string; name: string; canonicalUrl: string | null } | null>(
    null,
  );
  const [recoveryReady, setRecoveryReady] = useState<boolean>(Boolean(initialDraft));

  const scrapeSeqRef = useRef(0);
  const inFlightUrlRef = useRef<string | null>(null);
  const autoScrapedRef = useRef(false);
  const draftRef = useRef(draft);
  draftRef.current = draft;
  const previewBtnRef = useRef<HTMLButtonElement>(null);
  const commentBtnRef = useRef<HTMLButtonElement>(null);
  const startOverBtnRef = useRef<HTMLButtonElement>(null);
  const logoInputRef = useRef<HTMLInputElement>(null);
  const screenshotInputRef = useRef<HTMLInputElement>(null);

  const {
    assets: uploadedAssets,
    logoAssets,
    screenshotAssets,
    busy: assetBusy,
    status: assetStatus,
    setStatus: setAssetStatus,
    unavailable: assetsUnavailable,
    uploadLogo,
    uploadScreenshots,
    removeAsset,
  } = useDraftAssets(cloud?.id);

  // Real elapsed timer while extraction request is running
  useEffect(() => {
    if (!scraping) {
      setScrapeElapsed(0);
      return;
    }
    const startMs = Date.now();
    const timerId = window.setInterval(() => {
      setScrapeElapsed(Math.floor((Date.now() - startMs) / 1000));
    }, 250);
    return () => window.clearInterval(timerId);
  }, [scraping]);

  const persistBrowserPreparation = useCallback(
    (
      nextDraft: ProductDraft,
      nextStep: WizardStep,
      nextEntered: boolean,
      nextInferred: WizardInferredFields,
      nextValidated: ValidatedWizardSteps,
      nextSource: ExtractionSource,
      nextPreview: PreviewMedia | null,
    ): void => {
      if (initialDraft || !nextEntered) return;
      try {
        const nowIso = new Date().toISOString();
        const storedDraft: ProductDraft = { ...nextDraft, savedAt: nextDraft.savedAt || nowIso };
        localStorage.setItem(DRAFT_KEY, JSON.stringify(storedDraft));
        localStorage.setItem(
          WIZARD_STATE_KEY,
          JSON.stringify({
            entered: true,
            step: nextStep,
            website: nextDraft.website,
            inferred: nextInferred,
            validatedSteps: nextValidated,
            extractionSource: nextSource,
            preview: nextPreview,
            updatedAt: nowIso,
          }),
        );
      } catch {
        // Browser storage unavailable; in-memory state remains usable.
      }
    },
    [initialDraft],
  );

  const clearBrowserPreparation = useCallback((): void => {
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      const parsed = raw ? parseDraft(JSON.parse(raw)) : null;
      if (parsed?.savedAt) {
        localStorage.removeItem(`submitfarm:draft-import-key:${parsed.savedAt}`);
      }
      localStorage.removeItem(DRAFT_KEY);
      localStorage.removeItem(WIZARD_STATE_KEY);
      localStorage.removeItem(WIZARD_IMPORT_KEY);
    } catch {
      // Ignore storage errors.
    }
  }, []);

  const fetchMetadata = useCallback(
    async (rawUrl: string, options?: { autoAdvance?: boolean }): Promise<void> => {
      const autoAdvance = options?.autoAdvance ?? false;
      const candidate = normalizeInputUrl(rawUrl);
      if (!isPublicWebUrl(candidate)) {
        setScrapeError(true);
        setScrapeMessage('Enter a valid public HTTP or HTTPS website URL, or prepare manually.');
        return;
      }
      if (inFlightUrlRef.current === candidate) {
        return;
      }

      const attempt = ++scrapeSeqRef.current;
      inFlightUrlRef.current = candidate;
      setScraping(true);
      setScrapeError(false);
      setScrapeMessage('Reading your website…');
      setDraft(current => ({
        ...current,
        website: candidate,
        slug: current.slug || slugifyProductName(current.name, candidate),
      }));

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 12000);
      try {
        const response = await fetch('/api/scrape', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ url: candidate }),
          signal: controller.signal,
        });
        const result = await response.json().catch(() => ({}));
        if (attempt !== scrapeSeqRef.current) return;

        if (!response.ok) {
          throw new Error(
            result.message || 'Could not fetch details from that website. Retry or prepare manually.',
          );
        }

        const resolvedFinalUrl =
          typeof result.finalUrl === 'string' && isPublicWebUrl(result.finalUrl) ? result.finalUrl : candidate;
        const extractedTech = normalizeTechnologyList(result.technologies);
        const extractedSocials = normalizeSocialLinks(result.socialLinks);
        const extractedCategories: string[] = Array.isArray(result.categories)
          ? Array.from(
              new Set(
                (result.categories as unknown[]).filter(
                  (c): c is string => typeof c === 'string' && categories.some(cat => cat.slug === c),
                ),
              ),
            ).slice(0, MAX_CATEGORIES)
          : [];
        const extractedPlatforms = normalizePlatformList(result.platforms);
        const extractedPricing =
          typeof result.pricing === 'string' && (PRICING_OPTIONS as readonly string[]).includes(result.pricing)
            ? result.pricing
            : null;
        const extractedAudience = typeof result.audience === 'string' ? result.audience.trim().slice(0, MAX_AUDIENCE_LENGTH) : '';
        const extractedAlternatives =
          typeof result.alternatives === 'string' ? result.alternatives.trim().slice(0, MAX_ALTERNATIVES_LENGTH) : '';
        const extractedScreenshots = Array.isArray(result.screenshots)
          ? result.screenshots
              .filter((u: unknown): u is string => typeof u === 'string' && isPublicWebUrl(u))
              .slice(0, MAX_DRAFT_SCREENSHOTS)
          : [];
        const extractedLogo =
          typeof result.logo === 'string' && isPublicWebUrl(result.logo)
            ? result.logo
            : typeof result.favicon === 'string' && isPublicWebUrl(result.favicon)
              ? result.favicon
              : null;
        const extractedOgImage =
          typeof result.ogImage === 'string' && isPublicWebUrl(result.ogImage) ? result.ogImage : null;

        const base = draftRef.current;
        const nextName = base.name.trim() ? base.name : result.title || '';
        const nextInferred: WizardInferredFields = { ...inferred };
        if (!base.name.trim() && result.title) nextInferred.name = true;
        if (!base.tagline.trim() && result.tagline) nextInferred.tagline = true;
        if (!base.description.trim() && result.description) nextInferred.description = true;
        if (base.technologies.length === 0 && extractedTech.length > 0) nextInferred.technologies = true;
        if (
          SOCIAL_PLATFORM_CONFIG.some(
            cfg => !base.socialLinks[cfg.key]?.trim() && Boolean(extractedSocials[cfg.key]),
          )
        ) {
          nextInferred.socialLinks = true;
        }
        if (base.categories.length === 0 && extractedCategories.length > 0) nextInferred.categories = true;
        if (!inferred.pricingManual && extractedPricing) nextInferred.pricing = true;
        if (base.platforms.length === 0 && extractedPlatforms.length > 0) nextInferred.platforms = true;
        if (!base.audience.trim() && extractedAudience) nextInferred.audience = true;
        if (!base.alternatives.trim() && extractedAlternatives) nextInferred.alternatives = true;

        if (base.categories.length === 0 && extractedCategories.length > 0) {
          setLastPickedCategory(extractedCategories[0]);
        }

        const hasUsableName = nextName.trim().length >= 2;
        const extractedAny = Boolean(
          result.title ||
            result.tagline ||
            result.description ||
            extractedTech.length ||
            extractedCategories.length ||
            Object.keys(extractedSocials).length,
        );

        setDraft(current => {
          const mergedName = current.name.trim() ? current.name : result.title || '';
          const mergedCategories = current.categories.length > 0 ? current.categories : extractedCategories;
          const mergedSocials = { ...current.socialLinks };
          for (const cfg of SOCIAL_PLATFORM_CONFIG) {
            if (!mergedSocials[cfg.key]?.trim() && extractedSocials[cfg.key]) {
              mergedSocials[cfg.key] = extractedSocials[cfg.key];
            }
          }
          const suggestedSlug =
            typeof result.suggestedSlug === 'string' && result.suggestedSlug.trim()
              ? result.suggestedSlug.trim()
              : slugifyProductName(mergedName, resolvedFinalUrl);

          return {
            ...current,
            website: resolvedFinalUrl,
            name: mergedName,
            tagline: current.tagline.trim() ? current.tagline : result.tagline || '',
            description: current.description.trim() ? current.description : result.description || '',
            technologies: current.technologies.length > 0 ? current.technologies : extractedTech,
            socialLinks: mergedSocials,
            categories: mergedCategories,
            category: mergedCategories[0] ?? current.category,
            pricing: !inferred.pricingManual && extractedPricing ? extractedPricing : current.pricing,
            platforms: current.platforms.length > 0 ? current.platforms : extractedPlatforms,
            audience: current.audience.trim() ? current.audience : extractedAudience,
            alternatives: current.alternatives.trim() ? current.alternatives : extractedAlternatives,
            slug:
              !inferred.slugManual && mergedName.trim()
                ? suggestedSlug
                : current.slug || suggestedSlug,
          };
        });
        setInferred(nextInferred);

        const nextPreview =
          extractedLogo || extractedOgImage || extractedScreenshots.length > 0
            ? {
                favicon: extractedLogo,
                ogImage: extractedOgImage,
                ...(extractedScreenshots.length > 0 ? { screenshots: extractedScreenshots } : {}),
              }
            : null;
        setBrokenFaviconUrl(null);
        setPreview(nextPreview);
        const importedSomething = extractedAny || Boolean(nextPreview);
        setExtractionSource(importedSomething ? 'imported' : 'failed');

        const firstWarning =
          Array.isArray(result.warnings) && typeof result.warnings[0] === 'string' ? result.warnings[0] : '';

        if (autoAdvance) {
          if (!hasUsableName) {
            setScrapeError(true);
            setScrapeMessage(
              firstWarning ||
                (extractedAny
                  ? 'We imported available details, but did not find a product name. Retry or prepare manually to add one.'
                  : 'We could not find usable product details on that website. Retry or prepare manually.'),
            );
            return;
          }
          setScrapeError(false);
          setScrapeMessage('');
          if (firstWarning) {
            setStatusError(false);
            setStatusMessage(firstWarning);
          }
          setPreparing(false);
          setEntered(true);
          setStep(2);
          return;
        }

        setChangeUrlOpen(false);
        setChangeUrlError('');
        setScrapeError(!importedSomething);
        setScrapeMessage(
          firstWarning ||
            (importedSomething ? '' : 'No details were imported from that site. You can edit the details below.'),
        );
      } catch (failure) {
        if (attempt !== scrapeSeqRef.current) return;
        setScrapeError(true);
        setExtractionSource('failed');
        if (failure instanceof Error && failure.name === 'AbortError') {
          setScrapeMessage('Website preparation timed out. Retry or prepare manually.');
        } else {
          setScrapeMessage(
            failure instanceof Error
              ? failure.message
              : 'Website details could not be loaded. Retry or prepare manually.',
          );
        }
      } finally {
        clearTimeout(timeoutId);
        if (attempt === scrapeSeqRef.current) {
          inFlightUrlRef.current = null;
          setScraping(false);
        }
      }
    },
    [inferred],
  );

  // Recover browser preparation on mount/refresh (never mixes into editing an existing account draft).
  useEffect(() => {
    if (initialDraft) {
      setRecoveryReady(true);
      return;
    }
    try {
      const rawDraft = localStorage.getItem(DRAFT_KEY);
      const parsedDraft = rawDraft ? parseDraft(JSON.parse(rawDraft)) : null;
      const rawWizard = localStorage.getItem(WIZARD_STATE_KEY);
      const parsedWizard = rawWizard ? parseWizardRecoveryState(JSON.parse(rawWizard)) : null;

      if (normalizedInitial) {
        const matchesSaved =
          parsedDraft &&
          (normalizeInputUrl(parsedDraft.website) === normalizedInitial ||
            (parsedWizard && normalizeInputUrl(parsedWizard.website) === normalizedInitial));

        if (matchesSaved && parsedWizard?.entered) {
          setDraft(parsedDraft);
          setLastPickedCategory(parsedDraft.categories[0] ?? '');
          setStep(parsedWizard.step);
          setInferred(parsedWizard.inferred);
          setValidatedSteps(parsedWizard.validatedSteps ?? {});
          setExtractionSource(parsedWizard.extractionSource ?? 'manual');
          setPreview(parsedWizard.preview ?? null);
          setPreparing(false);
          setEntered(true);
          setStatusMessage('Restored your browser preparation from this device.');
          autoScrapedRef.current = true;
        } else {
          setEntered(false);
          setPreparing(true);
          setStep(1);
          setValidatedSteps({});
          setDraft({
            ...emptyDraft,
            website: normalizedInitial,
            slug: slugifyProductName('', normalizedInitial),
          });
        }
      } else if (parsedWizard?.entered && parsedDraft) {
        setDraft(parsedDraft);
        setLastPickedCategory(parsedDraft.categories[0] ?? '');
        setStep(parsedWizard.step);
        setInferred(parsedWizard.inferred);
        setValidatedSteps(parsedWizard.validatedSteps ?? {});
        setExtractionSource(parsedWizard.extractionSource ?? 'manual');
        setPreview(parsedWizard.preview ?? null);
        setPreparing(false);
        setEntered(true);
        setStatusMessage('Restored your browser preparation from this device.');
      } else if (parsedDraft) {
        setLegacyBrowserDraft(parsedDraft);
      }
    } catch {
      // Browser storage unavailable; continue cleanly.
    } finally {
      setRecoveryReady(true);
    }
  }, [initialDraft, normalizedInitial]);

  // Trigger initial metadata fetch when arriving from ?url=... for a fresh preparation.
  useEffect(() => {
    if (!recoveryReady || initialDraft || !normalizedInitial || autoScrapedRef.current) return;
    autoScrapedRef.current = true;
    void fetchMetadata(normalizedInitial, { autoAdvance: true });
  }, [recoveryReady, initialDraft, normalizedInitial, fetchMetadata]);

  // Automatically save browser preparation when inside the new-product wizard.
  useEffect(() => {
    if (!recoveryReady || initialDraft || !entered) return;
    persistBrowserPreparation(draft, step, entered, inferred, validatedSteps, extractionSource, preview);
  }, [recoveryReady, initialDraft, entered, draft, step, inferred, validatedSteps, extractionSource, preview, persistBrowserPreparation]);

  // Advisory slug availability check on Step 3
  useEffect(() => {
    if (step !== 3 || !entered) return;
    const rawSlug = draft.slug.trim();
    if (!rawSlug) {
      setSlugStatus({ state: 'idle', message: '' });
      return;
    }
    const validation = validateProductSlug(rawSlug);
    if (!validation.valid) {
      setSlugStatus({ state: 'invalid', message: validation.message ?? 'Invalid slug format.' });
      return;
    }

    const controller = new AbortController();
    setSlugStatus({ state: 'checking', message: 'Checking page address…' });
    const timer = window.setTimeout(async () => {
      try {
        const res = await fetch(`/api/products/slug-check?slug=${encodeURIComponent(validation.normalized)}`, {
          cache: 'no-store',
          signal: controller.signal,
        });
        const data = await res.json().catch(() => null);
        if (!data || controller.signal.aborted) return;
        if (!data.valid) {
          setSlugStatus({ state: 'invalid', message: data.message || 'Invalid page address.' });
        } else if (data.available === true) {
          setSlugStatus({ state: 'available', message: 'Available (advisory — finalized on submit).' });
        } else if (data.available === false) {
          setSlugStatus({ state: 'taken', message: data.message || 'Already taken.' });
        } else {
          setSlugStatus({
            state: 'unavailable',
            message: data.message || 'Advisory check unavailable; uniqueness is enforced on submit.',
          });
        }
      } catch {
        if (!controller.signal.aborted) {
          setSlugStatus({
            state: 'unavailable',
            message: 'Advisory check unavailable; uniqueness is enforced on submit.',
          });
        }
      }
    }, 300);

    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [draft.slug, step, entered]);

  // Resolve authentic brand logos for any extracted/saved technologies missing from initial map
  useEffect(() => {
    if (!entered || draft.technologies.length === 0) return;
    const missing = draft.technologies.filter(tech => !findTechIcon(tech, techIconMap));
    if (missing.length === 0) return;

    const controller = new AbortController();
    fetch(`/api/technologies?names=${encodeURIComponent(missing.join(','))}`, {
      signal: controller.signal,
    })
      .then(res => (res.ok ? res.json() : null))
      .then((data: { icons?: Record<string, TechBrandIcon> } | null) => {
        if (!data?.icons || controller.signal.aborted) return;
        const nextIcons = Object.values(data.icons);
        if (nextIcons.length === 0) return;
        setTechIconMap(current => ({
          ...current,
          ...data.icons,
          ...buildTechIconLookup(nextIcons),
        }));
      })
      .catch(() => {
        // Ignore transient icon fetch error; neutral fallback renders cleanly.
      });

    return () => controller.abort();
  }, [draft.technologies, entered, techIconMap]);

  // Live searchable technology catalog across the maintained brand-icon library
  useEffect(() => {
    if (!techPickerOpen) return;
    const trimmed = techQuery.trim();
    if (!trimmed && initialTechIcons.length > 0) {
      setTechResults(initialTechIcons);
    }

    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setTechSearching(true);
      try {
        const res = await fetch(`/api/technologies?q=${encodeURIComponent(trimmed)}`, {
          signal: controller.signal,
        });
        if (!res.ok || controller.signal.aborted) return;
        const data = (await res.json().catch(() => null)) as { items?: TechBrandIcon[] } | null;
        if (!data?.items || controller.signal.aborted) return;
        setTechResults(data.items);
        if (data.items.length > 0) {
          setTechIconMap(current => ({
            ...current,
            ...buildTechIconLookup(data.items!),
          }));
        }
      } catch {
        // Keep currently loaded options when offline or aborted.
      } finally {
        if (!controller.signal.aborted) {
          setTechSearching(false);
        }
      }
    }, trimmed ? 140 : 0);

    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [techPickerOpen, techQuery, initialTechIcons]);

  function clearFeedback(): void {
    setStepError('');
    setStatusError(false);
    if (statusMessage) setStatusMessage('');
  }

  function updateField<K extends keyof ProductDraft>(key: K, value: ProductDraft[K]): void {
    setDraft(current => {
      const next: ProductDraft = { ...current, [key]: value };
      if (key === 'name' && typeof value === 'string' && !inferred.slugManual) {
        next.slug = value.trim() ? slugifyProductName(value, current.website) : '';
      }
      return next;
    });
    if (
      key === 'name' ||
      key === 'tagline' ||
      key === 'description' ||
      key === 'technologies' ||
      key === 'platforms' ||
      key === 'audience' ||
      key === 'alternatives'
    ) {
      setInferred(current => ({ ...current, [key]: false }));
    }
    if (key === 'pricing') {
      setInferred(current => ({ ...current, pricing: false, pricingManual: true }));
    }
    clearFeedback();
  }

  function addCategory(slug: string): void {
    setCategoryError('');
    if (!slug || !categories.some(c => c.slug === slug)) return;
    setLastPickedCategory(slug);
    if (draft.categories.includes(slug)) {
      return;
    }
    if (draft.categories.length >= MAX_CATEGORIES) {
      setCategoryError(`You can choose up to ${MAX_CATEGORIES} categories.`);
      return;
    }
    const nextCategories = [...draft.categories, slug];
    setDraft(current => ({
      ...current,
      categories: nextCategories,
      category: nextCategories[0] ?? '',
    }));
    setInferred(current => ({ ...current, categories: false }));
    clearFeedback();
  }

  function removeCategory(slug: string): void {
    setCategoryError('');
    const nextCategories = draft.categories.filter(c => c !== slug);
    setDraft(current => ({
      ...current,
      categories: nextCategories,
      category: nextCategories[0] ?? '',
    }));
    setLastPickedCategory(nextCategories[nextCategories.length - 1] ?? '');
    setInferred(current => ({ ...current, categories: false }));
    clearFeedback();
  }

  function togglePlatform(platform: PlatformOption): void {
    const exists = draft.platforms.includes(platform);
    const nextPlatforms = exists
      ? draft.platforms.filter(item => item !== platform)
      : [...draft.platforms, platform];
    updateField('platforms', nextPlatforms);
  }

  function addTechnology(rawTech: string, resolvedIcon?: TechBrandIcon): void {
    setTechError('');
    const trimmed = rawTech.trim();
    if (!trimmed) return;
    if (trimmed.length > MAX_TECH_LENGTH) {
      setTechError(`Technology name must be ${MAX_TECH_LENGTH} characters or shorter.`);
      return;
    }
    if (draft.technologies.some(item => item.toLowerCase() === trimmed.toLowerCase())) {
      setTechError(`“${trimmed}” is already added.`);
      return;
    }
    if (draft.technologies.length >= MAX_TECHNOLOGIES) {
      setTechError(`You can list up to ${MAX_TECHNOLOGIES} technologies.`);
      return;
    }
    if (resolvedIcon) {
      setTechIconMap(current => ({
        ...current,
        [trimmed.toLowerCase()]: resolvedIcon,
        ...buildTechIconLookup([resolvedIcon]),
      }));
    }
    updateField('technologies', [...draft.technologies, trimmed]);
    setTechQuery('');
  }

  function removeTechnology(tech: string): void {
    setTechError('');
    updateField(
      'technologies',
      draft.technologies.filter(item => item !== tech),
    );
  }

  function updateSocialLink(key: SocialPlatformKey, value: string): void {
    setDraft(current => ({
      ...current,
      socialLinks: {
        ...current.socialLinks,
        [key]: value,
      },
    }));
    clearFeedback();
  }

  function validateStep(targetStep: WizardStep): string | null {
    if (targetStep === 1) {
      const normalized = normalizeInputUrl(draft.website);
      if (!isPublicWebUrl(normalized)) {
        return 'Enter a valid public HTTP or HTTPS website URL without embedded credentials.';
      }
      if (draft.name.trim().length < 2 || draft.name.trim().length > 60) {
        return 'Enter a product name between 2 and 60 characters.';
      }
      return null;
    }
    if (targetStep === 2) {
      if (draft.tagline.trim().length < 5 || draft.tagline.trim().length > 120) {
        return 'Enter a tagline between 5 and 120 characters.';
      }
      if (draft.description.trim().length < 20 || draft.description.trim().length > 2000) {
        return 'Enter a product description between 20 and 2000 characters.';
      }
      for (const cfg of SOCIAL_PLATFORM_CONFIG) {
        const val = draft.socialLinks[cfg.key] ?? '';
        const socialErr = validateSocialUrl(cfg.key, val);
        if (socialErr) return socialErr;
      }
      return null;
    }
    if (targetStep === 3) {
      if (
        draft.categories.length === 0 ||
        draft.categories.length > MAX_CATEGORIES ||
        !draft.categories.every(slug => categories.some(c => c.slug === slug))
      ) {
        return 'Choose between 1 and 3 product categories.';
      }
      if (!(PRICING_OPTIONS as readonly string[]).includes(draft.pricing)) {
        return 'Choose a valid pricing model.';
      }
      if (draft.audience.trim().length > MAX_AUDIENCE_LENGTH) {
        return `Target audience must be ${MAX_AUDIENCE_LENGTH} characters or shorter.`;
      }
      if (draft.alternatives.trim().length > MAX_ALTERNATIVES_LENGTH) {
        return `Alternatives must be ${MAX_ALTERNATIVES_LENGTH} characters or shorter.`;
      }
      if (draft.slug.trim()) {
        const slugCheck = validateProductSlug(draft.slug.trim());
        if (!slugCheck.valid) {
          return slugCheck.message ?? 'Choose a valid product page address slug.';
        }
        if (slugStatus.state === 'taken') {
          return 'That product page address is already taken. Choose another slug.';
        }
      }
      return null;
    }
    return null;
  }

  function handleEntrySubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    setEntryError('');
    const candidate = normalizeInputUrl(entryUrl);
    if (!isPublicWebUrl(candidate)) {
      setEntryError('Enter a valid public HTTP or HTTPS website URL (for example, https://yourproduct.com).');
      return;
    }
    setDraft({
      ...emptyDraft,
      website: candidate,
      slug: slugifyProductName('', candidate),
    });
    setLastPickedCategory('');
    setInferred({});
    setValidatedSteps({});
    setPreview(null);
    setBrokenFaviconUrl(null);
    setExtractionSource('manual');
    setChangeUrlOpen(false);
    setChangeUrlValue('');
    setChangeUrlError('');
    setAssetGuidance(null);
    setCloud(undefined);
    setSubmittedState(null);
    setDuplicateConflict(null);
    setStatusMessage('');
    setStepError('');
    setCategoryError('');
    setTechError('');
    setStep(1);
    setEntered(false);
    setPreparing(true);
    autoScrapedRef.current = true;
    void fetchMetadata(candidate, { autoAdvance: true });
  }

  function openManualPreparation(): void {
    setExtractionSource(scrapeError ? 'failed' : 'manual');
    setScrapeError(false);
    setChangeUrlOpen(false);
    setChangeUrlError('');
    setPreparing(false);
    setEntered(true);
    setStep(1);
  }

  function resumeLegacyDraft(): void {
    if (!legacyBrowserDraft) return;
    setDraft(legacyBrowserDraft);
    setLastPickedCategory(legacyBrowserDraft.categories[0] ?? '');
    setInferred({});
    setValidatedSteps({});
    setExtractionSource('manual');
    setLegacyBrowserDraft(null);
    setPreparing(false);
    setStep(1);
    setEntered(true);
    setStatusMessage('Restored your browser preparation from this device.');
  }

  function startNewProduct(): void {
    scrapeSeqRef.current += 1;
    inFlightUrlRef.current = null;
    autoScrapedRef.current = false;
    setScraping(false);
    setScrapeMessage('');
    setScrapeError(false);
    clearBrowserPreparation();
    setDraft(emptyDraft);
    setLastPickedCategory('');
    setEntryUrl('');
    setEntryError('');
    setInferred({});
    setValidatedSteps({});
    setPreview(null);
    setBrokenFaviconUrl(null);
    setExtractionSource('manual');
    setChangeUrlOpen(false);
    setChangeUrlValue('');
    setChangeUrlError('');
    setAssetGuidance(null);
    setConfirmStartOverOpen(false);
    setCloud(undefined);
    setSubmittedState(null);
    setDuplicateConflict(null);
    setStatusMessage('');
    setStatusError(false);
    setStepError('');
    setCategoryError('');
    setTechError('');
    setLegacyBrowserDraft(null);
    setPreparing(false);
    setStep(1);
    setEntered(false);
    if (typeof window !== 'undefined' && window.location.search) {
      window.history.replaceState(null, '', '/submit');
    }
  }

  function toggleChangeUrl(): void {
    if (changeUrlOpen) {
      setChangeUrlOpen(false);
      setChangeUrlError('');
      return;
    }
    setChangeUrlValue(draft.website);
    setChangeUrlError('');
    setChangeUrlOpen(true);
  }

  function applyChangedUrlOnly(): void {
    setChangeUrlError('');
    const candidate = normalizeInputUrl(changeUrlValue);
    if (!isPublicWebUrl(candidate)) {
      setChangeUrlError('Enter a valid public HTTP or HTTPS website URL without embedded credentials.');
      return;
    }
    setDraft(current => ({
      ...current,
      website: candidate,
      slug: !inferred.slugManual && !current.name.trim() ? slugifyProductName('', candidate) : current.slug,
    }));
    setChangeUrlOpen(false);
    setScrapeError(false);
    setScrapeMessage('');
    clearFeedback();
  }

  async function submitChangedUrlExtract(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setChangeUrlError('');
    const candidate = normalizeInputUrl(changeUrlValue);
    if (!isPublicWebUrl(candidate)) {
      setChangeUrlError('Enter a valid public HTTP or HTTPS website URL without embedded credentials.');
      return;
    }
    await fetchMetadata(candidate, { autoAdvance: false });
  }

  function handleLogoEditClick(): void {
    if (!account || !cloud?.id) {
      setAssetGuidance(current => (current === 'logo' ? null : 'logo'));
      return;
    }
    if (assetsUnavailable) {
      setAssetStatus('Draft image storage is not enabled on this database yet (migration 005 pending).');
      return;
    }
    setAssetGuidance(null);
    logoInputRef.current?.click();
  }

  function handleAddImagesClick(): void {
    if (!account || !cloud?.id) {
      setAssetGuidance(current => (current === 'screenshots' ? null : 'screenshots'));
      return;
    }
    if (assetsUnavailable) {
      setAssetStatus('Draft image storage is not enabled on this database yet (migration 005 pending).');
      return;
    }
    setAssetGuidance(null);
    screenshotInputRef.current?.click();
  }

  async function handleLogoFileChange(event: ChangeEvent<HTMLInputElement>): Promise<void> {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    await uploadLogo(file);
  }

  async function handleScreenshotsFileChange(event: ChangeEvent<HTMLInputElement>): Promise<void> {
    const files = event.target.files ? Array.from(event.target.files) : [];
    event.target.value = '';
    if (files.length === 0) return;
    await uploadScreenshots(files);
  }

  function goToStep(target: WizardStep): void {
    if (target <= step) {
      setStepError('');
      setStep(target);
      return;
    }
    const newlyValidated: ValidatedWizardSteps = {};
    for (let check = 1 as WizardStep; check < target; check = (check + 1) as WizardStep) {
      const err = validateStep(check);
      if (err) {
        if (newlyValidated.product || newlyValidated.details) {
          setValidatedSteps(current => ({ ...current, ...newlyValidated }));
        }
        setStep(check);
        setStepError(err);
        return;
      }
      if (check === 2) newlyValidated.product = true;
      if (check === 3) newlyValidated.details = true;
    }
    if (newlyValidated.product || newlyValidated.details) {
      setValidatedSteps(current => ({ ...current, ...newlyValidated }));
    }
    if (step === 1) {
      const normalized = normalizeInputUrl(draft.website);
      if (normalized !== draft.website) {
        setDraft(current => ({ ...current, website: normalized }));
      }
    }
    setStepError('');
    setStep(target);
  }

  async function saveAccountDraft(): Promise<AccountDraft | null> {
    if (!account || busy) return null;
    for (const s of [1, 2, 3] as const) {
      const err = validateStep(s);
      if (err) {
        setStep(s);
        setStepError(err);
        return null;
      }
    }
    setValidatedSteps({ product: true, details: true });

    setBusy(true);
    setStatusError(false);
    setStatusMessage('');
    try {
      const normalizedWebsite = normalizeInputUrl(draft.website);
      const cleanSocialLinks: Record<string, string> = {};
      for (const cfg of SOCIAL_PLATFORM_CONFIG) {
        const val = draft.socialLinks[cfg.key]?.trim();
        if (val) cleanSocialLinks[cfg.key] = normalizeInputUrl(val);
      }
      const normalizedSlug = draft.slug.trim() ? normalizeProductSlug(draft.slug.trim()) : '';

      const payloadData = {
        website: normalizedWebsite,
        name: draft.name.trim(),
        tagline: draft.tagline.trim(),
        description: draft.description.trim(),
        category: draft.categories[0],
        categories: draft.categories,
        pricing: draft.pricing as (typeof PRICING_OPTIONS)[number],
        technologies: draft.technologies,
        socialLinks: cleanSocialLinks,
        platforms: draft.platforms,
        audience: draft.audience.trim(),
        alternatives: draft.alternatives.trim(),
        slug: normalizedSlug,
        launchComment: draft.launchComment.trim(),
      };

      let body: Record<string, unknown>;
      if (cloud) {
        body = { id: cloud.id, revision: cloud.revision, data: payloadData };
      } else {
        let importKey: string | null = null;
        try {
          importKey = localStorage.getItem(WIZARD_IMPORT_KEY);
          if (!importKey || !UUID_PATTERN.test(importKey)) {
            importKey = crypto.randomUUID();
            localStorage.setItem(WIZARD_IMPORT_KEY, importKey);
          }
        } catch {
          importKey = crypto.randomUUID();
        }
        body = { data: payloadData, importKey };
      }

      const response = await fetch('/api/account/drafts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(
          response.status === 409
            ? result.error === 'IMPORT_RETRY'
              ? 'Account save hit a concurrent import conflict. Please retry.'
              : 'This draft changed in another tab. Reload before saving; copy your edits first.'
            : result.error === 'ORIGIN_REJECTED'
              ? 'The app address does not match this request. Open the configured app address and retry.'
              : result.error === 'SIGN_IN_REQUIRED'
                ? 'Your session needs refreshing. Sign in again; your browser preparation is preserved.'
                : result.error === 'INVALID_DRAFT'
                  ? 'Check all product details before saving.'
                  : 'Account draft could not be saved. Your preparation is still preserved.',
        );
      }

      const savedDraft = result.draft as AccountDraft;
      setCloud(savedDraft);
      setDraft(accountDraftToProductDraft(savedDraft));
      setStatusMessage(
        result.alreadyImported
          ? 'This preparation was already saved to your account. Changes remain private.'
          : 'Saved privately to your account. Nothing has been submitted or published.',
      );
      return savedDraft;
    } catch (failure) {
      setStatusError(true);
      setStatusMessage(
        failure instanceof Error ? failure.message : 'Account draft could not be saved. Your preparation is preserved.',
      );
      return null;
    } finally {
      setBusy(false);
    }
  }

  async function submitForReview(): Promise<void> {
    if (!account || !cloud || busy) return;
    if (!draftMatchesCloud(draft, cloud)) {
      setStatusError(true);
      setStatusMessage('Save your latest edits to your account draft before submitting for review.');
      return;
    }

    setBusy(true);
    setStatusError(false);
    setDuplicateConflict(null);
    setStatusMessage('');
    try {
      const response = await fetch('/api/account/submissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ draftId: cloud.id }),
      });
      const result = await response.json().catch(() => ({}));
      if (response.status === 503 && result.error === 'MODERATION_NOT_CONFIGURED') {
        throw new Error('Moderation database tables or columns are not enabled yet. Your account draft is safely stored.');
      }
      if (response.status === 409 && result.error === 'DUPLICATE_SLUG') {
        setStep(3);
        setSlugStatus({ state: 'taken', message: result.message || 'That page address is already taken.' });
        throw new Error(result.message || 'That product page address is already taken. Choose another slug in Details.');
      }
      if (response.status === 409 && result.error === 'DUPLICATE_URL') {
        if (result.existingProduct) {
          setDuplicateConflict(result.existingProduct);
        }
        throw new Error(
          result.message ||
            'Another active listing already uses this website URL. Open your dashboard to report a duplicate or ownership claim.',
        );
      }
      if (!response.ok) {
        throw new Error(result.message || 'Could not submit draft for moderation review.');
      }
      setSubmittedState({ status: result.product?.status ?? 'pending_review', slug: result.product?.slug ?? '' });
      setStatusMessage(
        `“${cloud.data.name}” was submitted for moderation review. Approval never automatically publishes a product.`,
      );
    } catch (failure) {
      setStatusError(true);
      setStatusMessage(failure instanceof Error ? failure.message : 'Could not submit draft for moderation review.');
    } finally {
      setBusy(false);
    }
  }

  const normalizedWebsiteForReturn = normalizeInputUrl(draft.website);
  const signInReturnUrl = isPublicWebUrl(normalizedWebsiteForReturn)
    ? `/submit?url=${encodeURIComponent(normalizedWebsiteForReturn)}`
    : '/submit';
  const isDirtyCloud = Boolean(cloud && !draftMatchesCloud(draft, cloud));
  const completenessErrors = [validateStep(1), validateStep(2), validateStep(3)];
  const allComplete = completenessErrors.every(item => item === null);
  const categoryNames =
    draft.categories.map(slug => categories.find(c => c.slug === slug)?.name ?? slug).join(', ') || 'None selected';

  // Dedicated preparation screen while extracting website details or recovering from initial failure
  if (!entered && preparing && !initialDraft) {
    return (
      <div className="wizard-entry-wrap preparation-screen">
        <header className="wizard-entry-hero">
          <h1 id="wizard-entry-heading">
            Paste your website.
            <br />
            We’ll prepare your launch.
          </h1>
          <p className="field-help">
            We’ll import your website details. You can edit everything before submitting.
          </p>
        </header>

        <section className="preparation-card" aria-live="polite" aria-labelledby="wizard-entry-heading">
          <div className="extraction-card-head">
            <span className="extraction-host">
              <Globe size={15} aria-hidden="true" />
              <span>{draft.website}</span>
            </span>
            <span className="extraction-timer">
              {scraping ? formatTimer(scrapeElapsed) : scrapeError ? 'Needs attention' : formatTimer(scrapeElapsed)}
            </span>
          </div>

          <div className={`extraction-progress-track${scrapeError ? ' is-error' : ''}`} aria-hidden="true">
            <div className={`extraction-progress-bar${scrapeError ? ' is-error' : ''}`} />
          </div>

          <ul className="extraction-status-list">
            <li className={scraping ? 'is-active' : scrapeError ? 'is-error' : 'is-done'}>
              {scraping ? (
                <LoaderCircle size={13} className="spin" aria-hidden="true" />
              ) : scrapeError ? (
                <AlertCircle size={13} aria-hidden="true" />
              ) : (
                <Check size={13} aria-hidden="true" />
              )}
              <span>Reading your website</span>
            </li>
            <li className={scraping ? '' : scrapeError ? 'is-muted' : 'is-active'}>
              <span className="status-dot" aria-hidden="true" />
              <span>Preparing your product</span>
            </li>
          </ul>

          {scraping && (
            <div className="extraction-skeleton-card" aria-hidden="true">
              <div className="skeleton-logo" />
              <div className="skeleton-lines">
                <span className="skeleton-line wide" />
                <span className="skeleton-line medium" />
                <span className="skeleton-line short" />
              </div>
            </div>
          )}

          {!scraping && scrapeError && (
            <div className="preparation-fallback">
              <p className="form-status error" role="alert">
                {scrapeMessage}
              </p>
              <div className="preparation-fallback-actions">
                <button
                  type="button"
                  className="button button-small"
                  onClick={() => void fetchMetadata(draft.website, { autoAdvance: true })}
                >
                  Retry
                </button>
                <button
                  type="button"
                  className="button button-small button-secondary"
                  onClick={openManualPreparation}
                >
                  Prepare manually
                </button>
                <button type="button" className="quiet-link" onClick={startNewProduct}>
                  Change URL
                </button>
              </div>
            </div>
          )}
        </section>
      </div>
    );
  }

  // Initial URL-only entry screen
  if (!entered && !initialDraft) {
    return (
      <div className="wizard-entry-wrap">
        <header className="wizard-entry-hero">
          <h1 id="wizard-entry-heading">
            Paste your website.
            <br />
            We’ll prepare your launch.
          </h1>
          <p className="field-help">
            We’ll import your website details. You can edit everything before submitting.
          </p>
        </header>

        <section className="wizard-entry-card" aria-labelledby="wizard-entry-heading">
          <form onSubmit={handleEntrySubmit} className="wizard-entry-form" noValidate>
            <label className="form-field">
              <span className="sr-only">Product website URL</span>
              <div className="scrape-input-row">
                <Globe size={16} aria-hidden="true" />
                <input
                  type="text"
                  inputMode="url"
                  name="entryUrl"
                  aria-label="Product website URL"
                  placeholder="yourproduct.com"
                  maxLength={2048}
                  value={entryUrl}
                  onChange={e => {
                    setEntryUrl(e.target.value);
                    if (entryError) setEntryError('');
                  }}
                />
                <button type="submit" className="button button-small">
                  Prepare product
                </button>
              </div>
            </label>
            {entryError && (
              <p className="form-status error" role="alert">
                {entryError}
              </p>
            )}
          </form>
          {legacyBrowserDraft && (
            <div className="wizard-resume-bar">
              <span>
                Unsaved browser preparation found:{' '}
                <strong>{legacyBrowserDraft.name || legacyBrowserDraft.website}</strong>
              </span>
              <button type="button" className="button button-small button-secondary" onClick={resumeLegacyDraft}>
                Resume browser preparation
              </button>
            </div>
          )}
        </section>

        {account && draftsLoadError && (
          <div className="notice-box">
            <p>
              Could not load your saved account drafts right now. You can still start a new product above or open your{' '}
              <Link href="/dashboard" className="quiet-link">
                dashboard
              </Link>
              .
            </p>
          </div>
        )}

        {account && !draftsLoadError && existingDrafts.length > 0 && (
          <section className="wizard-existing-drafts" aria-labelledby="existing-drafts-heading">
            <div className="moderation-card-head">
              <div>
                <h2 id="existing-drafts-heading">Continue an existing account draft</h2>
                <p className="field-help">
                  Choose a saved draft from your account, or start a new product above. Nothing is opened automatically.
                </p>
              </div>
              <Link href="/dashboard" className="quiet-link">
                Manage all drafts in dashboard <ArrowUpRight size={14} />
              </Link>
            </div>
            <div className="account-drafts-list">
              {existingDrafts.slice(0, 4).map(item => (
                <article className="reference-card moderation-card" key={item.id}>
                  <div className="moderation-card-head">
                    <div>
                      <h3>{item.data.name}</h3>
                      <p className="field-help">
                        {item.data.website} · Updated {new Date(item.updated_at).toLocaleDateString()}
                      </p>
                    </div>
                    <Link href={`/submit?draft=${item.id}`} className="button button-small button-secondary">
                      Continue draft
                    </Link>
                  </div>
                  <p>{item.data.tagline}</p>
                </article>
              ))}
            </div>
          </section>
        )}
      </div>
    );
  }

  const step1Complete = validateStep(1) === null;
  const step2Complete = Boolean(validatedSteps.product) && validateStep(2) === null;
  const step3Complete = Boolean(validatedSteps.details) && validateStep(3) === null;
  const step4Complete = Boolean(submittedState);

  return (
    <div className="wizard-shell">
      <div className="wizard-workspace-grid">
        <div className="wizard-form-column">
          <nav className="wizard-steps" aria-label="Launch preparation steps">
            {STEPS.map((item, idx) => {
              const active = step === item.num;
              const complete =
                item.num === 1
                  ? step1Complete
                  : item.num === 2
                    ? step2Complete
                    : item.num === 3
                      ? step3Complete
                      : step4Complete;
              return (
                <div className="wizard-step-item" key={item.num}>
                  <button
                    type="button"
                    className={`wizard-step-tab ${active ? 'is-active' : ''} ${complete ? 'is-complete' : ''}`}
                    aria-current={active ? 'step' : undefined}
                    aria-label={`Step ${item.num}: ${item.label}`}
                    onClick={() => goToStep(item.num)}
                  >
                    <span className="wizard-step-num" aria-hidden="true">
                      {complete && !active ? <Check size={12} strokeWidth={2.5} /> : item.num}
                    </span>
                    <span className="wizard-step-label">{item.label}</span>
                  </button>
                  {idx < STEPS.length - 1 && <span className="wizard-step-connector" aria-hidden="true" />}
                </div>
              );
            })}
          </nav>

          {step === 1 && (() => {
            const normalizedSiteUrl = normalizeInputUrl(draft.website);
            const hasValidSiteUrl = isPublicWebUrl(normalizedSiteUrl);
            const displayDomain = formatDisplayDomain(draft.website) || 'your website';
            const uploadedLogoUrl = logoAssets[0]?.signedUrl ?? null;
            const activeFaviconUrl =
              preview?.favicon && preview.favicon !== brokenFaviconUrl ? preview.favicon : null;
            const activeLogoUrl = uploadedLogoUrl || activeFaviconUrl;
            const importedSiteImages =
              screenshotAssets.length === 0
                ? Array.from(
                    new Set([
                      ...(preview?.ogImage ? [preview.ogImage] : []),
                      ...(preview?.screenshots ?? []),
                    ]),
                  ).slice(0, MAX_DRAFT_SCREENSHOTS)
                : [];
            const removeImportedSiteImage = (targetUrl: string): void => {
              setPreview(current => {
                if (!current) return null;
                const nextOg = current.ogImage === targetUrl ? null : current.ogImage;
                const nextShots = (current.screenshots ?? []).filter(item => item !== targetUrl);
                if (!current.favicon && !nextOg && nextShots.length === 0) return null;
                return {
                  favicon: current.favicon,
                  ogImage: nextOg,
                  ...(nextShots.length > 0 ? { screenshots: nextShots } : {}),
                };
              });
            };

            const step1Heading =
              extractionSource === 'imported'
                ? `What we found on ${displayDomain}`
                : extractionSource === 'failed'
                  ? `Prepare ${displayDomain} manually`
                  : `Website details for ${displayDomain}`;
            const step1Subtext =
              extractionSource === 'imported'
                ? 'Check the name, logo and images imported from your site.'
                : extractionSource === 'failed'
                  ? 'Automatic import did not finish cleanly. Add or review your name, logo and images below.'
                  : 'Check your website, product name, logo and images.';
            const siteStatusCopy =
              extractionSource === 'imported'
                ? 'We read this site and imported available details.'
                : extractionSource === 'failed'
                  ? 'Could not import automatically. Use Change to retry or edit.'
                  : cloud
                    ? 'Saved website URL for this draft.'
                    : 'Prepared manually without automatic import.';

            return (
              <section className="wizard-panel wizard-step1-panel" aria-labelledby="wizard-step-1-heading">
                <div className="wizard-panel-head">
                  <h1 id="wizard-step-1-heading">{step1Heading}</h1>
                  <p className="field-help">{step1Subtext}</p>
                </div>

                <div className="site-info-card">
                  <div className="site-info-row">
                    <div className="site-info-main">
                      <div className="site-info-icon" aria-hidden="true">
                        {activeLogoUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={activeLogoUrl}
                            alt=""
                            referrerPolicy="no-referrer"
                            onError={() => {
                              if (activeFaviconUrl && activeLogoUrl === activeFaviconUrl) {
                                setBrokenFaviconUrl(activeFaviconUrl);
                              }
                            }}
                          />
                        ) : (
                          <Globe size={17} />
                        )}
                      </div>
                      <div className="site-info-copy">
                        <strong>{displayDomain}</strong>
                        <span>{siteStatusCopy}</span>
                      </div>
                    </div>

                    <div className="site-info-actions">
                      {hasValidSiteUrl && (
                        <a
                          href={normalizedSiteUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="site-visit-link"
                        >
                          <span>Visit</span>
                          <ExternalLink size={14} aria-hidden="true" />
                        </a>
                      )}
                      <button
                        type="button"
                        className="button button-small button-secondary"
                        aria-expanded={changeUrlOpen}
                        onClick={toggleChangeUrl}
                      >
                        {changeUrlOpen ? 'Cancel' : 'Change'}
                      </button>
                    </div>
                  </div>

                  {changeUrlOpen && (
                    <form className="site-change-panel" onSubmit={e => void submitChangedUrlExtract(e)} noValidate>
                      <label className="form-field">
                        Product website
                        <div className="scrape-input-row">
                          <Globe size={16} aria-hidden="true" />
                          <input
                            aria-label="Product website"
                            name="website"
                            type="url"
                            required
                            maxLength={2048}
                            autoComplete="url"
                            placeholder="https://yourproduct.com"
                            value={changeUrlValue}
                            onChange={e => {
                              setChangeUrlValue(e.target.value);
                              if (changeUrlError) setChangeUrlError('');
                            }}
                          />
                        </div>
                      </label>
                      {changeUrlError && (
                        <p className="form-status error" role="alert">
                          {changeUrlError}
                        </p>
                      )}
                      <div className="site-change-actions">
                        <button type="submit" className="button button-small" disabled={scraping}>
                          {scraping ? <LoaderCircle size={14} className="spin" aria-hidden="true" /> : null}
                          {scraping ? 'Importing…' : 'Fetch details'}
                        </button>
                        <button
                          type="button"
                          className="button button-small button-secondary"
                          disabled={scraping}
                          onClick={applyChangedUrlOnly}
                        >
                          Use URL without fetch
                        </button>
                      </div>
                    </form>
                  )}

                  {scrapeMessage && (
                    <p className={`form-status ${scrapeError ? 'error' : ''}`} role="status" aria-live="polite">
                      {scrapeMessage}
                    </p>
                  )}
                </div>

                <div className="logo-name-row">
                  <div className="logo-field">
                    <span className="field-label-text">Logo</span>
                    <div className="logo-picker-box">
                      <div className="logo-thumb">
                        {activeLogoUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={activeLogoUrl}
                            alt={draft.name.trim() ? `${draft.name} logo` : 'Product logo'}
                            referrerPolicy="no-referrer"
                            onError={() => {
                              if (activeFaviconUrl && activeLogoUrl === activeFaviconUrl) {
                                setBrokenFaviconUrl(activeFaviconUrl);
                              }
                            }}
                          />
                        ) : (
                          <ImageIcon size={22} aria-hidden="true" />
                        )}
                      </div>
                      <button
                        type="button"
                        className="logo-edit-badge"
                        aria-label={logoAssets.length > 0 ? 'Replace logo' : 'Edit logo'}
                        disabled={assetBusy}
                        onClick={handleLogoEditClick}
                      >
                        <Pencil size={12} aria-hidden="true" />
                      </button>
                    </div>
                    {logoAssets.length > 0 && (
                      <button
                        type="button"
                        className="quiet-link logo-remove-link"
                        disabled={assetBusy}
                        onClick={() => void removeAsset(logoAssets[0].id)}
                      >
                        Remove
                      </button>
                    )}
                  </div>

                  <div className="name-field">
                    <label className="form-field" htmlFor="wizard-product-name">
                      Name
                      <input
                        id="wizard-product-name"
                        aria-label="Product name"
                        name="name"
                        required
                        minLength={2}
                        maxLength={60}
                        placeholder="What are you building?"
                        value={draft.name}
                        onChange={e => updateField('name', e.target.value)}
                      />
                    </label>
                  </div>
                </div>

                {account && cloud?.id && (
                  <>
                    <input
                      ref={logoInputRef}
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/avif"
                      className="sr-only"
                      aria-label="Upload logo file"
                      onChange={e => void handleLogoFileChange(e)}
                    />
                    <input
                      ref={screenshotInputRef}
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/avif"
                      multiple
                      className="sr-only"
                      aria-label="Upload screenshot files"
                      onChange={e => void handleScreenshotsFileChange(e)}
                    />
                  </>
                )}

                <section className="screenshots-section" aria-labelledby="wizard-screenshots-heading">
                  <div className="screenshots-head">
                    <div className="screenshots-title-group">
                      <h2 id="wizard-screenshots-heading">Screenshots</h2>
                      <span className="screenshots-recommended">Recommended</span>
                    </div>
                    <span className="screenshots-count">
                      {screenshotAssets.length} of {MAX_DRAFT_SCREENSHOTS}
                    </span>
                  </div>

                  <div className="screenshots-grid">
                    {screenshotAssets.map((shot, idx) => (
                      <div className="screenshot-tile" key={shot.id}>
                        {shot.signedUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={shot.signedUrl} alt={shot.altText || `Product screenshot ${idx + 1}`} />
                        ) : (
                          <div className="screenshot-tile-placeholder">Screenshot</div>
                        )}
                        <button
                          type="button"
                          className="screenshot-remove-btn"
                          aria-label={`Remove screenshot ${idx + 1}`}
                          disabled={assetBusy}
                          onClick={() => void removeAsset(shot.id)}
                        >
                          <X size={13} aria-hidden="true" />
                        </button>
                        {idx === 0 && <span className="screenshot-cover-pill">Cover</span>}
                      </div>
                    ))}

                    {importedSiteImages.map((imgUrl, idx) => (
                      <div className="screenshot-tile" key={imgUrl}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={imgUrl}
                          alt={`Imported website image ${idx + 1}`}
                          referrerPolicy="no-referrer"
                          onError={() => removeImportedSiteImage(imgUrl)}
                        />
                        <button
                          type="button"
                          className="screenshot-remove-btn"
                          aria-label={`Remove imported site image ${idx + 1}`}
                          onClick={() => removeImportedSiteImage(imgUrl)}
                        >
                          <X size={13} aria-hidden="true" />
                        </button>
                        {idx === 0 && <span className="screenshot-cover-pill">Cover</span>}
                      </div>
                    ))}

                    {screenshotAssets.length < MAX_DRAFT_SCREENSHOTS && (
                      <button
                        type="button"
                        className="screenshot-add-tile"
                        disabled={assetBusy}
                        onClick={handleAddImagesClick}
                      >
                        <ImagePlus size={20} aria-hidden="true" />
                        <span>Add images</span>
                      </button>
                    )}
                  </div>

                  {assetStatus && (
                    <p className="field-help" role="status" aria-live="polite">
                      {assetStatus}
                    </p>
                  )}
                </section>

                {assetGuidance && (!account || !cloud?.id) && (
                  <div className="asset-guidance-card" role="status" aria-live="polite">
                    {!account ? (
                      <>
                        <p>
                          Sign in and save your draft before uploading{' '}
                          {assetGuidance === 'logo' ? 'a private logo' : 'up to 4 private screenshots'}. Your prepared
                          details stay saved in this browser.
                        </p>
                        <div className="asset-guidance-actions">
                          <Link
                            href={`/signin?returnTo=${encodeURIComponent(signInReturnUrl)}`}
                            className="button button-small"
                          >
                            Sign in to upload <ArrowUpRight size={14} aria-hidden="true" />
                          </Link>
                          <button
                            type="button"
                            className="button button-small button-secondary"
                            onClick={() => setAssetGuidance(null)}
                          >
                            Dismiss
                          </button>
                        </div>
                      </>
                    ) : (
                      <>
                        <p>
                          {allComplete
                            ? `Save this preparation as a private account draft before uploading ${assetGuidance === 'logo' ? 'a logo' : 'screenshots'}.`
                            : `Complete your product and details in Steps 2–3, then save an account draft before uploading ${assetGuidance === 'logo' ? 'a logo' : 'screenshots'}.`}
                        </p>
                        <div className="asset-guidance-actions">
                          {allComplete ? (
                            <button
                              type="button"
                              className="button button-small"
                              disabled={busy}
                              onClick={() => {
                                setAssetGuidance(null);
                                void saveAccountDraft();
                              }}
                            >
                              <Save size={14} aria-hidden="true" /> Save account draft
                            </button>
                          ) : (
                            <button
                              type="button"
                              className="button button-small"
                              onClick={() => {
                                setAssetGuidance(null);
                                goToStep(2);
                              }}
                            >
                              Continue to Product <ArrowRight size={14} aria-hidden="true" />
                            </button>
                          )}
                          <button
                            type="button"
                            className="button button-small button-secondary"
                            onClick={() => setAssetGuidance(null)}
                          >
                            Dismiss
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                )}
              </section>
            );
          })()}

          {step === 2 && (
            <section className="wizard-panel wizard-step2-panel" aria-labelledby="wizard-step-2-heading">
              <div className="wizard-panel-head">
                <h1 id="wizard-step-2-heading">
                  {draft.name.trim() ? `Introduce ${draft.name.trim()}` : 'Introduce your product'}
                </h1>
                <p className="field-help">
                  What it does, what it’s built with and where else to find it.
                </p>
              </div>

              <label className="form-field wizard-clean-field">
                <span className="field-label-row">
                  <span>
                    Tagline <span className="req-badge">Required</span>
                  </span>
                  <span className="char-counter">{draft.tagline.length}/120</span>
                </span>
                <input
                  aria-label="Tagline"
                  name="tagline"
                  required
                  minLength={5}
                  maxLength={120}
                  placeholder="What it does, in one line"
                  value={draft.tagline}
                  onChange={e => updateField('tagline', e.target.value)}
                />
              </label>

              <label className="form-field wizard-clean-field">
                <span className="field-label-row">
                  <span>
                    Description <span className="req-badge">Required</span>
                  </span>
                  <span className="char-counter">{draft.description.length}/2000</span>
                </span>
                <textarea
                  aria-label="Description"
                  name="description"
                  required
                  minLength={20}
                  maxLength={2000}
                  rows={4}
                  placeholder="What it does, its main features and who it’s for."
                  value={draft.description}
                  onChange={e => updateField('description', e.target.value)}
                />
              </label>

              <div className="wizard-subfield-block">
                <div className="field-label-row">
                  <span>Built with</span>
                  <span className="field-help-inline">
                    {inferred.technologies ? 'Detected from your site' : 'Optional'}
                  </span>
                </div>

                {draft.technologies.length > 0 && (
                  <div className="tech-chip-list" aria-label="Selected technologies">
                    {draft.technologies.map(tech => (
                      <span className="tech-chip" key={tech}>
                        <TechnologyBrandIcon icon={findTechIcon(tech, techIconMap)} size={14} />
                        <span>{tech}</span>
                        <button
                          type="button"
                          className="chip-remove"
                          onClick={() => removeTechnology(tech)}
                          aria-label={`Remove ${tech}`}
                        >
                          <X size={12} aria-hidden="true" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}

                <div>
                  <button
                    type="button"
                    className={`tech-add-trigger ${techPickerOpen ? 'is-open' : ''}`}
                    aria-expanded={techPickerOpen}
                    onClick={() => setTechPickerOpen(current => !current)}
                  >
                    <Plus size={13} aria-hidden="true" />
                    <span>Add a technology</span>
                  </button>
                </div>

                {techPickerOpen && (
                  <div className="tech-picker-panel" role="region" aria-label="Technology selector">
                    <div className="tech-search-bar">
                      <Search size={14} aria-hidden="true" />
                      <input
                        type="search"
                        aria-label="Search technologies"
                        maxLength={MAX_TECH_LENGTH}
                        placeholder="Search frameworks, languages, databases, hosting…"
                        value={techQuery}
                        onChange={e => {
                          setTechQuery(e.target.value);
                          if (techError) setTechError('');
                        }}
                        onKeyDown={e => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            const trimmed = techQuery.trim();
                            if (!trimmed) return;
                            const exactMatch = techResults.find(
                              item => item.title.toLowerCase() === trimmed.toLowerCase(),
                            );
                            if (exactMatch) {
                              addTechnology(exactMatch.title, exactMatch);
                            } else {
                              addTechnology(trimmed);
                            }
                          }
                        }}
                      />
                      <button
                        type="button"
                        className="tech-search-close"
                        onClick={() => setTechPickerOpen(false)}
                      >
                        Done
                      </button>
                    </div>

                    <div className="tech-suggestions-grid">
                      {techResults.map(item => {
                        const already = draft.technologies.some(
                          existing => existing.toLowerCase() === item.title.toLowerCase(),
                        );
                        return (
                          <button
                            key={item.slug}
                            type="button"
                            className={`pill-toggle tech-option ${already ? 'is-selected' : ''}`}
                            disabled={already || draft.technologies.length >= MAX_TECHNOLOGIES}
                            onClick={() => addTechnology(item.title, item)}
                          >
                            <TechnologyBrandIcon icon={item} size={14} />
                            <span>{item.title}</span>
                            {already && <Check size={12} aria-hidden="true" />}
                          </button>
                        );
                      })}

                      {techQuery.trim().length > 0 &&
                        techQuery.trim().length <= MAX_TECH_LENGTH &&
                        !techResults.some(
                          item => item.title.toLowerCase() === techQuery.trim().toLowerCase(),
                        ) && (
                          <button
                            type="button"
                            className="pill-toggle tech-custom-option"
                            disabled={draft.technologies.length >= MAX_TECHNOLOGIES}
                            onClick={() => addTechnology(techQuery)}
                          >
                            <Plus size={13} aria-hidden="true" />
                            <span>Add “{techQuery.trim()}”</span>
                          </button>
                        )}
                    </div>

                    {techSearching && techResults.length === 0 && (
                      <p className="field-help">Searching technologies…</p>
                    )}
                  </div>
                )}
                {techError && (
                  <p className="form-status error" role="alert">
                    {techError}
                  </p>
                )}
              </div>

              <div className="wizard-subfield-block">
                <div className="field-label-row">
                  <span>Where else to find it</span>
                  <span className="field-help-inline">Optional</span>
                </div>
                <div className="social-links-grid">
                  {SOCIAL_PLATFORM_CONFIG.map(cfg => {
                    const value = draft.socialLinks[cfg.key] ?? '';
                    const invalidMsg = value.trim() ? validateSocialUrl(cfg.key, value) : null;
                    return (
                      <div className="social-input-wrap" key={cfg.key}>
                        <label className={`social-input-box ${invalidMsg ? 'has-error' : ''}`}>
                          <span className="social-input-icon">
                            <SocialPlatformIcon platform={cfg.key} />
                          </span>
                          <span className="sr-only">{cfg.label} URL</span>
                          <input
                            type="url"
                            aria-label={`${cfg.label} URL`}
                            placeholder={cfg.placeholder}
                            maxLength={300}
                            value={value}
                            onChange={e => updateSocialLink(cfg.key, e.target.value)}
                          />
                        </label>
                        {invalidMsg && <span className="social-field-error">{invalidMsg}</span>}
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>
          )}

          {step === 3 && (
            <section className="wizard-panel" aria-labelledby="wizard-step-3-heading">
              <div className="wizard-panel-head">
                <span className="page-context">Step 3 of 4</span>
                <h1 id="wizard-step-3-heading">Help the right people find it.</h1>
                <p className="field-help">
                  Choose categories, pricing model, supported platforms, audience, alternatives, and your product’s page
                  address.
                </p>
              </div>

              <div className="wizard-subfield-block">
                <div className="field-label-row">
                  <label htmlFor="wizard-category-select">
                    Categories <span className="req-badge">Required</span>
                  </label>
                  <span className="field-help-inline">
                    {inferred.categories && <span className="inferred-badge">Suggested from site</span>}
                    <span>Up to 3 ({draft.categories.length}/3)</span>
                  </span>
                </div>
                <select
                  id="wizard-category-select"
                  aria-label="Category"
                  name="category"
                  value={lastPickedCategory}
                  onChange={e => addCategory(e.target.value)}
                >
                  <option value="" disabled>
                    Pick a category
                  </option>
                  {categories.map(c => (
                    <option key={c.slug} value={c.slug}>
                      {c.name}
                      {draft.categories.includes(c.slug) ? ' (selected)' : ''}
                    </option>
                  ))}
                </select>
                {draft.categories.length > 0 && (
                  <div className="chip-list" aria-label="Selected categories">
                    {draft.categories.map(slug => {
                      const label = categories.find(c => c.slug === slug)?.name ?? slug;
                      return (
                        <span className="selection-chip is-primary" key={slug}>
                          <span>{label}</span>
                          <button
                            type="button"
                            className="chip-remove"
                            onClick={() => removeCategory(slug)}
                            aria-label={`Remove category ${label}`}
                          >
                            <X size={12} aria-hidden="true" />
                          </button>
                        </span>
                      );
                    })}
                  </div>
                )}
                {categoryError && (
                  <p className="form-status error" role="alert">
                    {categoryError}
                  </p>
                )}
              </div>

              <div className="wizard-subfield-block">
                <div className="field-label-row">
                  <span id="pricing-model-label">
                    Pricing model <span className="opt-badge">Product pricing</span>
                  </span>
                  <span className="field-help-inline">Separate from Free/Premium launch tier</span>
                </div>
                <div className="pricing-segmented" role="radiogroup" aria-labelledby="pricing-model-label">
                  {PRICING_OPTIONS.map(option => {
                    const checked = draft.pricing === option;
                    return (
                      <button
                        key={option}
                        type="button"
                        role="radio"
                        aria-checked={checked}
                        className={`segmented-option ${checked ? 'is-selected' : ''}`}
                        onClick={() => updateField('pricing', option)}
                      >
                        {option}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="wizard-subfield-block">
                <div className="field-label-row">
                  <span>
                    Platforms <span className="opt-badge">Optional</span>
                  </span>
                  <span className="field-help-inline">Select all that apply</span>
                </div>
                <div className="platform-pills-grid">
                  {PLATFORM_OPTIONS.map(platform => {
                    const selected = draft.platforms.includes(platform);
                    return (
                      <button
                        key={platform}
                        type="button"
                        aria-pressed={selected}
                        className={`pill-toggle ${selected ? 'is-selected' : ''}`}
                        onClick={() => togglePlatform(platform)}
                      >
                        {platformIcon(platform)}
                        <span>{platform}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <label className="form-field">
                <span className="field-label-row">
                  <span>
                    Who is this product for? <span className="opt-badge">Optional</span>
                  </span>
                  <span className="field-help-inline">
                    {draft.audience.length}/{MAX_AUDIENCE_LENGTH}
                  </span>
                </span>
                <input
                  aria-label="Who is this product for?"
                  name="audience"
                  maxLength={MAX_AUDIENCE_LENGTH}
                  placeholder="Indie makers, developers, small businesses"
                  value={draft.audience}
                  onChange={e => updateField('audience', e.target.value)}
                />
              </label>

              <label className="form-field">
                <span className="field-label-row">
                  <span>
                    What products do people compare it with? <span className="opt-badge">Optional</span>
                  </span>
                  <span className="field-help-inline">
                    {draft.alternatives.length}/{MAX_ALTERNATIVES_LENGTH}
                  </span>
                </span>
                <input
                  aria-label="What products do people compare it with?"
                  name="alternatives"
                  maxLength={MAX_ALTERNATIVES_LENGTH}
                  placeholder="Notion, Linear"
                  value={draft.alternatives}
                  onChange={e => updateField('alternatives', e.target.value)}
                />
                <span className="field-help">
                  Optional reference names only. SubmitFarm does not automatically create competitor pages.
                </span>
              </label>

              <div className="wizard-subfield-block">
                <div className="field-label-row">
                  <label htmlFor="wizard-slug-input">
                    Page address <span className="opt-badge">Permanent once published</span>
                  </label>
                  <button
                    type="button"
                    className="quiet-link"
                    onClick={() => {
                      setInferred(curr => ({ ...curr, slugManual: false }));
                      setDraft(curr => ({
                        ...curr,
                        slug: slugifyProductName(curr.name, curr.website),
                      }));
                    }}
                  >
                    Use name
                  </button>
                </div>
                <div className="slug-input-row">
                  <span className="slug-prefix" aria-hidden="true">
                    /products/
                  </span>
                  <input
                    id="wizard-slug-input"
                    aria-label="Page address slug"
                    name="slug"
                    maxLength={100}
                    placeholder="your-product"
                    value={draft.slug}
                    onChange={e => {
                      const raw = e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-');
                      setInferred(curr => ({ ...curr, slugManual: true }));
                      setDraft(curr => ({ ...curr, slug: raw }));
                      clearFeedback();
                    }}
                    onBlur={() => {
                      if (!draft.slug.trim()) return;
                      const normalized = normalizeProductSlug(draft.slug);
                      if (normalized !== draft.slug) {
                        setDraft(curr => ({ ...curr, slug: normalized }));
                      }
                    }}
                  />
                </div>
                {slugStatus.message && (
                  <p
                    className={`field-help ${slugStatus.state === 'taken' || slugStatus.state === 'invalid' ? 'slug-error-text' : slugStatus.state === 'available' ? 'slug-ok-text' : ''}`}
                    role="status"
                    aria-live="polite"
                  >
                    {slugStatus.message}
                  </p>
                )}
              </div>
            </section>
          )}

          {step === 4 && (
            <section className="wizard-panel" aria-labelledby="wizard-step-4-heading">
              <div className="wizard-panel-head">
                <span className="page-context">Step 4 of 4</span>
                <h1 id="wizard-step-4-heading">Get ready to launch.</h1>
                <p className="field-help">
                  Confirm your preparation details, save privately to your account, or submit for moderation review.
                </p>
              </div>

              <article className="reference-card wizard-summary-card">
                <div className="moderation-card-head">
                  <div>
                    <h3>{draft.name.trim() || 'Untitled product'}</h3>
                    <p className="field-help">
                      {draft.website || 'No URL entered'} · {categoryNames} · {draft.pricing}
                    </p>
                  </div>
                  <span className="status-pill">
                    {submittedState
                      ? `Submitted (${submittedState.status.replace('_', ' ')})`
                      : cloud
                        ? `Account draft (rev ${cloud.revision})`
                        : 'Browser preparation'}
                  </span>
                </div>
                <p>{draft.tagline.trim() || 'No tagline added yet.'}</p>
                <p className="field-help">
                  Preparation summary — not published. Saving or approval never publishes automatically.
                </p>
              </article>

              <div className="launch-comment-card">
                <div className="launch-comment-card-copy">
                  <div className="field-label-row">
                    <strong>Launch comment</strong>
                    <span className="opt-badge">Optional</span>
                  </div>
                  <p className="field-help">
                    {draft.launchComment.trim()
                      ? draft.launchComment.trim()
                      : 'Draft an optional first comment for your product page. Saved with your draft and review submission; public posting is not available yet.'}
                  </p>
                </div>
                <div className="launch-comment-card-actions">
                  <button
                    ref={commentBtnRef}
                    type="button"
                    className="button button-small button-secondary"
                    onClick={() => setCommentModalOpen(true)}
                  >
                    <MessageSquare size={14} aria-hidden="true" />{' '}
                    {draft.launchComment.trim() ? 'Edit comment' : 'Write it'}
                  </button>
                  {draft.launchComment.trim() && (
                    <button
                      type="button"
                      className="quiet-link"
                      onClick={() => updateField('launchComment', '')}
                    >
                      Remove
                    </button>
                  )}
                </div>
              </div>

              <div className="wizard-checklist">
                <h3>Readiness checklist</h3>
                <ul>
                  <li>
                    {completenessErrors[0] === null ? <Check size={14} /> : <AlertCircle size={14} />}
                    <span>
                      <strong>Website &amp; name:</strong>{' '}
                      {completenessErrors[0] === null ? 'Ready' : completenessErrors[0]}
                    </span>
                    <button type="button" className="quiet-link" onClick={() => setStep(1)}>
                      Edit
                    </button>
                  </li>
                  <li>
                    {completenessErrors[1] === null ? <Check size={14} /> : <AlertCircle size={14} />}
                    <span>
                      <strong>Tagline &amp; description:</strong>{' '}
                      {completenessErrors[1] === null ? 'Ready' : completenessErrors[1]}
                    </span>
                    <button type="button" className="quiet-link" onClick={() => setStep(2)}>
                      Edit
                    </button>
                  </li>
                  <li>
                    {completenessErrors[2] === null ? <Check size={14} /> : <AlertCircle size={14} />}
                    <span>
                      <strong>Categories &amp; pricing:</strong>{' '}
                      {completenessErrors[2] === null ? `${categoryNames} · ${draft.pricing}` : completenessErrors[2]}
                    </span>
                    <button type="button" className="quiet-link" onClick={() => setStep(3)}>
                      Edit
                    </button>
                  </li>
                </ul>
                <p className="field-help">
                  Optional details prepared: {draft.platforms.length} platform(s), {draft.technologies.length}{' '}
                  technology item(s), {Object.values(draft.socialLinks).filter(Boolean).length} social link(s), page
                  address <code>/products/{draft.slug.trim() || 'auto'}</code>.
                </p>
                <p className="field-help">
                  During the founding launch phase, mandatory feedback credits are disabled. Moderation approval is
                  required before weekly launch scheduling (weekly booking, scheduling, and publication are upcoming
                  phases).
                </p>
              </div>

              {!account ? (
                <div className="notice-box">
                  <h3>Sign in required to save to your account</h3>
                  <p>
                    Your preparation is currently saved in this browser only. Sign in to save privately to your account,
                    upload a logo or screenshots, and submit for moderation review.
                  </p>
                  <div className="form-actions">
                    <Link href={`/signin?returnTo=${encodeURIComponent(signInReturnUrl)}`} className="button">
                      Sign in to save &amp; submit <ArrowUpRight size={15} />
                    </Link>
                    <button
                      type="button"
                      className="button button-secondary"
                      onClick={() => {
                        startNewProduct();
                        setStatusMessage('Browser preparation cleared.');
                      }}
                    >
                      <Trash2 size={14} /> Clear browser preparation
                    </button>
                  </div>
                </div>
              ) : (
                <div className="wizard-account-actions">
                  {!cloud ? (
                    <p className="field-help">
                      This preparation is only on this device. Click below to explicitly save it as a new private draft
                      in your account without overwriting existing drafts.
                    </p>
                  ) : isDirtyCloud ? (
                    <p className="field-help">
                      You have unsaved edits compared to revision {cloud.revision} in your account. Save changes before
                      submitting.
                    </p>
                  ) : (
                    <p className="field-help">
                      Saved privately in your account (revision {cloud.revision}).
                      {!submittedState ? ' Submit for moderation review when ready.' : ''}
                    </p>
                  )}

                  <div className="form-actions">
                    {(!cloud || isDirtyCloud) && (
                      <button
                        type="button"
                        className="button"
                        disabled={busy || !allComplete}
                        onClick={() => void saveAccountDraft()}
                      >
                        <Save size={15} />{' '}
                        {busy ? 'Saving…' : cloud ? 'Save changes to account draft' : 'Save as account draft'}
                      </button>
                    )}

                    {cloud && !submittedState && (
                      <button
                        type="button"
                        className="button"
                        disabled={busy || isDirtyCloud || !allComplete}
                        onClick={() => void submitForReview()}
                      >
                        <Send size={15} /> Submit for moderation review
                      </button>
                    )}

                    {!cloud && (
                      <button
                        type="button"
                        className="button button-secondary"
                        disabled={busy}
                        onClick={startNewProduct}
                      >
                        <Trash2 size={14} /> Clear browser preparation
                      </button>
                    )}

                    <Link href="/dashboard" className="button button-secondary">
                      <FileText size={14} /> Open dashboard
                    </Link>
                  </div>
                </div>
              )}

              {duplicateConflict && (
                <div className="notice-box">
                  <p>
                    Existing active listing: <strong>{duplicateConflict.name}</strong> ({duplicateConflict.canonicalUrl}).
                    Go to your{' '}
                    <Link href="/dashboard" className="quiet-link">
                      dashboard
                    </Link>{' '}
                    to file an ownership or duplicate report.
                  </p>
                </div>
              )}
            </section>
          )}

          {stepError && (
            <p className="form-status error" role="alert">
              {stepError}
            </p>
          )}

          {statusMessage && (
            <p className={`form-status ${statusError ? 'error' : ''}`} role="status" aria-live="polite">
              {statusMessage}
            </p>
          )}
        </div>

        <aside className="wizard-preview-rail" aria-label="Live listing preview">
          <ProductListingPreview
            draft={draft}
            scrapePreview={preview}
            uploadedAssets={uploadedAssets}
            variant="sidebar"
          />
        </aside>
      </div>

      <div
        className={`wizard-bottom-bar ${step === 1 ? 'is-step-1' : ''} ${step === 2 ? 'is-step-2' : ''}`}
        role="region"
        aria-label="Wizard navigation actions"
      >
        <div className="wizard-bottom-inner">
          <div className="wizard-bottom-left">
            {step === 1 ? (
              !initialDraft ? (
                <button
                  ref={startOverBtnRef}
                  type="button"
                  className="wizard-text-action"
                  onClick={() => setConfirmStartOverOpen(true)}
                >
                  Start over
                </button>
              ) : (
                <Link href="/dashboard" className="wizard-text-action">
                  Back to dashboard
                </Link>
              )
            ) : step === 2 ? (
              <button
                type="button"
                className="wizard-text-action"
                onClick={() => goToStep(1)}
              >
                <ArrowLeft size={14} aria-hidden="true" /> Back
              </button>
            ) : (
              <button
                type="button"
                className="button button-secondary"
                onClick={() => goToStep((step - 1) as WizardStep)}
              >
                <ArrowLeft size={15} aria-hidden="true" /> Back
              </button>
            )}
          </div>

          <div className="wizard-bottom-right">
            <button
              ref={previewBtnRef}
              type="button"
              className="button button-secondary wizard-preview-trigger"
              aria-label="Preview your listing"
              onClick={() => setPreviewModalOpen(true)}
            >
              <Eye size={16} aria-hidden="true" />
              <span className="wizard-preview-text">Preview</span>
            </button>

            {step === 1 && (
              <button type="button" className="button" onClick={() => goToStep(2)}>
                <span>Continue</span>
                <ArrowRight size={15} aria-hidden="true" />
              </button>
            )}

            {step === 2 && (
              <button type="button" className="button" onClick={() => goToStep(3)}>
                <span>Continue</span>
                <ArrowRight size={15} aria-hidden="true" />
              </button>
            )}

            {step === 3 && (
              <button type="button" className="button" onClick={() => goToStep(4)}>
                <span>
                  Continue <span className="wizard-continue-dest">to Launch</span>
                </span>
                <ArrowRight size={15} aria-hidden="true" />
              </button>
            )}

            {step === 4 && !account && (
              <Link href={`/signin?returnTo=${encodeURIComponent(signInReturnUrl)}`} className="button">
                Sign in to launch <ArrowUpRight size={15} aria-hidden="true" />
              </Link>
            )}

            {step === 4 && account && (!cloud || isDirtyCloud) && (
              <button
                type="button"
                className="button"
                disabled={busy || !allComplete}
                onClick={() => void saveAccountDraft()}
              >
                <Save size={15} aria-hidden="true" /> {busy ? 'Saving…' : 'Save draft'}
              </button>
            )}

            {step === 4 && account && cloud && !isDirtyCloud && !submittedState && (
              <button
                type="button"
                className="button"
                disabled={busy || !allComplete}
                onClick={() => void submitForReview()}
              >
                <Send size={15} aria-hidden="true" /> Submit for review
              </button>
            )}

            {step === 4 && account && submittedState && (
              <Link href="/dashboard" className="button">
                View in dashboard <ArrowUpRight size={15} aria-hidden="true" />
              </Link>
            )}
          </div>
        </div>
      </div>

      <PreviewModalSheet
        open={previewModalOpen}
        onClose={() => setPreviewModalOpen(false)}
        draft={draft}
        scrapePreview={preview}
        uploadedAssets={uploadedAssets}
        returnFocusRef={previewBtnRef}
      />

      <LaunchCommentDialogSheet
        open={commentModalOpen}
        onClose={() => setCommentModalOpen(false)}
        productName={draft.name}
        initialComment={draft.launchComment}
        onSave={comment => updateField('launchComment', comment)}
        returnFocusRef={commentBtnRef}
      />

      <StartOverConfirmDialog
        open={confirmStartOverOpen}
        onClose={() => setConfirmStartOverOpen(false)}
        onConfirm={startNewProduct}
        returnFocusRef={startOverBtnRef}
      />
    </div>
  );
}
