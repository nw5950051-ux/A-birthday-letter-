import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_CARD } from '../data/cardPresets';
import {
  addSticker,
  bringStickerToFront,
  buildShareUrl,
  countWords,
  decodeCardFromHash,
  encodeCardToHash,
  estimateLinkLength,
  getRecipientInitial,
  removeSticker,
  updateSticker,
  validateCardForShare,
} from './cardCodec';

test('round-trips card data with unicode text and emojis accurately', () => {
  const original = {
    ...DEFAULT_CARD,
    recipientName: 'Elodie ♥',
    senderName: 'Daniel',
    coverHeadline: 'Joyeux Anniversaire, Chérie',
    message: 'Here is to Paris mornings, café au lait & 100 more birthdays! 🎂✨',
    polaroidCaption: 'autumn in Montréal',
    stickers: [
      {
        instanceId: 's1',
        stickerId: 'rose_sprig',
        surface: 'cover' as const,
        x: 24.4,
        y: 78.6,
        scale: 1.2,
        rotation: -18,
        zIndex: 3,
      },
    ],
  };

  const hash = encodeCardToHash(original);
  assert.ok(hash.startsWith('#card='));

  const decoded = decodeCardFromHash(hash);
  assert.equal(decoded.ok, true);
  if (decoded.ok) {
    assert.equal(decoded.card.recipientName, original.recipientName);
    assert.equal(decoded.card.coverHeadline, original.coverHeadline);
    assert.equal(decoded.card.message, original.message);
    assert.equal(decoded.card.polaroidCaption, original.polaroidCaption);
    assert.equal(decoded.card.stickers.length, 1);
    assert.equal(decoded.card.stickers[0].stickerId, 'rose_sprig');
    assert.equal(decoded.card.stickers[0].surface, 'cover');
    assert.equal(decoded.card.stickers[0].rotation, -18);
  }
});

test('handles malformed or truncated share hashes gracefully', () => {
  assert.equal(decodeCardFromHash('').ok, false);
  assert.equal(decodeCardFromHash('#other=123').ok, false);
  assert.equal(decodeCardFromHash('#card=').ok, false);
  assert.equal(decodeCardFromHash('#card=%%%not-base64%%%').ok, false);
});

test('strips invalid sticker IDs and clamps coordinates when decoding', () => {
  const crafted = {
    ...DEFAULT_CARD,
    stickers: [
      {
        instanceId: 'a',
        stickerId: 'pressed_daisy',
        surface: 'insideRight' as const,
        x: 200,
        y: -50,
        scale: 5,
        rotation: 90,
        zIndex: 1,
      },
    ],
  };
  const decoded = decodeCardFromHash(encodeCardToHash(crafted));
  assert.equal(decoded.ok, true);
  if (decoded.ok) {
    const stk = decoded.card.stickers[0];
    assert.equal(stk.x, 95);
    assert.equal(stk.y, 5);
    assert.equal(stk.scale, 1.8);
    assert.equal(stk.rotation, 45);
  }
});

test('buildShareUrl strips existing query and hash segments', () => {
  const url = buildShareUrl('https://keepsake.example/app?foo=bar#old', DEFAULT_CARD);
  assert.ok(url.startsWith('https://keepsake.example/app#card='));
  assert.ok(!url.includes('foo=bar'));
  assert.ok(!url.includes('#old'));
});

test('validateCardForShare flags empty required fields clearly', () => {
  assert.deepEqual(validateCardForShare(DEFAULT_CARD), []);

  const errors = validateCardForShare({
    ...DEFAULT_CARD,
    recipientName: '   ',
    message: '',
    senderName: '',
  });
  assert.equal(errors.length, 3);
});

test('sticker helpers add, update, bring to front, and remove immutably', () => {
  const added = addSticker([], 'rose_sprig', 'cover', 50, 50);
  assert.equal(added.length, 1);

  const id1 = added[0].instanceId;
  const added2 = addSticker(added, 'heart_stamp', 'insideRight', 40, 40);
  assert.equal(added2.length, 2);

  const updated = updateSticker(added2, id1, { x: 120, scale: 0.2, rotation: -60 });
  const target = updated.find((s) => s.instanceId === id1)!;
  assert.equal(target.x, 95);
  assert.equal(target.scale, 0.5);
  assert.equal(target.rotation, -45);

  const fronted = bringStickerToFront(updated, id1);
  const f1 = fronted.find((s) => s.instanceId === id1)!;
  const f2 = fronted.find((s) => s.instanceId !== id1)!;
  assert.ok(f1.zIndex > f2.zIndex);

  const removed = removeSticker(fronted, id1);
  assert.equal(removed.length, 1);
  assert.equal(removed[0].stickerId, 'heart_stamp');
});

test('countWords, estimateLinkLength, and getRecipientInitial behave accurately', () => {
  assert.equal(countWords(''), 0);
  assert.equal(countWords('  Happy   birthday love  '), 3);
  assert.equal(estimateLinkLength(DEFAULT_CARD).status, 'short');
  assert.equal(getRecipientInitial('  maya'), 'M');
  assert.equal(getRecipientInitial(''), 'M');
});

test('round-trips custom background colors, new fonts, and emoji stickers in share hash', () => {
  const withCustom = {
    ...DEFAULT_CARD,
    letterFont: 'cursive' as const,
    customBgColor: '#1B2538',
    stickers: addSticker(DEFAULT_CARD.stickers, 'emoji:🎀', 'insideRight'),
  };
  const decoded = decodeCardFromHash(encodeCardToHash(withCustom));
  assert.equal(decoded.ok, true);
  if (decoded.ok) {
    assert.equal(decoded.card.letterFont, 'cursive');
    assert.equal(decoded.card.customBgColor, '#1B2538');
    assert.ok(decoded.card.stickers.some((s) => s.stickerId === 'emoji:🎀'));
  }
});

test('computes readable dark/light ink contrast for custom card backgrounds', async () => {
  const { getContrastInkForBg, isValidStickerId, getEmojiFromStickerId, getStickerLabel } =
    await import('./cardCodec');

  assert.equal(getContrastInkForBg('#1B2538').isDark, true);
  assert.equal(getContrastInkForBg('#FBECEF').isDark, false);
  assert.equal(isValidStickerId('emoji:🎂'), true);
  assert.equal(isValidStickerId('emoji:<script>'), false);
  assert.equal(getEmojiFromStickerId('emoji:🎀'), '🎀');
  assert.equal(getStickerLabel('emoji:🎂'), 'Birthday Cake emoji');
});
