import { useEffect, useRef } from 'react';
import type { ConfettiStyle } from '../types/card';

interface ConfettiCanvasProps {
  style: ConfettiStyle;
  triggerKey: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rotation: number;
  vr: number;
  color: string;
  alpha: number;
  shape: 'petal' | 'flake' | 'rect';
  wobble: number;
}

const PALETTES: Record<Exclude<ConfettiStyle, 'none'>, string[]> = {
  petals: ['#E3AEB6', '#CF8B95', '#F3D6DB', '#E8C5C8', '#B85A6A'],
  gold: ['#D4AF6A', '#E6CB8E', '#B88E3E', '#F4E5BF', '#A37A2D'],
  pastel: ['#E4B5BD', '#B8CFC0', '#D9C29C', '#C4BDD6', '#F0D5CE'],
};

/** Celebration confetti & rose-petal canvas burst honoring prefers-reduced-motion */
export function ConfettiCanvas({ style, triggerKey }: ConfettiCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (style === 'none' || triggerKey <= 0) return;
    if (typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = window.innerWidth;
    const height = window.innerHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.scale(dpr, dpr);

    const colors = PALETTES[style];
    const count = 64;
    const particles: Particle[] = Array.from({ length: count }, () => ({
      x: width * (0.2 + Math.random() * 0.6),
      y: height * (0.22 + Math.random() * 0.14),
      vx: (Math.random() - 0.5) * 6.5,
      vy: -Math.random() * 6.5 - 2.5,
      size: style === 'petals' ? 7 + Math.random() * 7 : 5 + Math.random() * 6,
      rotation: Math.random() * Math.PI * 2,
      vr: (Math.random() - 0.5) * 0.14,
      color: colors[Math.floor(Math.random() * colors.length)],
      alpha: 0.92,
      shape: style === 'petals' ? 'petal' : style === 'gold' ? 'flake' : 'rect',
      wobble: Math.random() * Math.PI * 2,
    }));

    let rafId = 0;
    let frame = 0;
    const maxFrames = 190;

    const tick = () => {
      frame += 1;
      ctx.clearRect(0, 0, width, height);

      let active = 0;
      for (const p of particles) {
        p.wobble += 0.08;
        p.x += p.vx + Math.sin(p.wobble) * 0.9;
        p.y += p.vy;
        p.vy += 0.12;
        p.vx *= 0.99;
        p.rotation += p.vr;
        if (frame > 110) {
          p.alpha = Math.max(0, p.alpha - 0.015);
        }
        if (p.alpha <= 0 || p.y > height + 40) continue;
        active += 1;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;

        if (p.shape === 'petal') {
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size, p.size * 0.56, 0, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.shape === 'flake') {
          ctx.beginPath();
          ctx.moveTo(0, -p.size);
          ctx.lineTo(p.size * 0.55, 0);
          ctx.lineTo(0, p.size);
          ctx.lineTo(-p.size * 0.55, 0);
          ctx.closePath();
          ctx.fill();
        } else {
          ctx.fillRect(-p.size * 0.65, -p.size * 0.35, p.size * 1.3, p.size * 0.7);
        }
        ctx.restore();
      }

      if (active > 0 && frame < maxFrames) {
        rafId = requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, width, height);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [style, triggerKey]);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-50"
      aria-hidden="true"
    />
  );
}
