import type { WaxSealMotif } from '../types/card';

interface WaxSealProps {
  color: string;
  motif: WaxSealMotif;
  initial?: string;
  size?: number;
  className?: string;
}

/** Realistic shaded wax seal SVG with raised rim, slight organic edges, and embossed motif */
export function WaxSeal({
  color,
  motif,
  initial = 'M',
  size = 76,
  className = '',
}: WaxSealProps) {
  const isLightWax = color.toUpperCase() === '#D8CFC2';
  const embossColor = isLightWax ? 'rgba(84, 70, 56, 0.72)' : 'rgba(255, 244, 224, 0.88)';
  const shadowColor = isLightWax ? 'rgba(84, 70, 56, 0.16)' : 'rgba(20, 8, 12, 0.34)';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      className={`drop-shadow-[0_6px_12px_rgba(31,20,22,0.28)] ${className}`}
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={`wax-grad-${motif}-${color.slice(1)}`} cx="35%" cy="28%" r="72%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity={isLightWax ? 0.45 : 0.22} />
          <stop offset="55%" stopColor={color} stopOpacity="1" />
          <stop offset="100%" stopColor="#1A0B0E" stopOpacity={isLightWax ? 0.18 : 0.4} />
        </radialGradient>
      </defs>

      {/* Slightly organic hand-poured wax silhouette */}
      <path
        d="M50 6C62 5 73 9 82 17C90 25 95 37 94 49C94 61 89 74 80 83C71 91 59 95 47 94C35 94 23 89 15 79C7 70 5 57 7 45C8 33 13 22 22 14C30 8 40 7 50 6Z"
        fill={color}
      />
      <path
        d="M50 6C62 5 73 9 82 17C90 25 95 37 94 49C94 61 89 74 80 83C71 91 59 95 47 94C35 94 23 89 15 79C7 70 5 57 7 45C8 33 13 22 22 14C30 8 40 7 50 6Z"
        fill={`url(#wax-grad-${motif}-${color.slice(1)})`}
      />

      {/* Pressed inner rim */}
      <circle cx="50" cy="50" r="35" stroke={shadowColor} strokeWidth="3.2" />
      <circle cx="50" cy="50" r="33" stroke={embossColor} strokeWidth="0.9" strokeOpacity="0.4" />
      <circle cx="50" cy="50" r="29" stroke={embossColor} strokeWidth="0.6" strokeOpacity="0.25" />

      {/* Embossed motif */}
      {motif === 'heart' && (
        <path
          d="M50 66C50 66 33 55.5 33 43.5C33 37.8 37.3 33.5 42.3 33.5C45.8 33.5 48.6 35.6 50 38.6C51.4 35.6 54.2 33.5 57.7 33.5C62.7 33.5 67 37.8 67 43.5C67 55.5 50 66 50 66Z"
          fill={embossColor}
        />
      )}

      {motif === 'star' && (
        <path
          d="M50 28L54.2 44.2L70 48.5L54.2 52.8L50 69L45.8 52.8L30 48.5L45.8 44.2L50 28Z"
          fill={embossColor}
        />
      )}

      {motif === 'rose' && (
        <g stroke={embossColor} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <path d="M50 69V48" />
          <path d="M50 59C43 59 38 54 37 49C43 49 48 53 50 59Z" fill={embossColor} fillOpacity="0.4" />
          <circle cx="50" cy="39" r="10" />
          <path d="M46 38C47 34 52 34 53 38C54 41 51 43 48 42" />
        </g>
      )}

      {motif === 'leaf' && (
        <g stroke={embossColor} strokeWidth="2.2" strokeLinecap="round">
          <path d="M36 66C44 54 54 42 63 32" />
          <path d="M44 52C38 49 36 44 37 39C42 41 45 46 44 52Z" fill={embossColor} fillOpacity="0.45" />
          <path d="M53 45C58 47 62 45 64 41C59 39 54 41 53 45Z" fill={embossColor} fillOpacity="0.45" />
        </g>
      )}

      {motif === 'crown' && (
        <path
          d="M32 61L35 41L43 49L50 36L57 49L65 41L68 61H32Z"
          fill={embossColor}
          fillOpacity="0.88"
        />
      )}

      {motif === 'initial' && (
        <text
          x="50"
          y="61"
          textAnchor="middle"
          fill={embossColor}
          fontSize="36"
          fontStyle="italic"
          fontWeight="600"
          fontFamily="Cormorant Garamond, Georgia, serif"
        >
          {initial.slice(0, 1).toUpperCase() || 'M'}
        </text>
      )}
    </svg>
  );
}
