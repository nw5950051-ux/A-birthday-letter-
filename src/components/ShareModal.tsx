import { useEffect, useState } from 'react';
import { Check, Copy, ExternalLink, X } from 'lucide-react';
import type { CardData } from '../types/card';
import {
  buildShareUrl,
  estimateLinkLength,
  validateCardForShare,
} from '../utils/cardCodec';

interface ShareModalProps {
  open: boolean;
  card: CardData;
  onClose: () => void;
  onOpenRecipientPreview: () => void;
}

export function ShareModal({
  open,
  card,
  onClose,
  onOpenRecipientPreview,
}: ShareModalProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) {
      setCopied(false);
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const errors = validateCardForShare(card);
  const canShare = errors.length === 0;
  const shareUrl = canShare ? buildShareUrl(window.location.href, card) : '';
  const linkInfo = estimateLinkLength(card);

  const handleCopy = async () => {
    if (!shareUrl) return;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2600);
    } catch {
      // Fallback selection inside input
      const input = document.getElementById('shareable-card-url') as HTMLInputElement | null;
      if (input) {
        input.focus();
        input.select();
        document.execCommand('copy');
        setCopied(true);
        setTimeout(() => setCopied(false), 2600);
      }
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1F1A17]/45 p-4 backdrop-blur-[2px]"
      onClick={onClose}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="share-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[520px] rounded-[10px] border border-[#E1D7CA] bg-[#FBF9F6] p-6 sm:p-7 shadow-[0_32px_72px_-16px_rgba(31,20,18,0.35)]"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2
              id="share-modal-title"
              className="font-serif text-[30px] leading-tight text-[#1F1D1B]"
            >
              Share your birthday card
            </h2>
            <p className="mt-1 text-[13px] text-[#6B615A]">
              Send this private link to {card.recipientName || 'your girlfriend'}. Everything inside is saved right in the link—no sign-in needed.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close share dialog"
            className="rounded-[6px] p-1.5 text-[#6B615A] hover:bg-[#EFEAE4] hover:text-[#1F1D1B] transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {!canShare ? (
          <div className="mt-5 rounded-[8px] border border-[#E5C9CE] bg-[#FCF3F4] p-4 space-y-1.5" role="alert">
            <p className="text-[13px] font-medium text-[#7C2233]">
              A few details are needed before sealing your link:
            </p>
            <ul className="list-disc pl-5 text-[13px] text-[#6E1F32] space-y-1">
              {errors.map((err) => (
                <li key={err}>{err}</li>
              ))}
            </ul>
          </div>
        ) : (
          <div className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="shareable-card-url"
                className="block text-[12px] font-medium text-[#5A5047] mb-1.5"
              >
                Your shareable link
              </label>
              <div className="flex items-center gap-2">
                <input
                  id="shareable-card-url"
                  type="text"
                  readOnly
                  value={shareUrl}
                  onFocus={(e) => e.currentTarget.select()}
                  className="flex-1 min-w-0 rounded-[6px] border border-[#D8CEC2] bg-white px-3 py-2.5 text-[13px] text-[#3A332D] font-mono focus:border-[#9B2C3F] focus:outline-none focus:ring-2 focus:ring-[#9B2C3F]/15"
                />
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1.5 rounded-[6px] bg-[#9B2C3F] px-4 py-2.5 text-[13px] font-medium text-white hover:bg-[#822333] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="h-4 w-4" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" />
                      Copy Link
                    </>
                  )}
                </button>
              </div>
              <p className="mt-2 text-[12px] text-[#7D7268]">
                {linkInfo.status === 'short'
                  ? 'Compact link ready for texts, WhatsApp, or email.'
                  : linkInfo.status === 'medium'
                    ? 'Includes your personalized card and custom photo.'
                    : 'Your photo made this link long; if a messaging app trims it, try removing the uploaded photo.'}
                {' · '}
                <span className="tabular-nums">{linkInfo.length.toLocaleString()} chars</span>
              </p>
            </div>

            <div className="h-px bg-[#E6DDD2]" />

            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <button
                type="button"
                onClick={onOpenRecipientPreview}
                className="inline-flex items-center justify-center gap-2 rounded-[6px] border border-[#D4C9BC] bg-white px-4 py-2.5 text-[13px] font-medium text-[#1F1D1B] hover:border-[#9B2C3F] transition-colors cursor-pointer"
              >
                <ExternalLink className="h-4 w-4 text-[#8F2436]" />
                Preview How She Opens It
              </button>

              <button
                type="button"
                onClick={onClose}
                className="text-[13px] text-[#6B615A] hover:text-[#1F1D1B] transition-colors cursor-pointer"
              >
                Keep editing
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
