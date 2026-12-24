import { useRef, useState } from 'react';
import {
  ArrowUpToLine,
  ImagePlus,
  RotateCcw,
  Trash2,
  X,
} from 'lucide-react';
import {
  BACKGROUND_SWATCHES,
  COVER_OPTIONS,
  EMOJI_CATALOG,
  ENVELOPE_PALETTES,
  FONT_OPTIONS,
  MESSAGE_PROMPTS,
  PAPER_THEMES,
  STICKER_CATALOG,
  WAX_SEAL_COLORS,
  WAX_SEAL_MOTIFS,
} from '../data/cardPresets';
import type {
  CardData,
  CardViewMode,
  ConfettiStyle,
  LetterFontStyle,
  PlacedSticker,
  StickerSurface,
  StudioTab,
} from '../types/card';
import {
  EMOJI_PREFIX,
  countWords,
  getRecipientInitial,
  getStickerLabel,
} from '../utils/cardCodec';
import { StickerArt } from './StickerArt';
import { WaxSeal } from './WaxSeal';

interface StudioSidebarProps {
  activeTab: StudioTab;
  card: CardData;
  viewMode: CardViewMode;
  selectedStickerId: string | null;
  decorateSurface: StickerSurface;
  onChangeDecorateSurface: (surface: StickerSurface) => void;
  onUpdateCard: (patch: Partial<CardData>) => void;
  onAddSticker: (stickerId: string, surface: StickerSurface) => void;
  onUpdateSticker: (
    instanceId: string,
    patch: Partial<Pick<PlacedSticker, 'x' | 'y' | 'scale' | 'rotation'>>
  ) => void;
  onRemoveSticker: (instanceId: string) => void;
  onBringToFront: (instanceId: string) => void;
  onClearStickers: () => void;
  onSelectSticker: (instanceId: string | null) => void;
  onRequestViewMode: (mode: CardViewMode) => void;
}

const INPUT_CLASS =
  'w-full rounded-[6px] border border-[#DDD4C8] bg-white px-3 py-2 text-[14px] text-[#1F1D1B] placeholder:text-[#968B80] transition-colors focus:border-[#9B2C3F] focus:outline-none focus:ring-2 focus:ring-[#9B2C3F]/15';

const LABEL_CLASS = 'block text-[12px] font-medium text-[#5A5047] mb-1.5';

function compressImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('That file could not be loaded as an image.'));
      img.onload = () => {
        const maxSide = 320;
        const ratio = Math.min(1, maxSide / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * ratio));
        const height = Math.max(1, Math.round(img.height * ratio));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas compression unavailable in this browser.'));
          return;
        }
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.62));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export function StudioSidebar({
  activeTab,
  card,
  viewMode,
  selectedStickerId,
  decorateSurface,
  onChangeDecorateSurface,
  onUpdateCard,
  onAddSticker,
  onUpdateSticker,
  onRemoveSticker,
  onBringToFront,
  onClearStickers,
  onSelectSticker,
  onRequestViewMode,
}: StudioSidebarProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [stickerCategory, setStickerCategory] = useState<'All' | 'Botanical' | 'Keepsake' | 'Celebration'>('All');
  const [decoTab, setDecoTab] = useState<'stickers' | 'emojis'>('stickers');
  const [uploadError, setUploadError] = useState<string | null>(null);

  const selectedSticker = card.stickers.find((s) => s.instanceId === selectedStickerId) ?? null;
  const selectedStickerLabel = selectedSticker
    ? getStickerLabel(selectedSticker.stickerId)
    : '';
  const wordCount = countWords(card.message);

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(null);
    if (!file.type.startsWith('image/')) {
      setUploadError('Please choose a JPEG, PNG, or WebP photo.');
      return;
    }
    try {
      const dataUrl = await compressImageToDataUrl(file);
      onUpdateCard({ customPhotoDataUrl: dataUrl });
      onRequestViewMode('inside');
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Photo upload failed.');
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const filteredStickers =
    stickerCategory === 'All'
      ? STICKER_CATALOG
      : STICKER_CATALOG.filter((s) => s.category === stickerCategory);

  return (
    <div className="h-full overflow-y-auto px-5 py-5 sm:px-6 space-y-5">
      {/* WRITE TAB */}
      {activeTab === 'write' && (
        <div className="space-y-4">
          <div>
            <h2 className="font-serif text-[25px] leading-tight text-[#1F1D1B]">
              Write your note
            </h2>
            <p className="mt-0.5 text-[13px] text-[#6B615A]">
              Personalize the envelope, cover dedication, and letter inside.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label htmlFor="recipient-name" className={LABEL_CLASS}>
                For (her name)
              </label>
              <input
                id="recipient-name"
                type="text"
                maxLength={80}
                value={card.recipientName}
                onChange={(e) => {
                  const next = e.target.value;
                  onUpdateCard({
                    recipientName: next,
                    salutation:
                      !card.salutation ||
                      card.salutation === `My dearest ${card.recipientName},`
                        ? `My dearest ${next || 'love'},`
                        : card.salutation,
                  });
                }}
                placeholder="Maya"
                className={INPUT_CLASS}
              />
            </div>

            <div>
              <label htmlFor="sender-name" className={LABEL_CLASS}>
                From (your name)
              </label>
              <input
                id="sender-name"
                type="text"
                maxLength={80}
                value={card.senderName}
                onChange={(e) => onUpdateCard({ senderName: e.target.value })}
                placeholder="Daniel"
                className={INPUT_CLASS}
              />
            </div>
          </div>

          <div>
            <label htmlFor="cover-headline" className={LABEL_CLASS}>
              Cover headline
            </label>
            <input
              id="cover-headline"
              type="text"
              maxLength={120}
              value={card.coverHeadline}
              onFocus={() => onRequestViewMode('cover')}
              onChange={(e) => onUpdateCard({ coverHeadline: e.target.value })}
              placeholder="Happy Birthday, My Love"
              className={INPUT_CLASS}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label htmlFor="cover-kicker" className={LABEL_CLASS}>
                Small cover note
              </label>
              <input
                id="cover-kicker"
                type="text"
                maxLength={80}
                value={card.coverKicker}
                onFocus={() => onRequestViewMode('cover')}
                onChange={(e) => onUpdateCard({ coverKicker: e.target.value })}
                placeholder="A birthday note for you"
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label htmlFor="occasion-date" className={LABEL_CLASS}>
                Date
              </label>
              <input
                id="occasion-date"
                type="text"
                maxLength={60}
                value={card.occasionDate}
                onChange={(e) => onUpdateCard({ occasionDate: e.target.value })}
                placeholder="December 24, 2026"
                className={INPUT_CLASS}
              />
            </div>
          </div>

          <div className="h-px bg-[#E6DDD2]" />

          <div>
            <label htmlFor="salutation" className={LABEL_CLASS}>
              Opening line
            </label>
            <input
              id="salutation"
              type="text"
              maxLength={100}
              value={card.salutation}
              onFocus={() => onRequestViewMode('inside')}
              onChange={(e) => onUpdateCard({ salutation: e.target.value })}
              placeholder="My dearest Maya,"
              className={INPUT_CLASS}
            />
          </div>

          <div>
            <div className="flex items-baseline justify-between mb-1.5">
              <label htmlFor="letter-message" className="text-[12px] font-medium text-[#5A5047]">
                Birthday message
              </label>
              <span className="text-[12px] text-[#7D7268] tabular-nums">
                {wordCount} {wordCount === 1 ? 'word' : 'words'}
              </span>
            </div>
            <textarea
              id="letter-message"
              rows={4}
              maxLength={2400}
              value={card.message}
              onFocus={() => onRequestViewMode('inside')}
              onChange={(e) => onUpdateCard({ message: e.target.value })}
              placeholder="Write something from the heart..."
              className={`${INPUT_CLASS} resize-y leading-relaxed`}
            />
            <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[12px]">
              <span className="text-[#7D7268]">Try a starter:</span>
              {MESSAGE_PROMPTS.map((prompt) => (
                <button
                  key={prompt.id}
                  type="button"
                  onClick={() => {
                    onUpdateCard({
                      coverHeadline: prompt.headline,
                      salutation: prompt.salutation.replace('Maya', card.recipientName || 'love'),
                      message: prompt.body,
                      closing: prompt.closing,
                    });
                    onRequestViewMode('inside');
                  }}
                  className="text-[#8F2436] underline decoration-[#8F2436]/30 underline-offset-4 hover:decoration-[#8F2436] transition-colors cursor-pointer"
                >
                  {prompt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label htmlFor="closing-line" className={LABEL_CLASS}>
                Sign-off
              </label>
              <input
                id="closing-line"
                type="text"
                maxLength={100}
                value={card.closing}
                onFocus={() => onRequestViewMode('inside')}
                onChange={(e) => onUpdateCard({ closing: e.target.value })}
                placeholder="Always yours,"
                className={INPUT_CLASS}
              />
            </div>

            <div>
              <span className={LABEL_CLASS}>Letter font</span>
              <div className="flex items-center gap-1 p-1 rounded-[6px] bg-[#EFEAE4]">
                {(
                  [
                    { id: 'serif', label: 'Serif' },
                    { id: 'handwritten', label: 'Script' },
                    { id: 'sans', label: 'Clean' },
                  ] as { id: LetterFontStyle; label: string }[]
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={card.letterFont === opt.id}
                    onClick={() => {
                      onUpdateCard({ letterFont: opt.id });
                      onRequestViewMode('inside');
                    }}
                    className={`flex-1 py-1.5 text-[12px] font-medium rounded-[4px] transition-colors cursor-pointer ${
                      card.letterFont === opt.id
                        ? 'bg-white text-[#1F1D1B] shadow-xs'
                        : 'text-[#6B615A] hover:text-[#1F1D1B]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* COVER TAB */}
      {activeTab === 'cover' && (
        <div className="space-y-6">
          <div>
            <h2 className="font-serif text-[26px] leading-tight text-[#1F1D1B]">
              Cover & paper
            </h2>
            <p className="mt-1 text-[13px] text-[#6B615A]">
              Choose front artwork, cotton paper tone, and your Polaroid keepsake photo.
            </p>
          </div>

          <div>
            <p className={LABEL_CLASS}>Artwork</p>
            <div className="grid grid-cols-2 gap-3">
              {COVER_OPTIONS.map((cover) => {
                const active = card.coverId === cover.id && !card.showCustomPhotoOnCover;
                return (
                  <button
                    key={cover.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      onUpdateCard({ coverId: cover.id, showCustomPhotoOnCover: false });
                      onRequestViewMode('cover');
                    }}
                    className={`group text-left rounded-[6px] overflow-hidden border transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9B2C3F] ${
                      active
                        ? 'border-[#9B2C3F] ring-1 ring-[#9B2C3F]'
                        : 'border-[#E1D7CA] hover:border-[#BFAEA0]'
                    }`}
                  >
                    <div
                      className="aspect-[4/3] w-full overflow-hidden flex items-center justify-center"
                      style={{ background: cover.fallbackGradient }}
                    >
                      {cover.imageUrl ? (
                        <img
                          src={cover.imageUrl}
                          alt={cover.name}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                      ) : (
                        <span className="font-serif italic text-[17px] text-[#4A3F37]">
                          Letterpress
                        </span>
                      )}
                    </div>
                    <div className="bg-white px-2.5 py-2">
                      <p className="text-[12px] font-medium text-[#1F1D1B] truncate">
                        {cover.name}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <p className={LABEL_CLASS}>Paper stock</p>
            <div className="flex items-center gap-2.5">
              {PAPER_THEMES.map((theme) => {
                const active = card.paperThemeId === theme.id;
                return (
                  <button
                    key={theme.id}
                    type="button"
                    aria-label={`${theme.name} paper`}
                    aria-pressed={active}
                    onClick={() => onUpdateCard({ paperThemeId: theme.id, customBgColor: null })}
                    className={`h-9 w-9 rounded-full border transition-transform cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9B2C3F] focus-visible:ring-offset-2 ${
                      active
                        ? 'border-[#9B2C3F] scale-110 ring-2 ring-[#9B2C3F]/25'
                        : 'border-[#C9BEB2] hover:scale-105'
                    }`}
                    style={{ backgroundColor: theme.paperBg }}
                    title={theme.name}
                  />
                );
              })}
            </div>
            <p className="mt-2 text-[12px] text-[#7D7268]">
              {PAPER_THEMES.find((t) => t.id === card.paperThemeId)?.name}
            </p>
          </div>

          <div className="h-px bg-[#E6DDD2]" />

          <div className="space-y-3">
            <p className={LABEL_CLASS}>Polaroid photo (optional)</p>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handlePhotoUpload}
              className="hidden"
              id="custom-photo-input"
            />
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-2 rounded-[6px] border border-[#D4C9BC] bg-white px-3.5 py-2 text-[13px] font-medium text-[#1F1D1B] hover:border-[#9B2C3F] transition-colors cursor-pointer"
              >
                <ImagePlus className="h-4 w-4 text-[#8F2436]" />
                {card.customPhotoDataUrl ? 'Replace Photo' : 'Upload Photo'}
              </button>
              {card.customPhotoDataUrl && (
                <button
                  type="button"
                  onClick={() =>
                    onUpdateCard({ customPhotoDataUrl: null, showCustomPhotoOnCover: false })
                  }
                  className="inline-flex items-center gap-1 rounded-[6px] px-2.5 py-2 text-[12px] text-[#6B615A] hover:text-[#9B2C3F] transition-colors cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                  Remove
                </button>
              )}
            </div>
            {uploadError && (
              <p className="text-[12px] text-[#9B2C3F]" role="alert">
                {uploadError}
              </p>
            )}
            <p className="text-[12px] text-[#7D7268]">
              Photos are automatically resized so your card stays easy to share in a link.
            </p>

            {card.customPhotoDataUrl && (
              <label className="flex items-center gap-2 text-[13px] text-[#3F3731] cursor-pointer">
                <input
                  type="checkbox"
                  checked={card.showCustomPhotoOnCover}
                  onChange={(e) => {
                    onUpdateCard({ showCustomPhotoOnCover: e.target.checked });
                    if (e.target.checked) onRequestViewMode('cover');
                  }}
                  className="rounded border-[#C9BEB2] accent-[#9B2C3F]"
                />
                Also feature this photo on the front cover
              </label>
            )}

            <div>
              <label htmlFor="polaroid-caption" className={LABEL_CLASS}>
                Polaroid caption
              </label>
              <input
                id="polaroid-caption"
                type="text"
                maxLength={120}
                value={card.polaroidCaption}
                onFocus={() => onRequestViewMode('inside')}
                onChange={(e) => onUpdateCard({ polaroidCaption: e.target.value })}
                placeholder="my favorite person, then & now"
                className={INPUT_CLASS}
              />
            </div>
          </div>
        </div>
      )}

      {/* CUSTOMIZE TAB — Fonts, Background Colors, Cute Stickers & Emojis */}
      {activeTab === 'customize' && (
        <div className="space-y-6">
          <div>
            <h2 className="font-serif text-[25px] leading-tight text-[#1F1D1B]">
              Customize card
            </h2>
            <p className="mt-0.5 text-[13px] text-[#6B615A]">
              Pick a font, change the card background color, and place stickers or emojis.
            </p>
          </div>

          {/* FONT SELECTOR */}
          <div className="space-y-2">
            <span className={LABEL_CLASS}>Font style</span>
            <div className="grid grid-cols-1 gap-1.5" role="group" aria-label="Font style options">
              {FONT_OPTIONS.map((font) => {
                const active = card.letterFont === font.id;
                return (
                  <button
                    key={font.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      onUpdateCard({ letterFont: font.id });
                      if (viewMode === 'envelope') onRequestViewMode('inside');
                    }}
                    className={`flex items-center justify-between rounded-[6px] border px-3 py-2 text-left transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9B2C3F] ${
                      active
                        ? 'border-[#9B2C3F] bg-[#FCF4F5] text-[#6E1F32]'
                        : 'border-[#E1D7CA] bg-white text-[#231F1D] hover:border-[#BFAEA0]'
                    }`}
                  >
                    <span className={font.previewClass}>{font.sample}</span>
                    <span className="text-[11px] text-[#7D7268] whitespace-nowrap shrink-0 ml-2">
                      {font.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="h-px bg-[#E6DDD2]" />

          {/* BACKGROUND COLOR SELECTOR */}
          <div className="space-y-2.5">
            <div className="flex items-baseline justify-between">
              <span className={LABEL_CLASS}>Background color</span>
              {card.customBgColor && (
                <button
                  type="button"
                  onClick={() => onUpdateCard({ customBgColor: null })}
                  className="text-[11px] text-[#8F2436] hover:underline cursor-pointer"
                >
                  Reset color
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2.5" role="group" aria-label="Card background color swatches">
              {BACKGROUND_SWATCHES.map((swatch) => {
                const activeBg =
                  (card.customBgColor ?? '').toUpperCase() === swatch.hex.toUpperCase();
                return (
                  <button
                    key={swatch.id}
                    type="button"
                    aria-label={`${swatch.label} background`}
                    aria-pressed={activeBg}
                    onClick={() => {
                      onUpdateCard({ customBgColor: swatch.hex });
                      if (viewMode === 'envelope') onRequestViewMode('inside');
                    }}
                    title={swatch.label}
                    className={`h-8 w-8 rounded-full border transition-transform cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9B2C3F] focus-visible:ring-offset-2 ${
                      activeBg
                        ? 'border-[#9B2C3F] scale-110 ring-2 ring-[#9B2C3F]/30'
                        : 'border-[#C9BEB2] hover:scale-105'
                    }`}
                    style={{ backgroundColor: swatch.hex }}
                  />
                );
              })}

              {/* Native custom color wheel picker */}
              <label
                htmlFor="custom-bg-color-input"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-dashed border-[#A89A8D] bg-white text-[14px] font-medium text-[#5A5047] hover:border-[#9B2C3F] cursor-pointer overflow-hidden"
                title="Pick any custom background color"
              >
                <span className="sr-only">Custom background color</span>
                <input
                  id="custom-bg-color-input"
                  type="color"
                  value={card.customBgColor ?? '#FCF9F4'}
                  onChange={(e) => {
                    onUpdateCard({ customBgColor: e.target.value });
                    if (viewMode === 'envelope') onRequestViewMode('inside');
                  }}
                  className="h-10 w-10 -m-1 cursor-pointer border-0 bg-transparent p-0"
                />
              </label>
            </div>
            <p className="text-[12px] text-[#7D7268]">
              {card.customBgColor
                ? `Custom tint ${card.customBgColor.toUpperCase()} · Ink auto-adjusts for contrast`
                : 'Choose a swatch or pick any custom shade'}
            </p>
          </div>

          <div className="h-px bg-[#E6DDD2]" />

          {/* STICKERS & EMOJIS PLACEMENT */}
          <div className="space-y-4">
            <div>
              <span className={LABEL_CLASS}>Place sticker or emoji on</span>
              <div className="flex items-center gap-1 p-1 rounded-[6px] bg-[#EFEAE4]">
                {(
                  [
                    { id: 'cover', label: 'Cover', mode: 'cover' },
                    { id: 'insideLeft', label: 'Inside Left', mode: 'inside' },
                    { id: 'insideRight', label: 'Inside Right', mode: 'inside' },
                  ] as { id: StickerSurface; label: string; mode: CardViewMode }[]
                ).map((surf) => (
                  <button
                    key={surf.id}
                    type="button"
                    aria-pressed={decorateSurface === surf.id}
                    onClick={() => {
                      onChangeDecorateSurface(surf.id);
                      onRequestViewMode(surf.mode);
                    }}
                    className={`flex-1 py-1.5 text-[12px] font-medium rounded-[4px] transition-colors whitespace-nowrap cursor-pointer ${
                      decorateSurface === surf.id
                        ? 'bg-white text-[#1F1D1B] shadow-xs'
                        : 'text-[#6B615A] hover:text-[#1F1D1B]'
                    }`}
                  >
                    {surf.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Selected sticker or emoji fine controls */}
            {selectedSticker && (
              <div className="rounded-[8px] border border-[#DFD2C8] bg-white p-3.5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[13px] font-medium text-[#1F1D1B] truncate">
                    Selected: {selectedStickerLabel}
                  </p>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => onBringToFront(selectedSticker.instanceId)}
                      aria-label="Bring item to front"
                      className="rounded-[4px] p-1.5 text-[#5A5047] hover:bg-[#F3EDE5] hover:text-[#1F1D1B] cursor-pointer"
                      title="Bring to front"
                    >
                      <ArrowUpToLine className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemoveSticker(selectedSticker.instanceId)}
                      aria-label={`Remove ${selectedStickerLabel}`}
                      className="rounded-[4px] p-1.5 text-[#8F2436] hover:bg-[#9B2C3F]/10 cursor-pointer"
                      title="Remove item"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="space-y-2.5">
                  <label className="block">
                    <span className="flex justify-between text-[12px] text-[#6B615A] mb-1">
                      <span>Size</span>
                      <span className="tabular-nums">{Math.round(selectedSticker.scale * 100)}%</span>
                    </span>
                    <input
                      type="range"
                      min={0.5}
                      max={1.8}
                      step={0.05}
                      value={selectedSticker.scale}
                      onChange={(e) =>
                        onUpdateSticker(selectedSticker.instanceId, {
                          scale: Number(e.target.value),
                        })
                      }
                      className="w-full accent-[#9B2C3F]"
                    />
                  </label>

                  <label className="block">
                    <span className="flex justify-between text-[12px] text-[#6B615A] mb-1">
                      <span>Tilt</span>
                      <span className="tabular-nums">{Math.round(selectedSticker.rotation)}°</span>
                    </span>
                    <input
                      type="range"
                      min={-45}
                      max={45}
                      step={1}
                      value={selectedSticker.rotation}
                      onChange={(e) =>
                        onUpdateSticker(selectedSticker.instanceId, {
                          rotation: Number(e.target.value),
                        })
                      }
                      className="w-full accent-[#9B2C3F]"
                    />
                  </label>
                </div>
              </div>
            )}

            {/* Toggle between Illustrated Stickers and Cute Emojis */}
            <div className="flex items-center gap-1 p-1 rounded-[6px] bg-[#EFEAE4]" role="tablist" aria-label="Decoration library">
              <button
                type="button"
                role="tab"
                aria-selected={decoTab === 'stickers'}
                onClick={() => setDecoTab('stickers')}
                className={`flex-1 py-1.5 text-[12px] font-medium rounded-[4px] transition-colors cursor-pointer ${
                  decoTab === 'stickers'
                    ? 'bg-white text-[#1F1D1B] shadow-xs'
                    : 'text-[#6B615A] hover:text-[#1F1D1B]'
                }`}
              >
                Stickers
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={decoTab === 'emojis'}
                onClick={() => setDecoTab('emojis')}
                className={`flex-1 py-1.5 text-[12px] font-medium rounded-[4px] transition-colors cursor-pointer ${
                  decoTab === 'emojis'
                    ? 'bg-white text-[#1F1D1B] shadow-xs'
                    : 'text-[#6B615A] hover:text-[#1F1D1B]'
                }`}
              >
                Cute Emojis
              </button>
            </div>

            {decoTab === 'stickers' ? (
              <>
                <div className="flex items-center gap-4 border-b border-[#E6DDD2] text-[12px]">
                  {(['All', 'Botanical', 'Keepsake', 'Celebration'] as const).map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setStickerCategory(cat)}
                      className={`pb-2 transition-colors cursor-pointer ${
                        stickerCategory === cat
                          ? 'border-b-2 border-[#9B2C3F] font-medium text-[#1F1D1B]'
                          : 'text-[#7D7268] hover:text-[#1F1D1B]'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-3 gap-2">
                  {filteredStickers.map((stk) => (
                    <button
                      key={stk.id}
                      type="button"
                      onClick={() => {
                        onAddSticker(stk.id, decorateSurface);
                        onRequestViewMode(decorateSurface === 'cover' ? 'cover' : 'inside');
                      }}
                      className="flex flex-col items-center justify-center rounded-[6px] border border-[#E5DCD0] bg-white px-2 py-2.5 hover:border-[#9B2C3F]/60 hover:bg-[#FCF8F5] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9B2C3F]"
                    >
                      <StickerArt stickerId={stk.id} className="w-10 h-10" />
                      <span className="mt-1 text-[11px] text-[#5A5047] truncate w-full text-center">
                        {stk.label}
                      </span>
                    </button>
                  ))}
                </div>
              </>
            ) : (
              <div className="grid grid-cols-5 gap-2" aria-label="Cute emojis">
                {EMOJI_CATALOG.map((item) => (
                  <button
                    key={item.emoji}
                    type="button"
                    aria-label={`Place ${item.label} emoji`}
                    title={item.label}
                    onClick={() => {
                      onAddSticker(`${EMOJI_PREFIX}${item.emoji}`, decorateSurface);
                      onRequestViewMode(decorateSurface === 'cover' ? 'cover' : 'inside');
                    }}
                    className="flex h-12 items-center justify-center rounded-[6px] border border-[#E5DCD0] bg-white text-[24px] leading-none hover:border-[#9B2C3F]/60 hover:bg-[#FCF8F5] transition-transform hover:scale-105 active:scale-95 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9B2C3F]"
                  >
                    {item.emoji}
                  </button>
                ))}
              </div>
            )}

            <div className="pt-1 flex items-center justify-between text-[12px] text-[#7D7268]">
              <span className="tabular-nums">
                {card.stickers.length} placed · Max 28
              </span>
              {card.stickers.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    onSelectSticker(null);
                    onClearStickers();
                  }}
                  className="inline-flex items-center gap-1 text-[#8F2436] hover:underline cursor-pointer"
                >
                  <RotateCcw className="h-3 w-3" />
                  Clear all
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ENVELOPE TAB */}
      {activeTab === 'envelope' && (
        <div className="space-y-6">
          <div>
            <h2 className="font-serif text-[26px] leading-tight text-[#1F1D1B]">
              Envelope & wax seal
            </h2>
            <p className="mt-1 text-[13px] text-[#6B615A]">
              This is the first thing she sees when she opens your birthday link.
            </p>
          </div>

          <div>
            <p className={LABEL_CLASS}>Envelope shade</p>
            <div className="flex items-center gap-3">
              {ENVELOPE_PALETTES.map((env) => {
                const active = card.envelopeId === env.id;
                return (
                  <button
                    key={env.id}
                    type="button"
                    aria-label={`${env.name} envelope`}
                    aria-pressed={active}
                    onClick={() => {
                      onUpdateCard({ envelopeId: env.id });
                      onRequestViewMode('envelope');
                    }}
                    className={`h-9 w-9 rounded-full border transition-transform cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9B2C3F] focus-visible:ring-offset-2 ${
                      active
                        ? 'border-[#9B2C3F] scale-110 ring-2 ring-[#9B2C3F]/25'
                        : 'border-[#C9BEB2] hover:scale-105'
                    }`}
                    style={{ backgroundColor: env.bodyBg }}
                    title={env.name}
                  />
                );
              })}
            </div>
            <p className="mt-2 text-[12px] text-[#7D7268]">
              {ENVELOPE_PALETTES.find((e) => e.id === card.envelopeId)?.name}
            </p>
          </div>

          <div>
            <p className={LABEL_CLASS}>Wax seal color</p>
            <div className="flex flex-wrap items-center gap-3">
              {WAX_SEAL_COLORS.map((wc) => {
                const active = card.waxSealColor.toUpperCase() === wc.hex.toUpperCase();
                return (
                  <button
                    key={wc.id}
                    type="button"
                    aria-label={`${wc.label} wax seal`}
                    aria-pressed={active}
                    onClick={() => {
                      onUpdateCard({ waxSealColor: wc.hex });
                      onRequestViewMode('envelope');
                    }}
                    className={`h-9 w-9 rounded-full border transition-transform cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9B2C3F] focus-visible:ring-offset-2 ${
                      active
                        ? 'border-[#1F1D1B] scale-110 ring-2 ring-[#9B2C3F]/30'
                        : 'border-[#C9BEB2] hover:scale-105'
                    }`}
                    style={{ backgroundColor: wc.hex }}
                    title={wc.label}
                  />
                );
              })}
            </div>
          </div>

          <div>
            <p className={LABEL_CLASS}>Seal emblem</p>
            <div className="grid grid-cols-3 gap-2.5">
              {WAX_SEAL_MOTIFS.map((m) => {
                const active = card.waxSealMotif === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      onUpdateCard({ waxSealMotif: m.id });
                      onRequestViewMode('envelope');
                    }}
                    className={`flex flex-col items-center rounded-[6px] border py-2.5 px-2 transition-colors cursor-pointer ${
                      active
                        ? 'border-[#9B2C3F] bg-[#FCF4F5]'
                        : 'border-[#E5DCD0] bg-white hover:border-[#C7B7A8]'
                    }`}
                  >
                    <WaxSeal
                      color={card.waxSealColor}
                      motif={m.id}
                      initial={getRecipientInitial(card.recipientName)}
                      size={42}
                    />
                    <span className="mt-1.5 text-[11px] text-[#5A5047]">{m.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <p className={LABEL_CLASS}>Opening celebration</p>
            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  { id: 'petals', label: 'Rose Petals' },
                  { id: 'gold', label: 'Gold Foil' },
                  { id: 'pastel', label: 'Paper Confetti' },
                  { id: 'none', label: 'Quiet & Minimal' },
                ] as { id: ConfettiStyle; label: string }[]
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={card.confettiStyle === opt.id}
                  onClick={() => onUpdateCard({ confettiStyle: opt.id })}
                  className={`rounded-[6px] border px-3 py-2 text-[13px] font-medium text-left transition-colors cursor-pointer ${
                    card.confettiStyle === opt.id
                      ? 'border-[#9B2C3F] bg-[#FCF4F5] text-[#6E1F32]'
                      : 'border-[#E1D7CA] bg-white text-[#4E453D] hover:border-[#C4B5A7]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
