import { useEffect, useState } from 'react';
import { DEFAULT_CARD } from './data/cardPresets';
import type {
  CardData,
  CardViewMode,
  PlacedSticker,
  StickerSurface,
  StudioTab,
} from './types/card';
import {
  HASH_PREFIX,
  addSticker,
  bringStickerToFront,
  decodeCardFromHash,
  removeSticker,
  updateSticker,
} from './utils/cardCodec';
import { CardCoverFace } from './components/CardCoverFace';
import { CardInsideSpread } from './components/CardInsideSpread';
import { EnvelopePreview } from './components/EnvelopePreview';
import { RecipientView } from './components/RecipientView';
import { ShareModal } from './components/ShareModal';
import { StudioSidebar } from './components/StudioSidebar';

const DRAFT_STORAGE_KEY = 'keepsake-birthday-draft-v1';

const NAV_TABS: { id: StudioTab; label: string }[] = [
  { id: 'write', label: 'Write' },
  { id: 'cover', label: 'Cover' },
  { id: 'customize', label: 'Customize' },
  { id: 'envelope', label: 'Envelope' },
];

function loadSavedDraft(): CardData {
  try {
    const raw = window.localStorage.getItem(DRAFT_STORAGE_KEY);
    if (!raw) return DEFAULT_CARD;
    const parsed = JSON.parse(raw) as Partial<CardData>;
    if (!parsed || parsed.version !== 1) return DEFAULT_CARD;
    return {
      ...DEFAULT_CARD,
      ...parsed,
      stickers: Array.isArray(parsed.stickers) ? parsed.stickers : DEFAULT_CARD.stickers,
    };
  } catch {
    return DEFAULT_CARD;
  }
}

export default function App() {
  const [card, setCard] = useState<CardData>(() => loadSavedDraft());
  const [activeTab, setActiveTab] = useState<StudioTab>('customize');
  const [viewMode, setViewMode] = useState<CardViewMode>('inside');
  const [decorateSurface, setDecorateSurface] = useState<StickerSurface>('insideRight');
  const [selectedStickerId, setSelectedStickerId] = useState<string | null>(null);
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [previewingRecipient, setPreviewingRecipient] = useState(false);

  const [sharedCardState, setSharedCardState] = useState<
    | { mode: 'studio' }
    | { mode: 'recipient'; card: CardData }
    | { mode: 'error'; message: string }
  >(() => {
    const hash = window.location.hash;
    if (hash.startsWith(HASH_PREFIX)) {
      const result = decodeCardFromHash(hash);
      return result.ok
        ? { mode: 'recipient', card: result.card }
        : { mode: 'error', message: result.error };
    }
    return { mode: 'studio' };
  });

  // React to browser hash changes (e.g. navigating directly to a shared #card= link)
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash;
      if (hash.startsWith(HASH_PREFIX)) {
        const result = decodeCardFromHash(hash);
        setSharedCardState(
          result.ok
            ? { mode: 'recipient', card: result.card }
            : { mode: 'error', message: result.error }
        );
        setPreviewingRecipient(false);
      } else {
        setSharedCardState({ mode: 'studio' });
      }
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  // Save draft quietly in localStorage while editing
  useEffect(() => {
    if (sharedCardState.mode !== 'studio') return;
    try {
      window.localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(card));
    } catch {
      // Ignore storage quota errors (e.g., private browsing)
    }
  }, [card, sharedCardState.mode]);

  const handleUpdateCard = (patch: Partial<CardData>) => {
    setCard((prev) => ({ ...prev, ...patch }));
  };

  const handleAddSticker = (stickerId: string, surface: StickerSurface) => {
    setCard((prev) => {
      const nextStickers = addSticker(prev.stickers, stickerId, surface);
      const newest = nextStickers[nextStickers.length - 1];
      if (newest) {
        setSelectedStickerId(newest.instanceId);
      }
      return { ...prev, stickers: nextStickers };
    });
  };

  const handleUpdateSticker = (
    instanceId: string,
    patch: Partial<Pick<PlacedSticker, 'x' | 'y' | 'scale' | 'rotation'>>
  ) => {
    setCard((prev) => ({
      ...prev,
      stickers: updateSticker(prev.stickers, instanceId, patch),
    }));
  };

  const handleMoveSticker = (instanceId: string, x: number, y: number) => {
    handleUpdateSticker(instanceId, { x, y });
  };

  const handleRemoveSticker = (instanceId: string) => {
    setCard((prev) => ({
      ...prev,
      stickers: removeSticker(prev.stickers, instanceId),
    }));
    setSelectedStickerId((prev) => (prev === instanceId ? null : prev));
  };

  const handleBringToFront = (instanceId: string) => {
    setCard((prev) => ({
      ...prev,
      stickers: bringStickerToFront(prev.stickers, instanceId),
    }));
  };

  const handleClearStickers = () => {
    setCard((prev) => ({ ...prev, stickers: [] }));
  };

  const handleSelectNavTab = (tab: StudioTab) => {
    setActiveTab(tab);
    if (tab === 'cover') setViewMode('cover');
    if (tab === 'envelope') setViewMode('envelope');
    if (tab === 'customize' && viewMode === 'envelope') {
      setViewMode(decorateSurface === 'cover' ? 'cover' : 'inside');
    }
  };

  const handleExitToStudio = () => {
    window.history.replaceState(null, '', window.location.pathname + window.location.search);
    setSharedCardState({ mode: 'studio' });
    setPreviewingRecipient(false);
  };

  // Recipient error state for broken/truncated links
  if (sharedCardState.mode === 'error') {
    return (
      <div className="min-h-screen atelier-desk flex flex-col items-center justify-center px-6 text-center">
        <div className="max-w-[420px] rounded-[8px] border border-[#E1D7CA] bg-[#FBF9F6] p-8 shadow-[0_24px_56px_-20px_rgba(31,20,18,0.2)]">
          <p className="text-[11px] tracking-[0.18em] uppercase text-[#7D7268]">Keepsake</p>
          <h1 className="mt-3 font-serif text-[32px] leading-tight text-[#1F1D1B]">
            This card link couldn’t be opened
          </h1>
          <p className="mt-3 text-[14px] leading-relaxed text-[#6B615A]">
            {sharedCardState.message}
          </p>
          <button
            type="button"
            onClick={handleExitToStudio}
            className="mt-6 rounded-[6px] bg-[#9B2C3F] px-5 py-2.5 text-[14px] font-medium text-white hover:bg-[#822333] transition-colors cursor-pointer"
          >
            Create a Birthday Card
          </button>
        </div>
      </div>
    );
  }

  // Recipient opening experience (real shared link)
  if (sharedCardState.mode === 'recipient') {
    return (
      <RecipientView
        card={sharedCardState.card}
        onCreateOwn={handleExitToStudio}
      />
    );
  }

  // Live preview of recipient reveal from the studio
  if (previewingRecipient) {
    return (
      <RecipientView
        card={card}
        isPreview
        onExitPreview={() => setPreviewingRecipient(false)}
        onCreateOwn={handleExitToStudio}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FBF9F6] text-[#1F1D1B]">
      {/* Strict 3-zone Top Bar Contract */}
      <header className="sticky top-0 z-30 h-16 px-5 sm:px-8 border-b border-[#E6DDD2] bg-[#FBF9F6]/95 backdrop-blur-xs flex items-center justify-between gap-8">
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            setActiveTab('write');
          }}
          className="font-serif text-[25px] leading-none tracking-tight text-[#1F1D1B] whitespace-nowrap shrink-0"
        >
          Keepsake
        </a>

        <nav aria-label="Card editor sections" className="hidden md:flex items-center gap-7 text-[14px]">
          {NAV_TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => handleSelectNavTab(tab.id)}
                className={`py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer border-b-2 ${
                  isActive
                    ? 'border-[#9B2C3F] font-medium text-[#1F1D1B]'
                    : 'border-transparent text-[#6B615A] hover:text-[#1F1D1B]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={() => setShareModalOpen(true)}
            className="rounded-[6px] bg-[#9B2C3F] px-4 py-2 text-[13px] font-medium text-white hover:bg-[#822333] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9B2C3F] focus-visible:ring-offset-2"
          >
            Share Link
          </button>
        </div>
      </header>

      {/* Main Split Atelier Workspace */}
      <div className="flex-1 flex flex-col-reverse lg:flex-row min-h-[calc(100vh-4rem)]">
        {/* Left Control Rail */}
        <aside className="w-full lg:w-[390px] xl:w-[410px] shrink-0 border-t lg:border-t-0 lg:border-r border-[#E6DDD2] bg-[#FBF9F6] lg:h-[calc(100vh-4rem)] lg:sticky lg:top-16 flex flex-col">
          {/* Mobile section tabs */}
          <nav
            aria-label="Card editor sections mobile"
            className="flex md:hidden items-center border-b border-[#E6DDD2] bg-[#FBF9F6] px-2"
          >
            {NAV_TABS.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleSelectNavTab(tab.id)}
                  className={`flex-1 py-3 text-[13px] whitespace-nowrap border-b-2 transition-colors ${
                    isActive
                      ? 'border-[#9B2C3F] font-medium text-[#1F1D1B]'
                      : 'border-transparent text-[#6B615A]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>

          <StudioSidebar
            activeTab={activeTab}
            card={card}
            viewMode={viewMode}
            selectedStickerId={selectedStickerId}
            decorateSurface={decorateSurface}
            onChangeDecorateSurface={setDecorateSurface}
            onUpdateCard={handleUpdateCard}
            onAddSticker={handleAddSticker}
            onUpdateSticker={handleUpdateSticker}
            onRemoveSticker={handleRemoveSticker}
            onBringToFront={handleBringToFront}
            onClearStickers={handleClearStickers}
            onSelectSticker={setSelectedStickerId}
            onRequestViewMode={setViewMode}
          />
        </aside>

        {/* Right Live Drafting Canvas */}
        <main className="flex-1 atelier-desk flex flex-col">
          {/* Quiet canvas toolbar */}
          <div className="px-4 sm:px-8 pt-4 sm:pt-5 pb-2.5 flex items-center justify-between gap-2">
            <div
              className="flex items-center gap-1 p-1 rounded-[7px] bg-[#E5DED4]/80"
              role="group"
              aria-label="Card preview view"
            >
              {(
                [
                  { id: 'cover', label: 'Front Cover', short: 'Cover' },
                  { id: 'inside', label: 'Inside Spread', short: 'Inside' },
                  { id: 'envelope', label: 'Envelope', short: 'Envelope' },
                ] as { id: CardViewMode; label: string; short: string }[]
              ).map((mode) => (
                <button
                  key={mode.id}
                  type="button"
                  aria-pressed={viewMode === mode.id}
                  onClick={() => setViewMode(mode.id)}
                  className={`px-2.5 sm:px-3.5 py-1.5 text-[12px] sm:text-[13px] font-medium rounded-[5px] transition-colors whitespace-nowrap cursor-pointer ${
                    viewMode === mode.id
                      ? 'bg-white text-[#1F1D1B] shadow-xs'
                      : 'text-[#62574E] hover:text-[#1F1D1B]'
                  }`}
                >
                  <span className="hidden sm:inline">{mode.label}</span>
                  <span className="sm:hidden">{mode.short}</span>
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setPreviewingRecipient(true)}
              className="text-[12px] sm:text-[13px] text-[#8F2436] font-medium hover:underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span className="hidden sm:inline">Preview Opening</span>
              <span className="sm:hidden">Preview</span>
            </button>
          </div>

          {/* Centered live card artwork stage */}
          <div className="flex-1 px-5 py-6 sm:px-10 sm:py-10 flex flex-col items-center justify-center">
            {viewMode === 'cover' && (
              <CardCoverFace
                card={card}
                editable
                selectedStickerId={selectedStickerId}
                onSelectSticker={(id) => {
                  setSelectedStickerId(id);
                  if (id) {
                    setActiveTab('customize');
                    setDecorateSurface('cover');
                  }
                }}
                onMoveSticker={handleMoveSticker}
              />
            )}

            {viewMode === 'inside' && (
              <CardInsideSpread
                card={card}
                editable
                selectedStickerId={selectedStickerId}
                onSelectSticker={(id) => {
                  setSelectedStickerId(id);
                  if (id) {
                    const found = card.stickers.find((s) => s.instanceId === id);
                    if (found) setDecorateSurface(found.surface);
                    setActiveTab('customize');
                  }
                }}
                onMoveSticker={handleMoveSticker}
              />
            )}

            {viewMode === 'envelope' && (
              <div className="w-full max-w-[520px] flex flex-col items-center">
                <EnvelopePreview
                  card={card}
                  stage="sealed"
                  interactive
                  onOpen={() => setPreviewingRecipient(true)}
                />
                <p className="mt-2 text-[13px] text-[#6B615A]">
                  Click the wax seal to preview how your girlfriend opens it.
                </p>
              </div>
            )}

            {/* Quiet unboxed status caption below canvas */}
            <p className="mt-6 text-[12px] text-[#756A60] text-center">
              {viewMode === 'envelope'
                ? `Addressed to ${card.recipientName || 'your girlfriend'}`
                : 'Drag any sticker directly on the card to arrange'}
              {' · '}
              Auto-saved locally
            </p>
          </div>
        </main>
      </div>

      <ShareModal
        open={shareModalOpen}
        card={card}
        onClose={() => setShareModalOpen(false)}
        onOpenRecipientPreview={() => {
          setShareModalOpen(false);
          setPreviewingRecipient(true);
        }}
      />
    </div>
  );
}
