import { useEffect, useState } from 'react';
import { BookOpen, RotateCcw } from 'lucide-react';
import type { CardData } from '../types/card';
import { CardCoverFace } from './CardCoverFace';
import { CardInsideSpread } from './CardInsideSpread';
import { ConfettiCanvas } from './ConfettiCanvas';
import { EnvelopePreview } from './EnvelopePreview';

type RevealPhase = 'sealed' | 'opening' | 'cover' | 'inside';

interface RecipientViewProps {
  card: CardData;
  isPreview?: boolean;
  onExitPreview?: () => void;
  onCreateOwn: () => void;
}

/** Full-viewport sunlit linen reveal destination opened by the recipient link */
export function RecipientView({
  card,
  isPreview = false,
  onExitPreview,
  onCreateOwn,
}: RecipientViewProps) {
  const [phase, setPhase] = useState<RevealPhase>('sealed');
  const [burstKey, setBurstKey] = useState(0);

  useEffect(() => {
    if (phase !== 'opening') return;
    const timer = window.setTimeout(() => {
      setPhase('cover');
    }, 1150);
    return () => window.clearTimeout(timer);
  }, [phase]);

  const handleBreakSeal = () => {
    if (phase !== 'sealed') return;
    setPhase('opening');
    setBurstKey((k) => k + 1);
  };

  const handleOpenInside = () => {
    setPhase('inside');
    setBurstKey((k) => k + 1);
  };

  const handleReplay = () => {
    setPhase('sealed');
  };

  return (
    <div className="min-h-screen atelier-desk flex flex-col">
      <ConfettiCanvas style={card.confettiStyle} triggerKey={burstKey} />

      {/* Quiet minimal header bar */}
      <header className="w-full max-w-[1160px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-6">
        <span className="font-serif text-[24px] tracking-tight text-[#1F1D1B] whitespace-nowrap shrink-0">
          Keepsake
        </span>

        <div className="flex items-center gap-4 text-[13px]">
          {isPreview && onExitPreview ? (
            <button
              type="button"
              onClick={onExitPreview}
              className="text-[#6B615A] hover:text-[#1F1D1B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Back to Editor
            </button>
          ) : (
            <button
              type="button"
              onClick={onCreateOwn}
              className="text-[#6B615A] hover:text-[#1F1D1B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Make Your Own
            </button>
          )}
        </div>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center px-5 py-8 sm:px-8 sm:py-12">
        {(phase === 'sealed' || phase === 'opening') && (
          <div className="w-full max-w-[540px] flex flex-col items-center text-center animate-card-reveal">
            <p className="text-[12px] tracking-[0.18em] uppercase text-[#75665B]">
              A birthday card for {card.recipientName || 'you'}
            </p>
            <h1
              className="mt-2 font-serif text-[34px] sm:text-[42px] leading-[1.08] text-[#1F1D1B]"
              style={{ textWrap: 'balance' }}
            >
              {phase === 'sealed'
                ? 'Break the wax seal to open'
                : 'Opening your note…'}
            </h1>

            <div className="mt-6 w-full">
              <EnvelopePreview
                card={card}
                stage={phase === 'opening' ? 'opening' : 'sealed'}
                interactive
                onOpen={handleBreakSeal}
              />
            </div>

            {phase === 'sealed' && (
              <button
                type="button"
                onClick={handleBreakSeal}
                className="mt-6 rounded-[6px] bg-[#9B2C3F] px-6 py-3 text-[14px] font-medium text-white shadow-sm hover:bg-[#822333] transition-colors cursor-pointer"
              >
                Open Card
              </button>
            )}
          </div>
        )}

        {phase === 'cover' && (
          <div className="w-full max-w-[460px] flex flex-col items-center animate-card-reveal">
            <CardCoverFace card={card} editable={false} />
            <div className="mt-7 flex flex-wrap items-center justify-center gap-4">
              <button
                type="button"
                onClick={handleOpenInside}
                className="inline-flex items-center gap-2 rounded-[6px] bg-[#9B2C3F] px-6 py-2.5 text-[14px] font-medium text-white hover:bg-[#822333] transition-colors cursor-pointer"
              >
                <BookOpen className="h-4 w-4" />
                Read Inside
              </button>
              <button
                type="button"
                onClick={handleReplay}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-[13px] text-[#5A5047] hover:text-[#1F1D1B] transition-colors cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Replay Envelope
              </button>
            </div>
          </div>
        )}

        {phase === 'inside' && (
          <div className="w-full max-w-[860px] flex flex-col items-center animate-card-reveal">
            <CardInsideSpread card={card} editable={false} />
            <div className="mt-7 flex flex-wrap items-center justify-center gap-5 text-[13px]">
              <button
                type="button"
                onClick={() => setPhase('cover')}
                className="rounded-[6px] border border-[#D4C9BC] bg-white px-4 py-2 font-medium text-[#1F1D1B] hover:border-[#9B2C3F] transition-colors cursor-pointer"
              >
                View Front Cover
              </button>
              <button
                type="button"
                onClick={handleReplay}
                className="inline-flex items-center gap-1.5 text-[#5A5047] hover:text-[#1F1D1B] transition-colors cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Replay Envelope
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
