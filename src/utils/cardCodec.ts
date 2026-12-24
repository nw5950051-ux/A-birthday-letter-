import { DEFAULT_CARD, EMOJI_CATALOG, getStickerDef } from '../data/cardPresets';
import type {
  CardData,
  ConfettiStyle,
  LetterFontStyle,
  PlacedSticker,
  StickerSurface,
  WaxSealMotif,
} from '../types/card';

export const HASH_PREFIX = '#card=';
export const EMOJI_PREFIX = 'emoji:';
const MAX_STICKERS = 28;
const MAX_MESSAGE_CHARS = 2400;
const MAX_PHOTO_DATA_URL_LENGTH = 90_000;

const VALID_SURFACES = new Set<StickerSurface>(['cover', 'insideLeft', 'insideRight']);
const VALID_FONTS = new Set<LetterFontStyle>([
  'serif',
  'playfair',
  'handwritten',
  'cursive',
  'sans',
]);
const VALID_CONFETTI = new Set<ConfettiStyle>(['petals', 'gold', 'pastel', 'none']);
const VALID_MOTIFS = new Set<WaxSealMotif>(['heart', 'rose', 'star', 'leaf', 'crown', 'initial']);
const VALID_EMOJIS = new Set(EMOJI_CATALOG.map((item) => item.emoji));

export function isValidHexColor(value: unknown): value is string {
  return typeof value === 'string' && /^#[0-9a-fA-F]{6}$/.test(value);
}

export function isEmojiStickerId(stickerId: string): boolean {
  return stickerId.startsWith(EMOJI_PREFIX) && stickerId.length > EMOJI_PREFIX.length;
}

export function getEmojiFromStickerId(stickerId: string): string {
  return isEmojiStickerId(stickerId) ? stickerId.slice(EMOJI_PREFIX.length) : '';
}

export function getStickerLabel(stickerId: string): string {
  if (isEmojiStickerId(stickerId)) {
    const emoji = getEmojiFromStickerId(stickerId);
    const match = EMOJI_CATALOG.find((item) => item.emoji === emoji);
    return match ? `${match.label} emoji` : `${emoji} emoji`;
  }
  return getStickerDef(stickerId)?.label ?? 'Sticker';
}

export function isValidStickerId(stickerId: string): boolean {
  if (isEmojiStickerId(stickerId)) {
    const emoji = getEmojiFromStickerId(stickerId);
    return VALID_EMOJIS.has(emoji) || (emoji.length > 0 && emoji.length <= 12 && !/[<>"]/.test(emoji));
  }
  return Boolean(getStickerDef(stickerId));
}

/** Computes crisp accessible ink/border tones for any user-selected background hex */
export function getContrastInkForBg(hex: string): {
  ink: string;
  mutedInk: string;
  border: string;
  panelBg: string;
  isDark: boolean;
} {
  if (!isValidHexColor(hex)) {
    return {
      ink: '#231F1D',
      mutedInk: '#6B615A',
      border: '#E1D7CA',
      panelBg: '#F4EFE7',
      isDark: false,
    };
  }
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  const isDark = luminance < 0.48;

  if (isDark) {
    const shift = (channel: number) => Math.min(255, channel + 14);
    const panelBg = `#${[shift(r), shift(g), shift(b)].map((c) => c.toString(16).padStart(2, '0')).join('')}`;
    return {
      ink: '#F6F1E9',
      mutedInk: '#C4C9D4',
      border: 'rgba(255, 255, 255, 0.18)',
      panelBg,
      isDark: true,
    };
  }

  const shiftDown = (channel: number) => Math.max(0, channel - 10);
  const panelBg = `#${[shiftDown(r), shiftDown(g), shiftDown(b)].map((c) => c.toString(16).padStart(2, '0')).join('')}`;
  return {
    ink: '#231F1D',
    mutedInk: '#5F554D',
    border: 'rgba(35, 31, 29, 0.14)',
    panelBg,
    isDark: false,
  };
}

export function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

export function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

/** UTF-8 safe base64url encoder that works in both browsers and Node.js */
function utf8ToBase64Url(input: string): string {
  const bytes = new TextEncoder().encode(input);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  const base64 =
    typeof btoa === 'function'
      ? btoa(binary)
      : Buffer.from(bytes).toString('base64');
  return base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

/** UTF-8 safe base64url decoder that works in both browsers and Node.js */
function base64UrlToUtf8(input: string): string {
  const normalized = input.replace(/-/g, '+').replace(/_/g, '/');
  const paddingNeeded = (4 - (normalized.length % 4)) % 4;
  const padded = normalized + '='.repeat(paddingNeeded);
  if (typeof atob === 'function') {
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    return new TextDecoder().decode(bytes);
  }
  return Buffer.from(padded, 'base64').toString('utf8');
}

/** Compact tuple shape keeps shareable links crisp and short */
interface CompactCardPayload {
  v: 1;
  r: string;
  s: string;
  d: string;
  k: string;
  h: string;
  sa: string;
  m: string;
  cl: string;
  pc: string;
  cid: string;
  ph?: string;
  sc?: 1;
  pt: string;
  bg?: string;
  ep: string;
  wm: WaxSealMotif;
  wc: string;
  lf: LetterFontStyle;
  cf: ConfettiStyle;
  st: Array<[string, StickerSurface, number, number, number, number, number]>;
}

function round1(value: number): number {
  return Math.round(value * 10) / 10;
}

export function encodeCardToHash(card: CardData): string {
  const payload: CompactCardPayload = {
    v: 1,
    r: card.recipientName.slice(0, 80),
    s: card.senderName.slice(0, 80),
    d: card.occasionDate.slice(0, 60),
    k: card.coverKicker.slice(0, 80),
    h: card.coverHeadline.slice(0, 120),
    sa: card.salutation.slice(0, 100),
    m: card.message.slice(0, MAX_MESSAGE_CHARS),
    cl: card.closing.slice(0, 100),
    pc: card.polaroidCaption.slice(0, 120),
    cid: card.coverId,
    pt: card.paperThemeId,
    ep: card.envelopeId,
    wm: card.waxSealMotif,
    wc: card.waxSealColor,
    lf: card.letterFont,
    cf: card.confettiStyle,
    st: card.stickers.slice(0, MAX_STICKERS).map((s) => [
      s.stickerId,
      s.surface,
      round1(clamp(s.x, 5, 95)),
      round1(clamp(s.y, 5, 95)),
      round1(clamp(s.scale, 0.5, 1.8)),
      Math.round(clamp(s.rotation, -45, 45)),
      s.zIndex,
    ]),
  };

  if (isValidHexColor(card.customBgColor)) {
    payload.bg = card.customBgColor;
  }

  if (
    card.customPhotoDataUrl &&
    card.customPhotoDataUrl.startsWith('data:image/') &&
    card.customPhotoDataUrl.length <= MAX_PHOTO_DATA_URL_LENGTH
  ) {
    payload.ph = card.customPhotoDataUrl;
    if (card.showCustomPhotoOnCover) {
      payload.sc = 1;
    }
  }

  return `${HASH_PREFIX}${utf8ToBase64Url(JSON.stringify(payload))}`;
}

export function decodeCardFromHash(
  hash: string
): { ok: true; card: CardData } | { ok: false; error: string } {
  const trimmed = hash.trim();
  if (!trimmed.startsWith(HASH_PREFIX)) {
    return { ok: false, error: 'Missing card data in this link.' };
  }

  const encoded = trimmed.slice(HASH_PREFIX.length);
  if (!encoded) {
    return { ok: false, error: 'This card link appears to be empty.' };
  }

  try {
    const json = base64UrlToUtf8(encoded);
    const parsed = JSON.parse(json) as Partial<CompactCardPayload>;
    if (!parsed || typeof parsed !== 'object' || parsed.v !== 1) {
      return { ok: false, error: 'This card link uses an unsupported format.' };
    }

    const asString = (val: unknown, fallback: string, maxLen: number): string =>
      typeof val === 'string' ? val.slice(0, maxLen) : fallback;

    const stickers: PlacedSticker[] = Array.isArray(parsed.st)
      ? parsed.st
          .slice(0, MAX_STICKERS)
          .filter(
            (entry): entry is [string, StickerSurface, number, number, number, number, number] =>
              Array.isArray(entry) &&
              typeof entry[0] === 'string' &&
              isValidStickerId(entry[0]) &&
              typeof entry[1] === 'string' &&
              VALID_SURFACES.has(entry[1] as StickerSurface)
          )
          .map((entry, idx) => ({
            instanceId: `stk_url_${idx}_${entry[0]}`,
            stickerId: entry[0],
            surface: entry[1],
            x: clamp(Number(entry[2]), 5, 95),
            y: clamp(Number(entry[3]), 5, 95),
            scale: clamp(Number(entry[4]), 0.5, 1.8),
            rotation: clamp(Number(entry[5]), -45, 45),
            zIndex: Number.isFinite(Number(entry[6])) ? Number(entry[6]) : idx + 1,
          }))
      : [];

    const validPhoto =
      typeof parsed.ph === 'string' &&
      parsed.ph.startsWith('data:image/') &&
      parsed.ph.length <= MAX_PHOTO_DATA_URL_LENGTH
        ? parsed.ph
        : null;

    const waxSealColor = isValidHexColor(parsed.wc)
      ? parsed.wc
      : DEFAULT_CARD.waxSealColor;

    const customBgColor = isValidHexColor(parsed.bg) ? parsed.bg : null;

    const card: CardData = {
      version: 1,
      recipientName: asString(parsed.r, '', 80),
      senderName: asString(parsed.s, '', 80),
      occasionDate: asString(parsed.d, DEFAULT_CARD.occasionDate, 60),
      coverKicker: asString(parsed.k, DEFAULT_CARD.coverKicker, 80),
      coverHeadline: asString(parsed.h, DEFAULT_CARD.coverHeadline, 120),
      salutation: asString(parsed.sa, '', 100),
      message: asString(parsed.m, '', MAX_MESSAGE_CHARS),
      closing: asString(parsed.cl, '', 100),
      polaroidCaption: asString(parsed.pc, '', 120),
      coverId: asString(parsed.cid, DEFAULT_CARD.coverId, 40),
      customPhotoDataUrl: validPhoto,
      showCustomPhotoOnCover: Boolean(validPhoto && parsed.sc === 1),
      paperThemeId: asString(parsed.pt, DEFAULT_CARD.paperThemeId, 40),
      customBgColor,
      envelopeId: asString(parsed.ep, DEFAULT_CARD.envelopeId, 40),
      waxSealMotif: VALID_MOTIFS.has(parsed.wm as WaxSealMotif)
        ? (parsed.wm as WaxSealMotif)
        : DEFAULT_CARD.waxSealMotif,
      waxSealColor,
      letterFont: VALID_FONTS.has(parsed.lf as LetterFontStyle)
        ? (parsed.lf as LetterFontStyle)
        : DEFAULT_CARD.letterFont,
      confettiStyle: VALID_CONFETTI.has(parsed.cf as ConfettiStyle)
        ? (parsed.cf as ConfettiStyle)
        : DEFAULT_CARD.confettiStyle,
      stickers,
    };

    return { ok: true, card };
  } catch {
    return {
      ok: false,
      error: 'We could not open this birthday card link. It may have been cut off when copied.',
    };
  }
}

export function buildShareUrl(baseUrl: string, card: CardData): string {
  const cleanBase = baseUrl.split('#')[0].split('?')[0];
  return `${cleanBase}${encodeCardToHash(card)}`;
}

export function validateCardForShare(card: CardData): string[] {
  const errors: string[] = [];
  if (!card.recipientName.trim()) {
    errors.push('Add your girlfriend’s name so the envelope is addressed to her.');
  }
  if (!card.message.trim()) {
    errors.push('Write a short birthday message inside the card before sharing.');
  }
  if (!card.senderName.trim()) {
    errors.push('Add your name so she knows who sent the card.');
  }
  return errors;
}

export function estimateLinkLength(card: CardData): {
  length: number;
  status: 'short' | 'medium' | 'long';
} {
  const length = encodeCardToHash(card).length;
  if (length < 1800) return { length, status: 'short' };
  if (length < 12000) return { length, status: 'medium' };
  return { length, status: 'long' };
}

export function getNextZIndex(stickers: PlacedSticker[]): number {
  if (stickers.length === 0) return 1;
  return Math.max(...stickers.map((s) => s.zIndex)) + 1;
}

export function addSticker(
  stickers: PlacedSticker[],
  stickerId: string,
  surface: StickerSurface,
  x?: number,
  y?: number
): PlacedSticker[] {
  if (stickers.length >= MAX_STICKERS) return stickers;
  if (!isValidStickerId(stickerId)) return stickers;
  const def = isEmojiStickerId(stickerId) ? null : getStickerDef(stickerId);

  const surfaceAnchors: Record<StickerSurface, Array<[number, number]>> = {
    cover: [
      [18, 22],
      [82, 22],
      [18, 74],
      [82, 74],
      [50, 20],
    ],
    insideLeft: [
      [18, 19],
      [82, 19],
      [18, 82],
      [82, 82],
      [50, 88],
    ],
    insideRight: [
      [84, 16],
      [84, 83],
      [64, 85],
      [84, 48],
      [20, 86],
    ],
  };

  const countOnSurface = stickers.filter((s) => s.surface === surface).length;
  const [defaultX, defaultY] = surfaceAnchors[surface][countOnSurface % surfaceAnchors[surface].length];
  const jitter = Math.floor(countOnSurface / 5) * 4;
  const rotationPresets = [-12, 7, -6, 11, -4, 9];
  const rotation = rotationPresets[stickers.length % rotationPresets.length];

  const targetX = x !== undefined ? x : defaultX - jitter;
  const targetY = y !== undefined ? y : defaultY + jitter * 0.6;

  const newSticker: PlacedSticker = {
    instanceId: `stk_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    stickerId,
    surface,
    x: clamp(targetX, 10, 90),
    y: clamp(targetY, 10, 90),
    scale: def ? def.defaultScale : 1.0,
    rotation,
    zIndex: getNextZIndex(stickers),
  };
  return [...stickers, newSticker];
}

export function updateSticker(
  stickers: PlacedSticker[],
  instanceId: string,
  patch: Partial<Pick<PlacedSticker, 'x' | 'y' | 'scale' | 'rotation'>>
): PlacedSticker[] {
  return stickers.map((sticker) => {
    if (sticker.instanceId !== instanceId) return sticker;
    return {
      ...sticker,
      x: patch.x !== undefined ? clamp(patch.x, 5, 95) : sticker.x,
      y: patch.y !== undefined ? clamp(patch.y, 5, 95) : sticker.y,
      scale: patch.scale !== undefined ? clamp(patch.scale, 0.5, 1.8) : sticker.scale,
      rotation: patch.rotation !== undefined ? clamp(patch.rotation, -45, 45) : sticker.rotation,
    };
  });
}

export function removeSticker(
  stickers: PlacedSticker[],
  instanceId: string
): PlacedSticker[] {
  return stickers.filter((s) => s.instanceId !== instanceId);
}

export function bringStickerToFront(
  stickers: PlacedSticker[],
  instanceId: string
): PlacedSticker[] {
  const maxZ = getNextZIndex(stickers);
  return stickers.map((s) => (s.instanceId === instanceId ? { ...s, zIndex: maxZ } : s));
}

export function getRecipientInitial(name: string): string {
  const trimmed = name.trim();
  if (!trimmed) return 'M';
  return trimmed.charAt(0).toUpperCase();
}
