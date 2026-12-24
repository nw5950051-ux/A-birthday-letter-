export type StudioTab = 'write' | 'cover' | 'customize' | 'envelope';

export type CardViewMode = 'cover' | 'inside' | 'envelope';

export type LetterFontStyle = 'serif' | 'playfair' | 'handwritten' | 'cursive' | 'sans';

export type StickerSurface = 'cover' | 'insideLeft' | 'insideRight';

export type ConfettiStyle = 'petals' | 'gold' | 'pastel' | 'none';

export type WaxSealMotif = 'heart' | 'rose' | 'star' | 'leaf' | 'crown' | 'initial';

export interface PlacedSticker {
  instanceId: string;
  stickerId: string;
  surface: StickerSurface;
  /** Horizontal position as percentage of surface width (5..95) */
  x: number;
  /** Vertical position as percentage of surface height (5..95) */
  y: number;
  /** Scale multiplier (0.5..1.8) */
  scale: number;
  /** Rotation in degrees (-45..45) */
  rotation: number;
  zIndex: number;
}

export interface CardData {
  version: 1;
  recipientName: string;
  senderName: string;
  occasionDate: string;
  coverKicker: string;
  coverHeadline: string;
  salutation: string;
  message: string;
  closing: string;
  polaroidCaption: string;
  /** Selected preset cover ID or 'typographic' */
  coverId: string;
  /** Optional compressed JPEG data URL uploaded by user */
  customPhotoDataUrl: string | null;
  /** Where custom photo appears: polaroid left page, or both cover & polaroid */
  showCustomPhotoOnCover: boolean;
  paperThemeId: string;
  /** Optional custom hex background color (#RRGGBB) overriding the paper theme */
  customBgColor: string | null;
  envelopeId: string;
  waxSealMotif: WaxSealMotif;
  waxSealColor: string;
  letterFont: LetterFontStyle;
  confettiStyle: ConfettiStyle;
  stickers: PlacedSticker[];
}

export interface CoverOption {
  id: string;
  name: string;
  subtitle: string;
  imageUrl: string | null;
  /** Scrim/text tone for readability over cover */
  tone: 'light' | 'dark';
  fallbackGradient: string;
}

export interface PaperTheme {
  id: string;
  name: string;
  paperBg: string;
  panelBg: string;
  inkColor: string;
  mutedInk: string;
  accentColor: string;
  borderColor: string;
  polaroidBg: string;
}

export interface EnvelopePalette {
  id: string;
  name: string;
  bodyBg: string;
  flapBg: string;
  innerLinerBg: string;
  innerLinerAccent: string;
  textColor: string;
  mutedTextColor: string;
  borderColor: string;
}

export interface StickerDef {
  id: string;
  label: string;
  category: 'Botanical' | 'Keepsake' | 'Celebration';
  defaultScale: number;
}

export interface EmojiDef {
  emoji: string;
  label: string;
}

export interface FontOption {
  id: LetterFontStyle;
  label: string;
  sample: string;
  previewClass: string;
}

export interface BackgroundSwatch {
  id: string;
  label: string;
  hex: string;
}

export interface MessagePrompt {
  id: string;
  label: string;
  headline: string;
  salutation: string;
  body: string;
  closing: string;
}
