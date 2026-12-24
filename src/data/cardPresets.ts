import type {
  BackgroundSwatch,
  CardData,
  CoverOption,
  EmojiDef,
  EnvelopePalette,
  FontOption,
  MessagePrompt,
  PaperTheme,
  StickerDef,
  WaxSealMotif,
} from '../types/card';

export const COVER_OPTIONS: CoverOption[] = [
  {
    id: 'wildflowers',
    name: 'Garden Roses',
    subtitle: 'Blush blooms & silk ribbon',
    imageUrl: '/src/assets/images/cover_wildflowers_1798110126848.jpg',
    tone: 'dark',
    fallbackGradient: 'linear-gradient(160deg, #E8DCD4 0%, #D4BDB2 100%)',
  },
  {
    id: 'candlelight',
    name: 'Candlelight Cake',
    subtitle: 'Strawberry cream & taper glow',
    imageUrl: '/src/assets/images/cover_candlelight_1798110125379.jpg',
    tone: 'light',
    fallbackGradient: 'linear-gradient(160deg, #3D3129 0%, #1F1814 100%)',
  },
  {
    id: 'blossoms',
    name: 'Morning Blossoms',
    subtitle: 'Cherry stems in window light',
    imageUrl: '/src/assets/images/cover_blossoms_1798110127113.jpg',
    tone: 'dark',
    fallbackGradient: 'linear-gradient(160deg, #EFE7E2 0%, #DECBC6 100%)',
  },
  {
    id: 'midnight',
    name: 'Midnight Stars',
    subtitle: 'Indigo gouache & gold moon',
    imageUrl: '/src/assets/images/cover_midnight_stars_1798110126788.jpg',
    tone: 'light',
    fallbackGradient: 'linear-gradient(160deg, #1B2942 0%, #0F1726 100%)',
  },
  {
    id: 'meadow',
    name: 'Golden Meadow',
    subtitle: 'Sunlit figs & summer garden',
    imageUrl: '/src/assets/images/cover_golden_meadow_1798110127999.jpg',
    tone: 'light',
    fallbackGradient: 'linear-gradient(160deg, #4E5B45 0%, #2C3527 100%)',
  },
  {
    id: 'letterpress',
    name: 'Pure Letterpress',
    subtitle: 'Minimal cotton typography',
    imageUrl: null,
    tone: 'dark',
    fallbackGradient: 'linear-gradient(180deg, #FBF8F3 0%, #F1EAE0 100%)',
  },
];

export const PAPER_THEMES: PaperTheme[] = [
  {
    id: 'ivory',
    name: 'Cotton Ivory',
    paperBg: '#FCF9F4',
    panelBg: '#F4EFE7',
    inkColor: '#231F1D',
    mutedInk: '#6B615A',
    accentColor: '#9B2C3F',
    borderColor: '#E1D7CA',
    polaroidBg: '#FFFFFF',
  },
  {
    id: 'blush',
    name: 'Petal Blush',
    paperBg: '#FBF2F3',
    panelBg: '#F4E5E7',
    inkColor: '#2E1E22',
    mutedInk: '#785A62',
    accentColor: '#8E2942',
    borderColor: '#E5CFD3',
    polaroidBg: '#FFFDFD',
  },
  {
    id: 'sage',
    name: 'Botanical Sage',
    paperBg: '#F4F6F2',
    panelBg: '#E7ECE4',
    inkColor: '#1E2922',
    mutedInk: '#55655A',
    accentColor: '#2F523D',
    borderColor: '#CFD8CA',
    polaroidBg: '#FFFFFF',
  },
  {
    id: 'linen',
    name: 'Warm Parchment',
    paperBg: '#F6EFE3',
    panelBg: '#ECE2D1',
    inkColor: '#2A221A',
    mutedInk: '#6D5C4B',
    accentColor: '#8C4327',
    borderColor: '#D8C9B4',
    polaroidBg: '#FFFDF9',
  },
  {
    id: 'midnight',
    name: 'Evening Navy',
    paperBg: '#172030',
    panelBg: '#1F2A3F',
    inkColor: '#F4EFE6',
    mutedInk: '#B5BAC7',
    accentColor: '#D4B06A',
    borderColor: '#2E3C56',
    polaroidBg: '#FAF7F0',
  },
];

export const ENVELOPE_PALETTES: EnvelopePalette[] = [
  {
    id: 'rosewood',
    name: 'Antique Rose',
    bodyBg: '#EBD7D5',
    flapBg: '#E3C9C7',
    innerLinerBg: '#8D2F40',
    innerLinerAccent: '#D9B69E',
    textColor: '#3A1F23',
    mutedTextColor: '#754C52',
    borderColor: '#D4B8B5',
  },
  {
    id: 'ivory',
    name: 'French Linen',
    bodyBg: '#EFE9DF',
    flapBg: '#E5DDD0',
    innerLinerBg: '#3B4A3F',
    innerLinerAccent: '#D6C4A6',
    textColor: '#2A241E',
    mutedTextColor: '#6D6257',
    borderColor: '#D6CCBE',
  },
  {
    id: 'sage',
    name: 'Eucalyptus',
    bodyBg: '#DCE3DA',
    flapBg: '#CFD8CC',
    innerLinerBg: '#2F4638',
    innerLinerAccent: '#D9CEB8',
    textColor: '#1E2C23',
    mutedTextColor: '#506457',
    borderColor: '#BFCABA',
  },
  {
    id: 'navy',
    name: 'Twilight Ink',
    bodyBg: '#1F2B40',
    flapBg: '#26344C',
    innerLinerBg: '#121A28',
    innerLinerAccent: '#D4B06A',
    textColor: '#F5EFE3',
    mutedTextColor: '#AEB7C8',
    borderColor: '#334463',
  },
  {
    id: 'kraft',
    name: 'Honey Kraft',
    bodyBg: '#DFCCB6',
    flapBg: '#D4BEA5',
    innerLinerBg: '#6B3E2E',
    innerLinerAccent: '#E8D5BC',
    textColor: '#312318',
    mutedTextColor: '#6D523E',
    borderColor: '#C5AF96',
  },
];

export const WAX_SEAL_COLORS = [
  { id: 'crimson', label: 'Oxblood Red', hex: '#8F2436' },
  { id: 'rose', label: 'Dusty Rose', hex: '#B36A75' },
  { id: 'gold', label: 'Antique Gold', hex: '#B89242' },
  { id: 'forest', label: 'Forest Pine', hex: '#2F4B3C' },
  { id: 'plum', label: 'Vintage Plum', hex: '#5D3750' },
  { id: 'ivory', label: 'Pearl Wax', hex: '#D8CFC2' },
] as const;

export const WAX_SEAL_MOTIFS: { id: WaxSealMotif; label: string }[] = [
  { id: 'heart', label: 'Heart' },
  { id: 'rose', label: 'Bloom' },
  { id: 'star', label: 'Star' },
  { id: 'leaf', label: 'Olive Leaf' },
  { id: 'crown', label: 'Crown' },
  { id: 'initial', label: 'Initial' },
];

export const FONT_OPTIONS: FontOption[] = [
  {
    id: 'serif',
    label: 'Editorial Serif',
    sample: 'Happy Birthday',
    previewClass: 'font-serif text-[20px]',
  },
  {
    id: 'playfair',
    label: 'Classic Romance',
    sample: 'Happy Birthday',
    previewClass: 'font-[Playfair_Display,Georgia,serif] italic text-[17px]',
  },
  {
    id: 'handwritten',
    label: 'Handwritten',
    sample: 'Happy Birthday',
    previewClass: 'font-[Caveat,cursive] text-[24px] leading-none',
  },
  {
    id: 'cursive',
    label: 'Love Script',
    sample: 'Happy Birthday',
    previewClass: 'font-[Dancing_Script,cursive] text-[21px] leading-none',
  },
  {
    id: 'sans',
    label: 'Modern Clean',
    sample: 'Happy Birthday',
    previewClass: 'font-sans text-[15px] font-medium',
  },
];

export const BACKGROUND_SWATCHES: BackgroundSwatch[] = [
  { id: 'ivory', label: 'Cotton Ivory', hex: '#FCF9F4' },
  { id: 'blush', label: 'Petal Blush', hex: '#FBECEF' },
  { id: 'peach', label: 'Peach Cream', hex: '#FCEEE6' },
  { id: 'butter', label: 'Soft Butter', hex: '#FBF6E2' },
  { id: 'sage', label: 'Botanical Sage', hex: '#EDF3EC' },
  { id: 'sky', label: 'Powder Sky', hex: '#EAF1F7' },
  { id: 'lavender', label: 'Lavender Mist', hex: '#F1ECF6' },
  { id: 'rose', label: 'Dusty Rose', hex: '#E8CDD1' },
  { id: 'navy', label: 'Evening Navy', hex: '#1B2538' },
  { id: 'forest', label: 'Deep Pine', hex: '#1E3329' },
];

export const EMOJI_CATALOG: EmojiDef[] = [
  { emoji: '🎂', label: 'Birthday Cake' },
  { emoji: '🎀', label: 'Ribbon Bow' },
  { emoji: '💕', label: 'Two Hearts' },
  { emoji: '💖', label: 'Sparkling Heart' },
  { emoji: '🌹', label: 'Rose' },
  { emoji: '🌷', label: 'Tulip' },
  { emoji: '✨', label: 'Sparkles' },
  { emoji: '🥂', label: 'Celebration Glasses' },
  { emoji: '🍓', label: 'Strawberry' },
  { emoji: '🍰', label: 'Cake Slice' },
  { emoji: '🧸', label: 'Teddy Bear' },
  { emoji: '💌', label: 'Love Letter' },
  { emoji: '🦋', label: 'Butterfly' },
  { emoji: '🌙', label: 'Crescent Moon' },
  { emoji: '🕯️', label: 'Candle' },
  { emoji: '🎉', label: 'Confetti Popper' },
  { emoji: '🎈', label: 'Balloon' },
  { emoji: '☁️', label: 'Soft Cloud' },
  { emoji: '💫', label: 'Dizzy Star' },
  { emoji: '🫶', label: 'Heart Hands' },
];

export const STICKER_CATALOG: StickerDef[] = [
  { id: 'rose_sprig', label: 'Rose Sprig', category: 'Botanical', defaultScale: 1.05 },
  { id: 'pressed_daisy', label: 'Pressed Daisy', category: 'Botanical', defaultScale: 0.95 },
  { id: 'eucalyptus', label: 'Eucalyptus', category: 'Botanical', defaultScale: 1.0 },
  { id: 'lavender', label: 'Lavender', category: 'Botanical', defaultScale: 1.0 },
  { id: 'heart_stamp', label: 'Heart Stamp', category: 'Keepsake', defaultScale: 0.9 },
  { id: 'satin_bow', label: 'Satin Bow', category: 'Keepsake', defaultScale: 1.0 },
  { id: 'washi_tape', label: 'Washi Tape', category: 'Keepsake', defaultScale: 1.1 },
  { id: 'postage_stamp', label: 'Air Mail Stamp', category: 'Keepsake', defaultScale: 1.0 },
  { id: 'xoxo_stamp', label: 'XOXO Seal', category: 'Keepsake', defaultScale: 0.95 },
  { id: 'butterfly', label: 'Butterfly', category: 'Keepsake', defaultScale: 0.9 },
  { id: 'birthday_cake', label: 'Taper Cake', category: 'Celebration', defaultScale: 1.0 },
  { id: 'champagne', label: 'Coupes', category: 'Celebration', defaultScale: 1.0 },
  { id: 'gold_stars', label: 'Gold Stars', category: 'Celebration', defaultScale: 0.95 },
  { id: 'crescent_moon', label: 'Crescent Moon', category: 'Celebration', defaultScale: 0.95 },
];

export const MESSAGE_PROMPTS: MessagePrompt[] = [
  {
    id: 'romantic',
    label: 'Warm & Romantic',
    headline: 'Happy Birthday, My Love',
    salutation: 'My dearest Maya,',
    body: 'Every ordinary day turns quietly extraordinary just because you are in it. Thank you for your laugh, the warmth you bring into every room, and the way you make even our slowest Sunday mornings feel like a favorite memory.\n\nI hope this new year brings you slow sunlit mornings, adventures worth remembering, and every quiet joy you deserve.',
    closing: 'Always yours,',
  },
  {
    id: 'playful',
    label: 'Sweet & Playful',
    headline: 'To My Favorite Person',
    salutation: 'Hey birthday girl,',
    body: 'Congratulations on another trip around the sun looking effortlessly wonderful. Here is to iced coffees we definitely did not need, late-night drives with your playlist, and laughing until we forget what started the joke.\n\nTonight is all about cake, candlelight, and celebrating the best person I know.',
    closing: 'All my love (and the last slice),',
  },
  {
    id: 'poetic',
    label: 'Quiet & Poetic',
    headline: 'For Another Golden Year',
    salutation: 'Dearest love,',
    body: 'If I could keep a single season in a jar, it would be every evening we have spent talking past midnight. You carry so much grace, curiosity, and kindness in everything you do.\n\nMay the year ahead be gentle, bright, and full of moments that feel just like home.',
    closing: 'With all my heart,',
  },
];

export const DEFAULT_CARD: CardData = {
  version: 1,
  recipientName: 'Maya',
  senderName: 'Daniel',
  occasionDate: 'December 24, 2026',
  coverKicker: 'A birthday note for you',
  coverHeadline: 'Happy Birthday, My Love',
  salutation: 'My dearest Maya,',
  message:
    'Every ordinary day turns quietly extraordinary just because you are in it. Thank you for your laugh, the warmth you bring into every room, and the way you make even our slowest Sunday mornings feel like a favorite memory.\n\nI hope this new year brings you slow sunlit mornings, adventures worth remembering, and every quiet joy you deserve.',
  closing: 'Always yours,',
  polaroidCaption: 'my favorite person, then & now',
  coverId: 'wildflowers',
  customPhotoDataUrl: null,
  showCustomPhotoOnCover: false,
  paperThemeId: 'ivory',
  customBgColor: null,
  envelopeId: 'rosewood',
  waxSealMotif: 'heart',
  waxSealColor: '#8F2436',
  letterFont: 'serif',
  confettiStyle: 'petals',
  stickers: [
    {
      instanceId: 'stk_init_1',
      stickerId: 'pressed_daisy',
      surface: 'insideLeft',
      x: 19,
      y: 19,
      scale: 0.95,
      rotation: -14,
      zIndex: 1,
    },
    {
      instanceId: 'stk_init_2',
      stickerId: 'heart_stamp',
      surface: 'insideRight',
      x: 84,
      y: 84,
      scale: 0.85,
      rotation: 8,
      zIndex: 2,
    },
  ],
};

export function getCoverById(id: string): CoverOption {
  return COVER_OPTIONS.find((c) => c.id === id) ?? COVER_OPTIONS[0];
}

export function getPaperThemeById(id: string): PaperTheme {
  return PAPER_THEMES.find((t) => t.id === id) ?? PAPER_THEMES[0];
}

export function getEnvelopeById(id: string): EnvelopePalette {
  return ENVELOPE_PALETTES.find((e) => e.id === id) ?? ENVELOPE_PALETTES[0];
}

export function getStickerDef(id: string): StickerDef | undefined {
  return STICKER_CATALOG.find((s) => s.id === id);
}
