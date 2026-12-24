import { getEmojiFromStickerId, isEmojiStickerId } from '../utils/cardCodec';

interface StickerArtProps {
  stickerId: string;
  className?: string;
}

/**
 * Hand-crafted inline SVG stationery stickers and cute birthday/love emojis.
 */
export function StickerArt({ stickerId, className = 'w-14 h-14' }: StickerArtProps) {
  if (isEmojiStickerId(stickerId)) {
    return (
      <span
        className={`inline-flex items-center justify-center leading-none select-none ${className}`}
        style={{ fontSize: '2.65rem' }}
        aria-hidden="true"
      >
        {getEmojiFromStickerId(stickerId)}
      </span>
    );
  }

  switch (stickerId) {
    case 'rose_sprig':
      return (
        <svg viewBox="0 0 80 80" className={className} fill="none" aria-hidden="true">
          <path
            d="M40 70C38 56 36 44 38 28"
            stroke="#4E6B53"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <path
            d="M38 53C29 52 24 46 21 40C29 41 35 45 38 53Z"
            fill="#7D997F"
            stroke="#4E6B53"
            strokeWidth="1.2"
          />
          <path
            d="M38 45C46 43 52 38 56 32C48 33 41 37 38 45Z"
            fill="#6C896F"
            stroke="#4E6B53"
            strokeWidth="1.2"
          />
          <circle cx="38" cy="24" r="13" fill="#E3B3B8" />
          <path
            d="M38 14C44 14 48 18 47 24C46 29 42 32 37 32C31 32 28 28 29 22C30 17 34 14 38 14Z"
            fill="#CC848E"
          />
          <path
            d="M34 22C35 19 40 19 41 22C42 25 39 27 36 26C33 25 33 21 37 20"
            stroke="#FBF2F3"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'pressed_daisy':
      return (
        <svg viewBox="0 0 80 80" className={className} fill="none" aria-hidden="true">
          {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
            <ellipse
              key={deg}
              cx="40"
              cy="19"
              rx="6"
              ry="14"
              fill="#FFFDF8"
              stroke="#DFD4C3"
              strokeWidth="1"
              transform={`rotate(${deg} 40 40)`}
            />
          ))}
          <circle cx="40" cy="40" r="10.5" fill="#E2B24E" stroke="#C69533" strokeWidth="1" />
          <circle cx="37" cy="38" r="1.4" fill="#B68020" />
          <circle cx="43" cy="39" r="1.2" fill="#B68020" />
          <circle cx="40" cy="43" r="1.3" fill="#B68020" />
        </svg>
      );

    case 'eucalyptus':
      return (
        <svg viewBox="0 0 80 80" className={className} fill="none" aria-hidden="true">
          <path
            d="M18 66C32 52 46 36 60 15"
            stroke="#59705E"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <ellipse cx="29" cy="47" rx="9" ry="6.5" transform="rotate(-38 29 47)" fill="#9EB3A1" stroke="#59705E" strokeWidth="1" />
          <ellipse cx="43" cy="49" rx="8.5" ry="6" transform="rotate(24 43 49)" fill="#8FA592" stroke="#59705E" strokeWidth="1" />
          <ellipse cx="40" cy="33" rx="8.5" ry="6" transform="rotate(-35 40 33)" fill="#A9BCA9" stroke="#59705E" strokeWidth="1" />
          <ellipse cx="53" cy="35" rx="7.5" ry="5.5" transform="rotate(22 53 35)" fill="#8FA592" stroke="#59705E" strokeWidth="1" />
          <ellipse cx="51" cy="21" rx="7" ry="5" transform="rotate(-30 51 21)" fill="#B1C4B3" stroke="#59705E" strokeWidth="1" />
        </svg>
      );

    case 'lavender':
      return (
        <svg viewBox="0 0 80 80" className={className} fill="none" aria-hidden="true">
          <path d="M40 70L40 16" stroke="#647864" strokeWidth="2" strokeLinecap="round" />
          <path d="M40 60C32 56 27 49 26 42" stroke="#647864" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M40 57C47 53 52 46 53 40" stroke="#647864" strokeWidth="1.6" strokeLinecap="round" />
          {[18, 25, 32, 39, 46].map((y, idx) => (
            <g key={y}>
              <ellipse cx={35.5} cy={y + 1} rx="4.2" ry="3" transform={`rotate(-25 35.5 ${y + 1})`} fill={idx % 2 === 0 ? '#9B82B8' : '#AD96C7'} />
              <ellipse cx={44.5} cy={y} rx="4.2" ry="3" transform={`rotate(25 44.5 ${y})`} fill={idx % 2 === 0 ? '#AD96C7' : '#8D72AC'} />
            </g>
          ))}
          <ellipse cx="40" cy="13" rx="3.4" ry="4.5" fill="#9B82B8" />
        </svg>
      );

    case 'heart_stamp':
      return (
        <svg viewBox="0 0 80 80" className={className} fill="none" aria-hidden="true">
          <circle cx="40" cy="40" r="30" fill="#F8ECEE" stroke="#9B2C3F" strokeWidth="1.8" strokeDasharray="3 3" />
          <circle cx="40" cy="40" r="24" stroke="#9B2C3F" strokeWidth="1.2" opacity="0.65" />
          <path
            d="M40 54C40 54 24 44.5 24 33.5C24 28.5 28 24.8 32.5 24.8C36 24.8 38.6 26.8 40 29.4C41.4 26.8 44 24.8 47.5 24.8C52 24.8 56 28.5 56 33.5C56 44.5 40 54 40 54Z"
            fill="#9B2C3F"
          />
        </svg>
      );

    case 'satin_bow':
      return (
        <svg viewBox="0 0 88 70" className={className} fill="none" aria-hidden="true">
          <path d="M40 30C34 45 28 57 22 64L30 61L34 66C38 56 41 44 43 32" fill="#CFA1A8" stroke="#996770" strokeWidth="1.2" />
          <path d="M48 30C54 45 60 57 66 64L58 61L54 66C50 56 47 44 45 32" fill="#C4929A" stroke="#996770" strokeWidth="1.2" />
          <path d="M42 26C30 12 10 10 11 26C12 40 30 35 42 29Z" fill="#DFB5BC" stroke="#996770" strokeWidth="1.3" />
          <path d="M46 26C58 12 78 10 77 26C76 40 58 35 46 29Z" fill="#D5A6AE" stroke="#996770" strokeWidth="1.3" />
          <rect x="38" y="21" width="12" height="12" rx="4" fill="#CFA1A8" stroke="#996770" strokeWidth="1.3" />
        </svg>
      );

    case 'washi_tape':
      return (
        <svg viewBox="0 0 110 40" className={className} fill="none" aria-hidden="true">
          <path
            d="M6 8L102 6L106 16L101 25L105 33L7 35L3 26L8 17L6 8Z"
            fill="#E8D8C8"
            fillOpacity="0.88"
            stroke="#CBB59F"
            strokeWidth="1"
          />
          <path d="M18 7L12 34M34 7L28 34M50 7L44 34M66 6L60 34M82 6L76 34M96 6L90 33" stroke="#D19A9F" strokeWidth="2.5" strokeOpacity="0.38" />
        </svg>
      );

    case 'postage_stamp':
      return (
        <svg viewBox="0 0 80 88" className={className} fill="none" aria-hidden="true">
          <rect x="8" y="8" width="64" height="72" rx="2" fill="#FBF7EF" stroke="#B7A793" strokeWidth="1.5" strokeDasharray="3 3" />
          <rect x="14" y="14" width="52" height="60" fill="#F1E7D8" stroke="#8C6E58" strokeWidth="1" />
          <path d="M22 52C30 34 50 34 58 52" stroke="#9B2C3F" strokeWidth="1.6" />
          <path d="M40 30L43 37L50 37L44.5 41L46.5 48L40 44L33.5 48L35.5 41L30 37L37 37L40 30Z" fill="#B89242" />
          <text x="40" y="64" textAnchor="middle" fill="#6D5443" fontSize="8" fontFamily="serif" letterSpacing="1.6">
            LOVE MAIL
          </text>
        </svg>
      );

    case 'xoxo_stamp':
      return (
        <svg viewBox="0 0 96 52" className={className} fill="none" aria-hidden="true">
          <rect x="4" y="6" width="88" height="40" rx="20" fill="#FCF5F5" stroke="#9B2C3F" strokeWidth="1.8" />
          <rect x="8" y="10" width="80" height="32" rx="16" stroke="#9B2C3F" strokeWidth="0.9" strokeDasharray="3 2" />
          <text
            x="48"
            y="32"
            textAnchor="middle"
            fill="#9B2C3F"
            fontSize="18"
            fontStyle="italic"
            fontWeight="600"
            fontFamily="Cormorant Garamond, Georgia, serif"
            letterSpacing="3"
          >
            xoxo
          </text>
        </svg>
      );

    case 'butterfly':
      return (
        <svg viewBox="0 0 80 80" className={className} fill="none" aria-hidden="true">
          <path d="M40 34C29 18 11 16 14 33C16 44 29 45 38 40" fill="#E6C9A2" stroke="#8C6D46" strokeWidth="1.3" />
          <path d="M40 34C51 18 69 16 66 33C64 44 51 45 42 40" fill="#DEC096" stroke="#8C6D46" strokeWidth="1.3" />
          <path d="M38 42C26 43 18 52 24 60C30 66 38 56 39 46" fill="#EDD6B6" stroke="#8C6D46" strokeWidth="1.2" />
          <path d="M42 42C54 43 62 52 56 60C50 66 42 56 41 46" fill="#E4CCA8" stroke="#8C6D46" strokeWidth="1.2" />
          <ellipse cx="40" cy="41" rx="2.3" ry="12" fill="#5A4531" />
          <path d="M39 29C36 22 33 19 30 18M41 29C44 22 47 19 50 18" stroke="#5A4531" strokeWidth="1.2" strokeLinecap="round" />
        </svg>
      );

    case 'birthday_cake':
      return (
        <svg viewBox="0 0 80 84" className={className} fill="none" aria-hidden="true">
          <ellipse cx="40" cy="68" rx="28" ry="6" fill="#E4DCD2" stroke="#B7ABA0" strokeWidth="1.2" />
          <rect x="20" y="42" width="40" height="24" rx="4" fill="#FBF2EA" stroke="#BA9F8B" strokeWidth="1.4" />
          <path d="M20 48C24 53 28 53 32 48C36 53 44 53 48 48C52 53 56 53 60 48V44C60 41.8 58.2 40 56 40H24C21.8 40 20 41.8 20 44V48Z" fill="#DFB2B8" />
          <rect x="38" y="21" width="4" height="19" rx="1.5" fill="#D4AF6A" />
          <path d="M40 10C44 15 44 19 40 21C36 19 36 15 40 10Z" fill="#E89D3C" />
          <circle cx="40" cy="17" r="2" fill="#FFF3C4" />
          <circle cx="29" cy="39" r="3.2" fill="#A83244" />
          <circle cx="51" cy="39" r="3.2" fill="#A83244" />
        </svg>
      );

    case 'champagne':
      return (
        <svg viewBox="0 0 80 80" className={className} fill="none" aria-hidden="true">
          <g transform="rotate(-12 31 44)">
            <path d="M20 22H42L38 40C37 44 25 44 24 40L20 22Z" fill="#F7E8C3" stroke="#9B7E43" strokeWidth="1.4" />
            <path d="M31 43V62M24 62H38" stroke="#9B7E43" strokeWidth="1.5" strokeLinecap="round" />
          </g>
          <g transform="rotate(14 49 44)">
            <path d="M38 22H60L56 40C55 44 43 44 42 40L38 22Z" fill="#F5E1B5" stroke="#9B7E43" strokeWidth="1.4" />
            <path d="M49 43V62M42 62H56" stroke="#9B7E43" strokeWidth="1.5" strokeLinecap="round" />
          </g>
          <path d="M40 12L41.5 16L45.5 17.5L41.5 19L40 23L38.5 19L34.5 17.5L38.5 16L40 12Z" fill="#C9A24E" />
        </svg>
      );

    case 'gold_stars':
      return (
        <svg viewBox="0 0 80 80" className={className} fill="none" aria-hidden="true">
          <path d="M38 14L41.5 28L55 31.5L41.5 35L38 49L34.5 35L21 31.5L34.5 28L38 14Z" fill="#C89E4A" />
          <path d="M58 43L60 51L68 53L60 55L58 63L56 55L48 53L56 51L58 43Z" fill="#DFBE74" />
          <path d="M23 50L24.5 55.5L30 57L24.5 58.5L23 64L21.5 58.5L16 57L21.5 55.5L23 50Z" fill="#B88E3C" />
        </svg>
      );

    case 'crescent_moon':
      return (
        <svg viewBox="0 0 80 80" className={className} fill="none" aria-hidden="true">
          <path
            d="M49 16C34 18 24 31 26 46C28 60 41 69 55 66C44 63 36 53 36 41C36 29 41 21 49 16Z"
            fill="#CFA855"
            stroke="#9B7A31"
            strokeWidth="1.2"
          />
          <path d="M56 26L57.5 31L62.5 32.5L57.5 34L56 39L54.5 34L49.5 32.5L54.5 31L56 26Z" fill="#E3C47C" />
        </svg>
      );

    default:
      return null;
  }
}
