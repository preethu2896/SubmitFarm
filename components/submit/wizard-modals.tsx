'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Trash2, X } from 'lucide-react';
import { MAX_LAUNCH_COMMENT_LENGTH, type ProductDraft } from '@/lib/drafts';
import type { DraftAssetItem } from '@/components/draft-assets';
import { ProductListingPreview, type PreviewMedia } from '@/components/submit/listing-preview';

const LAUNCH_COMMENT_PROMPTS = [
  { label: 'Share a launch offer', prefix: 'Launch offer: ' },
  { label: 'Explain why I built it', prefix: 'Why I built this: ' },
  { label: 'Ask for feedback', prefix: 'Feedback I am looking for: ' },
] as const;

export function WizardDialogShell({
  open,
  onClose,
  title,
  labelledBy,
  returnFocusRef,
  footer,
  children,
  preview = false,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  labelledBy: string;
  returnFocusRef?: React.RefObject<HTMLElement | null>;
  footer?: ReactNode;
  children: ReactNode;
  preview?: boolean;
}): React.JSX.Element | null {
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const focusTarget = returnFocusRef?.current;

    requestAnimationFrame(() => {
      closeBtnRef.current?.focus();
    });

    function onKeyDown(event: KeyboardEvent): void {
      if (event.key === 'Escape') {
        event.preventDefault();
        onCloseRef.current();
      }
      if (event.key === 'Tab') {
        const controls = Array.from(dialogRef.current?.querySelectorAll<HTMLElement>(
          'button:not([disabled]), a[href], input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex="0"]',
        ) ?? []).filter(element => element.getClientRects().length > 0);
        const first = controls[0];
        const last = controls[controls.length - 1];
        if (first && last && ((event.shiftKey && document.activeElement === first) || (!event.shiftKey && document.activeElement === last))) {
          event.preventDefault();
          (event.shiftKey ? last : first).focus();
        }
      }
    }

    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
      requestAnimationFrame(() => {
        focusTarget?.focus();
      });
    };
  }, [open, returnFocusRef]);

  if (!open) return null;

  return (
    <div
      className="wizard-sheet-backdrop"
      role="presentation"
      onClick={event => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div ref={dialogRef} className={`wizard-sheet-dialog${preview ? ' is-preview' : ''}`} role="dialog" aria-modal="true" aria-labelledby={labelledBy}>
        <div className="wizard-sheet-head">
          <h2 id={labelledBy}>{title}</h2>
          <button
            ref={closeBtnRef}
            type="button"
            className="wizard-sheet-close"
            onClick={onClose}
            aria-label={`Close ${title.toLowerCase()}`}
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>
        <div className="wizard-sheet-body">{children}</div>
        {footer && <div className="wizard-sheet-foot">{footer}</div>}
      </div>
    </div>
  );
}

export function PreviewModalSheet({
  open,
  onClose,
  draft,
  scrapePreview,
  uploadedAssets,
  returnFocusRef,
}: {
  open: boolean;
  onClose: () => void;
  draft: ProductDraft;
  scrapePreview?: PreviewMedia | null;
  uploadedAssets?: DraftAssetItem[];
  returnFocusRef?: React.RefObject<HTMLElement | null>;
}): React.JSX.Element | null {
  return (
    <WizardDialogShell
      open={open}
      onClose={onClose}
      title="Preview your listing"
      labelledBy="preview-listing-heading"
      preview
      returnFocusRef={returnFocusRef}
      footer={
        <button type="button" className="button button-secondary" onClick={onClose}>
          Keep editing
        </button>
      }
    >
      <ProductListingPreview
        draft={draft}
        scrapePreview={scrapePreview}
        uploadedAssets={uploadedAssets}
        variant="expanded"
      />
    </WizardDialogShell>
  );
}

export function LaunchCommentDialogSheet({
  open,
  onClose,
  productName,
  initialComment,
  onSave,
  returnFocusRef,
}: {
  open: boolean;
  onClose: () => void;
  productName: string;
  initialComment: string;
  onSave: (comment: string) => void;
  returnFocusRef?: React.RefObject<HTMLElement | null>;
}): React.JSX.Element | null {
  const [text, setText] = useState(initialComment);

  useEffect(() => {
    if (open) setText(initialComment);
  }, [open, initialComment]);

  function applyPrompt(prefix: string): void {
    setText(current => {
      const trimmed = current.trimEnd();
      if (!trimmed) return prefix;
      return `${trimmed}\n\n${prefix}`.slice(0, MAX_LAUNCH_COMMENT_LENGTH);
    });
  }

  return (
    <WizardDialogShell
      open={open}
      onClose={onClose}
      title="Your launch comment"
      labelledBy="launch-comment-heading"
      returnFocusRef={returnFocusRef}
      footer={
        <div className="launch-comment-foot-actions">
          {text.trim().length > 0 ? (
            <button
              type="button"
              className="button button-secondary"
              onClick={() => {
                onSave('');
                onClose();
              }}
            >
              <Trash2 size={14} aria-hidden="true" /> Clear comment
            </button>
          ) : (
            <span />
          )}
          <button
            type="button"
            className="button"
            onClick={() => {
              onSave(text.trim());
              onClose();
            }}
          >
            Done
          </button>
        </div>
      }
    >
      <p className="field-help">
        Draft an optional first comment for {productName.trim() || 'your product'}. It stays saved privately with your
        draft and moderation submission. Public comment posting is not available yet.
      </p>

      <div className="comment-prompts-row" aria-label="Writing prompts">
        {LAUNCH_COMMENT_PROMPTS.map(prompt => (
          <button
            key={prompt.label}
            type="button"
            className="prompt-chip"
            onClick={() => applyPrompt(prompt.prefix)}
          >
            + {prompt.label}
          </button>
        ))}
      </div>

      <label className="form-field">
        Your comment
        <textarea
          aria-label="Your launch comment"
          rows={5}
          maxLength={MAX_LAUNCH_COMMENT_LENGTH}
          placeholder="Hi everyone! Here is what we built and what feedback would help most..."
          value={text}
          onChange={e => setText(e.target.value)}
        />
        <span className="field-help">
          Optional · {text.length}/{MAX_LAUNCH_COMMENT_LENGTH} characters
        </span>
      </label>
    </WizardDialogShell>
  );
}

export function StartOverConfirmDialog({
  open,
  onClose,
  onConfirm,
  returnFocusRef,
}: {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  returnFocusRef?: React.RefObject<HTMLElement | null>;
}): React.JSX.Element | null {
  return (
    <WizardDialogShell
      open={open}
      onClose={onClose}
      title="Start over with a new product?"
      labelledBy="start-over-confirm-heading"
      returnFocusRef={returnFocusRef}
      footer={
        <div className="launch-comment-foot-actions">
          <button type="button" className="button button-secondary" onClick={onClose}>
            Keep editing
          </button>
          <button
            type="button"
            className="button"
            onClick={() => {
              onClose();
              onConfirm();
            }}
          >
            Yes, start over
          </button>
        </div>
      }
    >
      <p className="field-help">
        Starting over will clear your current website, edits, and unsaved browser preparation on this device.
      </p>
    </WizardDialogShell>
  );
}
