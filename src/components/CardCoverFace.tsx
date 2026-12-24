import { useState } from 'react';
import { getCoverById, getPaperThemeById } from '../data/cardPresets';
import type { CardData } from '../types/card';
import { getContrastInkForBg } from '../utils/cardCodec';
import { StickerLayer } from './StickerLayer';
import { WaxSeal } from './WaxSeal';

interface CardCoverFaceProps {
  card: CardData;
  editable?: boolean;
  selectedStickerId?: string | null;
  onSelectSticker?: (instanceId: string | null) => void;
  onMoveSticker?: (instanceId: string, x: number, y: number) => void;
}

/** Realistic front cover face of the folded cotton greeting card */
export function CardCoverFace({
  card,
  editable = false,
  selectedStickerId = null,
  onSelectSticker,
  onMoveSticker,
}: CardCoverFaceProps) {
  const cover = getCoverById(card.coverId);
  const theme = getPaperThemeById(card.paperThemeId);
  const [imageFailed, setImageFailed] = useState(false);

  const activePhotoUrl =
    card.showCustomPhotoOnCover && card.customPhotoDataUrl
      ? card.customPhotoDataUrl
      : cover.imageUrl;

  const isLetterpress = !activePhotoUrl || imageFailed;
  const customTone = card.customBgColor ? getContrastInkForBg(card.customBgColor) : null;
  const paperBg = card.customBgColor ?? theme.paperBg;
  const inkColor = customTone ? customTone.ink : theme.inkColor;
  const mutedInk = customTone ? customTone.mutedInk : theme.mutedInk;
  const borderColor = customTone ? customTone.border : theme.borderColor;
  const isDarkBg = customTone ? customTone.isDark : theme.id === 'midnight';

  const headlineFontClass =
    card.letterFont === 'playfair'
      ? 'font-[Playfair_Display,Georgia,serif]'
      : card.letterFont === 'handwritten'
        ? 'font-[Caveat,cursive] text-[40px] sm:text-[46px]'
        : card.letterFont === 'cursive'
          ? 'font-[Dancing_Script,cursive] text-[38px] sm:text-[42px]'
          : card.letterFont === 'sans'
            ? 'font-sans font-semibold tracking-tight'
            : 'font-serif';

  return (
    <div
      className="relative mx-auto w-full max-w-[420px] aspect-[3/4] rounded-[4px] shadow-[0_24px_56px_-18px_rgba(31,22,18,0.34),0_2px_6px_rgba(31,22,18,0.08)] overflow-hidden paper-grain select-none"
      style={{
        backgroundColor: paperBg,
        border: `1px solid ${borderColor}`,
      }}
      onClick={() => {
        if (editable) onSelectSticker?.(null);
      }}
      data-testid="card-cover-face"
    >
      {/* Left subtle folded spine highlight */}
      <div
        className="pointer-events-none absolute inset-y-0 left-0 w-3 z-20"
        style={{
          background:
            'linear-gradient(90deg, rgba(255,255,255,0.28) 0%, rgba(31,29,27,0.05) 60%, transparent 100%)',
        }}
        aria-hidden="true"
      />

      {!isLetterpress && activePhotoUrl ? (
        <div className="relative h-full w-full p-4 sm:p-5 flex flex-col">
          {/* Editorial framed cover image */}
          <div
            className="relative flex-1 w-full overflow-hidden rounded-[2px]"
            style={{ background: cover.fallbackGradient }}
          >
            <img
              src={activePhotoUrl}
              alt={cover.name}
              referrerPolicy="no-referrer"
              onError={() => setImageFailed(true)}
              className="h-full w-full object-cover"
            />
            {/* Measured gradient scrim for effortless text legibility */}
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'linear-gradient(180deg, rgba(22,18,16,0.38) 0%, rgba(22,18,16,0.04) 36%, rgba(20,16,14,0.72) 100%)',
              }}
              aria-hidden="true"
            />

            <div className="absolute inset-x-0 top-5 px-5 text-center">
              <p className="font-sans text-[11px] tracking-[0.18em] uppercase text-white/95 drop-shadow-sm">
                {card.coverKicker || 'A birthday note'}
              </p>
            </div>

            <div className="absolute inset-x-0 bottom-6 px-6 text-center text-white">
              <h2
                className={`${headlineFontClass} text-[32px] sm:text-[36px] leading-[1.08] font-medium tracking-tight drop-shadow-sm`}
                style={{ textWrap: 'balance' }}
              >
                {card.coverHeadline || 'Happy Birthday'}
              </h2>
              {card.recipientName.trim() && (
                <p className="mt-2 font-serif italic text-[20px] text-white/95">
                  for {card.recipientName}
                </p>
              )}
            </div>
          </div>

          {/* Quiet letterpress footer band on the cotton frame */}
          <div
            className="pt-3.5 flex items-center justify-between text-[11px] tracking-[0.06em]"
            style={{ color: mutedInk }}
          >
            <span className="truncate">{card.occasionDate}</span>
            <span className="shrink-0 font-serif italic text-[14px]" style={{ color: inkColor }}>
              from {card.senderName || 'me'}
            </span>
          </div>
        </div>
      ) : (
        /* Pure typographic letterpress cover */
        <div className="relative h-full w-full p-7 sm:p-9 flex flex-col items-center justify-between text-center">
          <div
            className="pointer-events-none absolute inset-4 rounded-[2px]"
            style={{ border: `1px solid ${borderColor}` }}
            aria-hidden="true"
          />

          <div className="pt-6">
            <p
              className="font-sans text-[11px] tracking-[0.2em] uppercase"
              style={{ color: mutedInk }}
            >
              {card.coverKicker || 'A birthday note'}
            </p>
          </div>

          <div className="px-2 flex flex-col items-center">
            <WaxSeal
              color={card.waxSealColor}
              motif={card.waxSealMotif}
              initial={card.recipientName}
              size={64}
              className="mb-7"
            />
            <h2
              className={`${headlineFontClass} text-[40px] sm:text-[44px] leading-[1.05] font-medium tracking-tight`}
              style={{ color: inkColor, textWrap: 'balance' }}
            >
              {card.coverHeadline || 'Happy Birthday'}
            </h2>
            {card.recipientName.trim() && (
              <p
                className="mt-3 font-serif italic text-[22px]"
                style={{ color: isDarkBg ? '#D4B06A' : mutedInk }}
              >
                for {card.recipientName}
              </p>
            )}
          </div>

          <div className="pb-5 flex flex-col items-center gap-1">
            <div className="w-12 h-px mb-2" style={{ backgroundColor: borderColor }} />
            <p className="text-[12px]" style={{ color: mutedInk }}>
              {card.occasionDate}
            </p>
            <p className="font-serif italic text-[15px]" style={{ color: inkColor }}>
              with love, {card.senderName || 'me'}
            </p>
          </div>
        </div>
      )}

      {/* Draggable or read-only cover stickers */}
      <StickerLayer
        stickers={card.stickers}
        surface="cover"
        editable={editable}
        selectedStickerId={selectedStickerId}
        onSelectSticker={onSelectSticker}
        onMoveSticker={onMoveSticker}
      />
    </div>
  );
}
