import { useRef } from 'react';
import type { PlacedSticker, StickerSurface } from '../types/card';
import { getStickerLabel, isValidStickerId } from '../utils/cardCodec';
import { StickerArt } from './StickerArt';

interface StickerLayerProps {
  stickers: PlacedSticker[];
  surface: StickerSurface;
  editable?: boolean;
  selectedStickerId?: string | null;
  onSelectSticker?: (instanceId: string | null) => void;
  onMoveSticker?: (instanceId: string, x: number, y: number) => void;
}

/** Positioned sticker layer supporting pointer dragging in studio edit mode */
export function StickerLayer({
  stickers,
  surface,
  editable = false,
  selectedStickerId = null,
  onSelectSticker,
  onMoveSticker,
}: StickerLayerProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef<{
    id: string;
    pointerId: number;
    offsetX: number;
    offsetY: number;
  } | null>(null);

  const surfaceStickers = stickers
    .filter((s) => s.surface === surface)
    .sort((a, b) => a.zIndex - b.zIndex);

  const handlePointerDown = (
    e: React.PointerEvent<HTMLButtonElement>,
    sticker: PlacedSticker
  ) => {
    if (!editable) return;
    e.stopPropagation();
    const container = containerRef.current;
    if (!container) return;

    const rect = container.getBoundingClientRect();
    const pointerXPct = ((e.clientX - rect.left) / rect.width) * 100;
    const pointerYPct = ((e.clientY - rect.top) / rect.height) * 100;

    draggingRef.current = {
      id: sticker.instanceId,
      pointerId: e.pointerId,
      offsetX: pointerXPct - sticker.x,
      offsetY: pointerYPct - sticker.y,
    };

    e.currentTarget.setPointerCapture(e.pointerId);
    onSelectSticker?.(sticker.instanceId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const drag = draggingRef.current;
    const container = containerRef.current;
    if (!drag || !container || drag.pointerId !== e.pointerId) return;
    e.stopPropagation();

    const rect = container.getBoundingClientRect();
    const nextX = ((e.clientX - rect.left) / rect.width) * 100 - drag.offsetX;
    const nextY = ((e.clientY - rect.top) / rect.height) * 100 - drag.offsetY;
    onMoveSticker?.(drag.id, nextX, nextY);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    const drag = draggingRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    draggingRef.current = null;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore if capture was already released by the browser
    }
  };

  return (
    <div
      ref={containerRef}
      className="pointer-events-none absolute inset-0 overflow-hidden"
      data-testid={`sticker-layer-${surface}`}
    >
      {surfaceStickers.map((sticker) => {
        if (!isValidStickerId(sticker.stickerId)) return null;
        const label = getStickerLabel(sticker.stickerId);
        const isSelected = editable && selectedStickerId === sticker.instanceId;

        if (!editable) {
          return (
            <div
              key={sticker.instanceId}
              style={{
                left: `${sticker.x}%`,
                top: `${sticker.y}%`,
                zIndex: sticker.zIndex,
                transform: `translate(-50%, -50%) scale(${sticker.scale}) rotate(${sticker.rotation}deg)`,
              }}
              className="pointer-events-none absolute drop-shadow-[0_3px_6px_rgba(31,20,18,0.16)]"
            >
              <StickerArt stickerId={sticker.stickerId} className="w-16 h-16 sm:w-18 sm:h-18" />
            </div>
          );
        }

        return (
          <button
            key={sticker.instanceId}
            type="button"
            aria-label={`${label} (drag to reposition)`}
            aria-pressed={isSelected}
            onPointerDown={(e) => handlePointerDown(e, sticker)}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onClick={(e) => {
              e.stopPropagation();
              onSelectSticker?.(sticker.instanceId);
            }}
            style={{
              left: `${sticker.x}%`,
              top: `${sticker.y}%`,
              zIndex: sticker.zIndex,
              transform: `translate(-50%, -50%) scale(${sticker.scale}) rotate(${sticker.rotation}deg)`,
              touchAction: 'none',
            }}
            className={`pointer-events-auto absolute cursor-grab rounded-lg p-1 transition-shadow active:cursor-grabbing focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9B2C3F] ${
              isSelected
                ? 'ring-2 ring-[#9B2C3F] ring-offset-2 ring-offset-white/60 bg-white/30'
                : 'hover:ring-1 hover:ring-[#9B2C3F]/50'
            }`}
          >
            <StickerArt
              stickerId={sticker.stickerId}
              className="w-14 h-14 sm:w-16 sm:h-16 drop-shadow-[0_3px_6px_rgba(31,20,18,0.16)]"
            />
          </button>
        );
      })}
    </div>
  );
}
