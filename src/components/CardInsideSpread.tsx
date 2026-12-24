import { useState } from 'react';
import { getCoverById, getPaperThemeById } from '../data/cardPresets';
import type { CardData } from '../types/card';
import { getContrastInkForBg } from '../utils/cardCodec';
import { StickerLayer } from './StickerLayer';

interface CardInsideSpreadProps {
  card: CardData;
  editable?: boolean;
  selectedStickerId?: string | null;
  onSelectSticker?: (instanceId: string | null) => void;
  onMoveSticker?: (instanceId: string, x: number, y: number) => void;
}

/** Realistic open 2-page cotton folded birthday card spread */
export function CardInsideSpread({
  card,
  editable = false,
  selectedStickerId = null,
  onSelectSticker,
  onMoveSticker,
}: CardInsideSpreadProps) {
  const theme = getPaperThemeById(card.paperThemeId);
  const cover = getCoverById(card.coverId);
  const [photoFailed, setPhotoFailed] = useState(false);

  const polaroidSrc = card.customPhotoDataUrl || cover.imageUrl;
  const showPhoto = Boolean(polaroidSrc) && !photoFailed;

  const customTone = card.customBgColor ? getContrastInkForBg(card.customBgColor) : null;
  const paperBg = card.customBgColor ?? theme.paperBg;
  const panelBg = customTone ? customTone.panelBg : theme.panelBg;
  const inkColor = customTone ? customTone.ink : theme.inkColor;
  const mutedInk = customTone ? customTone.mutedInk : theme.mutedInk;
  const borderColor = customTone ? customTone.border : theme.borderColor;
  const accentColor = customTone?.isDark ? '#E3C47C' : theme.accentColor;

  const messageFontClass =
    card.letterFont === 'playfair'
      ? 'font-[Playfair_Display,Georgia,serif] text-[15px] sm:text-[16px] leading-[1.72]'
      : card.letterFont === 'handwritten'
        ? 'font-[Caveat,cursive] text-[22px] sm:text-[24px] leading-[1.35]'
        : card.letterFont === 'cursive'
          ? 'font-[Dancing_Script,cursive] text-[20px] sm:text-[22px] leading-[1.5]'
          : card.letterFont === 'sans'
            ? 'font-sans text-[14px] sm:text-[15px] leading-[1.72]'
            : 'font-serif text-[18px] sm:text-[19px] leading-[1.6]';

  const salutationFontClass =
    card.letterFont === 'handwritten'
      ? 'font-[Caveat,cursive] text-[28px] leading-tight font-semibold'
      : card.letterFont === 'cursive'
        ? 'font-[Dancing_Script,cursive] text-[30px] leading-tight font-bold'
        : card.letterFont === 'playfair'
          ? 'font-[Playfair_Display,Georgia,serif] italic text-[23px] sm:text-[25px] leading-tight'
          : 'font-serif italic text-[26px] sm:text-[28px] leading-tight';

  return (
    <div
      className="relative mx-auto w-full max-w-[820px] grid grid-cols-1 md:grid-cols-2 rounded-[4px] shadow-[0_24px_56px_-18px_rgba(31,22,18,0.32),0_2px_6px_rgba(31,22,18,0.08)] overflow-hidden paper-grain"
      style={{
        backgroundColor: paperBg,
        border: `1px solid ${borderColor}`,
      }}
      onClick={() => {
        if (editable) onSelectSticker?.(null);
      }}
      data-testid="card-inside-spread"
    >
      {/* Center crease shadow on desktop */}
      <div
        className="pointer-events-none hidden md:block absolute inset-y-0 left-1/2 -translate-x-1/2 w-10 z-20 card-spine-shadow"
        aria-hidden="true"
      />
      {/* Mobile fold line */}
      <div
        className="pointer-events-none md:hidden w-full h-px"
        style={{ backgroundColor: borderColor }}
        aria-hidden="true"
      />

      {/* LEFT PAGE — Keepsake Polaroid Photo & Left Stickers */}
      <div
        className="relative min-h-[380px] md:min-h-[500px] p-7 sm:p-10 flex flex-col items-center justify-center order-2 md:order-1"
        style={{ backgroundColor: panelBg }}
      >
        {/* Subtle inner hairline frame */}
        <div
          className="pointer-events-none absolute inset-4 rounded-[2px]"
          style={{ border: `1px solid ${borderColor}`, opacity: 0.7 }}
          aria-hidden="true"
        />

        {/* Pinned Polaroid with delicate translucent tape strip */}
        <div
          className="relative z-10 w-full max-w-[260px] p-3 pb-7 rounded-[2px] shadow-[0_14px_28px_-12px_rgba(31,22,18,0.28)] -rotate-2 transition-transform duration-300 hover:rotate-0"
          style={{ backgroundColor: theme.polaroidBg }}
        >
          {/* Decorative masking tape strip */}
          <div
            className="pointer-events-none absolute -top-3.5 left-1/2 -translate-x-1/2 w-20 h-6 rotate-1 rounded-[1px]"
            style={{
              backgroundColor: 'rgba(232, 214, 194, 0.78)',
              boxShadow: '0 1px 2px rgba(0,0,0,0.08)',
            }}
            aria-hidden="true"
          />

          <div
            className="aspect-[4/5] w-full overflow-hidden rounded-[1px]"
            style={{ background: cover.fallbackGradient }}
          >
            {showPhoto && polaroidSrc ? (
              <img
                src={polaroidSrc}
                alt={card.polaroidCaption || cover.name}
                referrerPolicy="no-referrer"
                onError={() => setPhotoFailed(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="h-full w-full flex flex-col items-center justify-center p-5 text-center">
                <p className="font-serif italic text-[26px] leading-snug text-[#3D332D]">
                  {card.recipientName || 'You'}
                </p>
                <div className="w-8 h-px bg-[#C7B8A8] my-3" />
                <p className="font-sans text-[11px] tracking-[0.14em] uppercase text-[#6E6054]">
                  {card.occasionDate}
                </p>
              </div>
            )}
          </div>

          <p className="mt-3.5 text-center font-[Caveat,cursive] text-[20px] leading-tight text-[#4A3F37]">
            {card.polaroidCaption || 'a keepsake for your birthday'}
          </p>
        </div>

        <StickerLayer
          stickers={card.stickers}
          surface="insideLeft"
          editable={editable}
          selectedStickerId={selectedStickerId}
          onSelectSticker={onSelectSticker}
          onMoveSticker={onMoveSticker}
        />
      </div>

      {/* RIGHT PAGE — Birthday Letter, Salutation & Signature */}
      <div
        className="relative min-h-[420px] md:min-h-[500px] p-8 sm:p-11 flex flex-col justify-between order-1 md:order-2"
        style={{ color: inkColor }}
      >
        {/* Subtle inner hairline frame */}
        <div
          className="pointer-events-none absolute inset-4 rounded-[2px]"
          style={{ border: `1px solid ${borderColor}`, opacity: 0.7 }}
          aria-hidden="true"
        />

        <div className="relative z-10 flex flex-col h-full justify-between">
          <div>
            <p
              className="text-[11px] tracking-[0.16em] uppercase mb-5"
              style={{ color: mutedInk }}
            >
              {card.occasionDate}
            </p>
            <h3 className={salutationFontClass} style={{ color: inkColor }}>
              {card.salutation || `Dear ${card.recipientName || 'love'},`}
            </h3>

            <div
              className={`mt-5 whitespace-pre-wrap break-words ${messageFontClass}`}
              style={{ color: inkColor }}
            >
              {card.message || (
                <span className="italic opacity-45">
                  Write your birthday message in the Write panel to see it here.
                </span>
              )}
            </div>
          </div>

          <div className="mt-8 pt-5" style={{ borderTop: `1px solid ${borderColor}` }}>
            <p
              className="font-serif italic text-[17px]"
              style={{ color: mutedInk }}
            >
              {card.closing || 'With love,'}
            </p>
            <p
              className="mt-1 font-[Caveat,cursive] text-[34px] leading-none font-semibold"
              style={{ color: accentColor }}
            >
              {card.senderName || 'Me'}
            </p>
          </div>
        </div>

        <StickerLayer
          stickers={card.stickers}
          surface="insideRight"
          editable={editable}
          selectedStickerId={selectedStickerId}
          onSelectSticker={onSelectSticker}
          onMoveSticker={onMoveSticker}
        />
      </div>
    </div>
  );
}
