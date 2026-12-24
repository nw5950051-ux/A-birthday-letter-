import { getEnvelopeById, getPaperThemeById } from '../data/cardPresets';
import type { CardData } from '../types/card';
import { getRecipientInitial } from '../utils/cardCodec';
import { WaxSeal } from './WaxSeal';

interface EnvelopePreviewProps {
  card: CardData;
  /** 'sealed' shows closed flap + intact seal; 'opening' plays break/fold animation */
  stage?: 'sealed' | 'opening' | 'opened';
  interactive?: boolean;
  onOpen?: () => void;
}

/** Tactile folded stationery envelope with contrasting liner and breakable wax seal */
export function EnvelopePreview({
  card,
  stage = 'sealed',
  interactive = false,
  onOpen,
}: EnvelopePreviewProps) {
  const env = getEnvelopeById(card.envelopeId);
  const paper = getPaperThemeById(card.paperThemeId);
  const isOpen = stage === 'opening' || stage === 'opened';

  return (
    <div className="envelope-scene relative mx-auto w-full max-w-[490px] pt-10 pb-4 select-none">
      <div
        className="relative w-full aspect-[3/2] rounded-[4px] shadow-[0_28px_60px_-20px_rgba(31,20,18,0.38),0_4px_12px_rgba(31,20,18,0.08)]"
        style={{ backgroundColor: env.innerLinerBg }}
        data-testid="envelope-preview"
        data-stage={stage}
      >
        {/* Subtle liner gold pattern revealed when the flap lifts */}
        <div
          className="pointer-events-none absolute inset-0 rounded-[4px] opacity-25"
          style={{
            backgroundImage: `radial-gradient(${env.innerLinerAccent} 1px, transparent 1px)`,
            backgroundSize: '18px 18px',
          }}
          aria-hidden="true"
        />

        {/* Folded card peeking out when opening */}
        <div
          className="envelope-card-slip absolute inset-x-[6%] top-[6%] bottom-[6%] rounded-[3px] flex flex-col items-center justify-center px-6 text-center shadow-lg"
          style={{
            backgroundColor: paper.paperBg,
            color: paper.inkColor,
            border: `1px solid ${paper.borderColor}`,
            transform: isOpen ? 'translateY(-36%) scale(0.98)' : 'translateY(0%) scale(0.95)',
            opacity: isOpen ? 1 : 0.9,
            zIndex: isOpen ? 12 : 5,
          }}
        >
          <p className="font-sans text-[10px] tracking-[0.2em] uppercase" style={{ color: paper.mutedInk }}>
            {card.coverKicker || 'A birthday note'}
          </p>
          <p className="mt-2 font-serif text-[26px] leading-tight" style={{ color: paper.inkColor }}>
            {card.coverHeadline || 'Happy Birthday'}
          </p>
          <p className="mt-1 font-serif italic text-[17px]" style={{ color: paper.accentColor }}>
            for {card.recipientName || 'you'}
          </p>
        </div>

        {/* Left & right folded side flaps */}
        <div
          className="pointer-events-none absolute inset-0 z-10 rounded-[4px] overflow-hidden"
          aria-hidden="true"
        >
          <div
            className="absolute inset-0"
            style={{
              backgroundColor: env.bodyBg,
              clipPath: 'polygon(0 0, 52% 52%, 0 100%)',
              filter: 'brightness(0.97)',
            }}
          />
          <div
            className="absolute inset-0"
            style={{
              backgroundColor: env.bodyBg,
              clipPath: 'polygon(100% 0, 48% 52%, 100% 100%)',
              filter: 'brightness(0.95)',
            }}
          />
          {/* Bottom triangular front pocket */}
          <div
            className="absolute inset-0"
            style={{
              backgroundColor: env.bodyBg,
              clipPath: 'polygon(0 100%, 50% 42%, 100% 100%)',
              boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.22)',
            }}
          />
        </div>

        {/* Calligraphy recipient address subtly resting on lower pocket */}
        <div className="pointer-events-none absolute inset-x-0 bottom-[9%] z-20 px-8 text-center">
          <p
            className="font-sans text-[10px] tracking-[0.2em] uppercase opacity-75"
            style={{ color: env.mutedTextColor }}
          >
            Especially for
          </p>
          <p
            className="mt-1 font-serif italic text-[30px] sm:text-[34px] leading-none"
            style={{ color: env.textColor }}
          >
            {card.recipientName || 'My Favorite Person'}
          </p>
        </div>

        {/* Top hinged triangular flap */}
        <div
          className={`envelope-flap pointer-events-none absolute inset-x-0 top-0 h-[53%] ${isOpen ? 'is-open z-0' : 'z-20'}`}
          style={{
            backgroundColor: env.flapBg,
            clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
            filter: 'drop-shadow(0 6px 10px rgba(31,20,18,0.12))',
          }}
          aria-hidden="true"
        />

        {/* Hairline border around envelope body */}
        <div
          className="pointer-events-none absolute inset-0 z-20 rounded-[4px]"
          style={{ border: `1px solid ${env.borderColor}` }}
          aria-hidden="true"
        />

        {/* Interactive wax seal positioned right on the flap apex */}
        {interactive ? (
          <button
            type="button"
            onClick={onOpen}
            disabled={isOpen}
            aria-label={`Break wax seal and open birthday card for ${card.recipientName || 'your girlfriend'}`}
            className={`absolute left-1/2 top-[51%] -translate-x-1/2 -translate-y-1/2 z-30 rounded-full transition-transform duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9B2C3F] focus-visible:ring-offset-4 ${
              isOpen
                ? 'animate-seal-break pointer-events-none'
                : 'cursor-pointer hover:scale-105 active:scale-95'
            }`}
          >
            <WaxSeal
              color={card.waxSealColor}
              motif={card.waxSealMotif}
              initial={getRecipientInitial(card.recipientName)}
              size={82}
            />
          </button>
        ) : (
          <div className="pointer-events-none absolute left-1/2 top-[51%] -translate-x-1/2 -translate-y-1/2 z-30">
            <WaxSeal
              color={card.waxSealColor}
              motif={card.waxSealMotif}
              initial={getRecipientInitial(card.recipientName)}
              size={74}
            />
          </div>
        )}
      </div>

      {/* Subtle shadow on desk */}
      <div
        className="mx-auto mt-3 h-4 w-[86%] rounded-full bg-[#3A2B22]/10 blur-md"
        aria-hidden="true"
      />
    </div>
  );
}
