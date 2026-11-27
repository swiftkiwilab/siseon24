// 잔디수다 brand mark: a flag whose cloth is a speech bubble, planted on a green.
// Geometry mirrors docs/brand/*.svg (64-unit grid) — keep them in sync.

const BUBBLE =
  'M20 11h25a8.5 8.5 0 0 1 8.5 8.5v6A8.5 8.5 0 0 1 45 34h-6l-5.5 6.5L32 34H20z' +
  'M28 22.5a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0 -5 0z' +
  'M34.5 22.5a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0 -5 0z' +
  'M41 22.5a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0 -5 0z';

// Hand-drawn rounded monoline lettering for “잔디수다” (one 100-unit cell per syllable, 96 advance).
const WORDMARK = [
  'M10 14H46M28 16Q26 38 8 50M31 32Q38 44 50 50M66 6V60M66 32H80M18 68V90H82',
  'M48 16H12V82H50M72 6V94',
  'M45 8Q42 36 12 50M48 30Q58 44 80 50M6 64H84M45 64V94',
  'M46 16H12V82H50M70 6V94M70 48H86',
];

/** App-icon style symbol: green tile, white flag-bubble, mint turf. */
export function LogoSymbol({ size = 30 }: { size?: number }) {
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} aria-hidden="true" focusable="false">
      <rect width="64" height="64" rx="15" fill="#12814d" />
      <ellipse cx="22" cy="51" rx="13" ry="3.8" fill="#c9f2d9" />
      <path d="M22 12.5V50" stroke="#fff" strokeWidth="4.6" strokeLinecap="round" />
      <path d={BUBBLE} fill="#fff" fillRule="evenodd" />
    </svg>
  );
}

/** Wordmark drawn as SVG strokes so it never depends on a webfont. Colour follows `currentColor`. */
export function LogoWordmark({ height = 18 }: { height?: number }) {
  return (
    <svg viewBox="0 -7 380 114" height={height} width={(height * 380) / 114} aria-hidden="true" focusable="false">
      <g fill="none" stroke="currentColor" strokeWidth="13" strokeLinecap="round" strokeLinejoin="round">
        {WORDMARK.map((d, i) => (
          <path key={d} transform={`translate(${i * 96} 0)`} d={d} />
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
        <LogoWordmark height={Math.round(size * 0.6)} />
      </span>
    </span>
  );
}
