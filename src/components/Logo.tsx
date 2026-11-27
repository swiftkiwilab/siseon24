// 잔디수다 brand mark v2: a lime speech bubble that is also a putting green, with a flag in the cup.
// Geometry mirrors docs/brand/*.svg (64-unit grid) — keep them in sync.

const DEEP = '#0b4a33';
const LIME = '#b5e07a';
const HILL = '#a3d46a';
const ORANGE = '#f26b21';

const BUBBLE = 'M32 10A19.5 19.5 0 1 1 20.8 45.5L11.9 52.9a1.3 1.3 0 0 1 -2 -1.5L15.1 39.3A19.5 19.5 0 0 1 32 10z';
const HILL_PATH = 'M14.1 37.2Q32 30.8 49.9 37.2A19.5 19.5 0 0 1 14.1 37.2z';
const POLE = 'M28.5 17.2V40.4';
const CLOTH = 'M30.2 15.6L44.6 21.4L30.2 27.2z';

// Hand-drawn rounded lettering for “잔디수다” (one 100-unit cell per syllable, 96 advance).
// The first two syllables (잔디) are green, the last two (수다) orange.
const WORDMARK = [
  'M10 14H46M28 16Q26 38 8 50M31 32Q38 44 50 50M66 6V60M66 32H80M18 68V90H82',
  'M48 16H12V82H50M72 6V94',
  'M45 8Q42 36 12 50M48 30Q58 44 80 50M6 64H84M45 64V94',
  'M46 16H12V82H50M70 6V94M70 48H86',
];

/** App-icon symbol: deep-green tile, lime bubble-green, orange flag. */
export function LogoSymbol({ size = 30 }: { size?: number }) {
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} aria-hidden="true" focusable="false">
      <rect width="64" height="64" rx="15" fill={DEEP} />
      <path d={BUBBLE} fill={LIME} />
      <path d={HILL_PATH} fill={HILL} />
      <path d={POLE} stroke={DEEP} strokeWidth="4" strokeLinecap="round" />
      <path d={CLOTH} fill={ORANGE} stroke={ORANGE} strokeWidth="2.4" strokeLinejoin="round" />
      <ellipse cx="28.5" cy="41.4" rx="5.6" ry="2" fill={DEEP} />
    </svg>
  );
}

/**
 * Wordmark drawn as SVG strokes so it never depends on a webfont.
 * Default: 잔디 deep green + 수다 orange. Pass `mono` to follow `currentColor` (e.g. white on dark).
 */
export function LogoWordmark({ height = 18, mono = false }: { height?: number; mono?: boolean }) {
  return (
    <svg viewBox="-2 -10 384 120" height={height} width={(height * 384) / 120} aria-hidden="true" focusable="false">
      <g fill="none" strokeWidth="16" strokeLinecap="round" strokeLinejoin="round">
        {WORDMARK.map((d, i) => (
          <path
            key={d}
            transform={`translate(${i * 96} 0)`}
            stroke={mono ? 'currentColor' : i < 2 ? DEEP : ORANGE}
            d={d}
          />
        ))}
      </g>
    </svg>
  );
}

/** Horizontal lockup: symbol + wordmark. */
export function Logo({ size = 30 }: { size?: number }) {
  return (
    <span className="brand" role="img" aria-label="잔디수다">
      <LogoSymbol size={size} />
      <span className="brand-name" style={{ display: 'inline-flex' }}>
        <LogoWordmark height={Math.round(size * 0.66)} />
      </span>
    </span>
  );
}
