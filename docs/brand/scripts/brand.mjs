// 잔디수다 v2 brand generator — single source of truth for all SVG assets.
import { writeFileSync, mkdirSync } from 'fs';
export const C = { deep: '#0B4A33', turf: '#14774A', lime: '#B5E07A', hill: '#A3D46A', orange: '#F26B21', cream: '#F6F3EC', ink: '#15201A', white: '#FFFFFF' };

// ---- symbol geometry (64-unit grid) ----
export const G = {
  bubble: 'M32 10A19.5 19.5 0 1 1 20.8 45.5L11.9 52.9a1.3 1.3 0 0 1 -2 -1.5L15.1 39.3A19.5 19.5 0 0 1 32 10z',
  hill: 'M14.1 37.2Q32 30.8 49.9 37.2A19.5 19.5 0 0 1 14.1 37.2z',
  pole: 'M28.5 17.2V40.4',
  cloth: 'M30.2 15.6L44.6 21.4L30.2 27.2z',
  cup: { cx: 28.5, cy: 41.4, rx: 5.6, ry: 2 },
};
const cup = (f) => `<ellipse cx="${G.cup.cx}" cy="${G.cup.cy}" rx="${G.cup.rx}" ry="${G.cup.ry}" fill="${f}"/>`;
const flag = (pole, cloth) =>
  `<path d="${G.pole}" stroke="${pole}" stroke-width="4" stroke-linecap="round"/>` +
  `<path d="${G.cloth}" fill="${cloth}" stroke="${cloth}" stroke-width="2.4" stroke-linejoin="round"/>` + cup(pole);
/** inner artwork on lime bubble */
const inner = (bubbleFill = C.lime, hill = C.hill, pole = C.deep, cloth = C.orange) =>
  `<path d="${G.bubble}" fill="${bubbleFill}"/>` + (hill ? `<path d="${G.hill}" fill="${hill}"/>` : '') + flag(pole, cloth);

export const symbolApp = () => `<rect width="64" height="64" rx="15" fill="${C.deep}"/>` + inner();
/** transparent: deep-green bubble outline around the lime bubble */
export const symbolOutline = (ring = C.deep) =>
  `<path d="${G.bubble}" fill="${C.lime}" stroke="${ring}" stroke-width="5" stroke-linejoin="round"/>` + `<path d="${G.hill}" fill="${C.hill}"/>` + flag(C.deep, C.orange);
export const symbolMono = (col) =>
  `<path d="${G.bubble}" fill="none" stroke="${col}" stroke-width="4.4" stroke-linejoin="round"/>` + flag(col, col);

// ---- wordmark (100-unit cell per syllable, 96 advance; viewBox 0 -8 380 116) ----
export const WORD = [
  'M10 14H46M28 16Q26 38 8 50M31 32Q38 44 50 50M66 6V60M66 32H80M18 68V90H82',
  'M48 16H12V82H50M72 6V94',
  'M45 8Q42 36 12 50M48 30Q58 44 80 50M6 64H84M45 64V94',
  'M46 16H12V82H50M70 6V94M70 48H86',
];
export const WORD_STROKE = 16;
export const wordmark = (c1, c2) =>
  `<g fill="none" stroke-width="${WORD_STROKE}" stroke-linecap="round" stroke-linejoin="round">` +
  WORD.map((d, i) => `<path transform="translate(${i * 96} 0)" stroke="${i < 2 ? c1 : c2}" d="${d}"/>`).join('') + '</g>';

const svg = (vb, body, extra = '') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}"${extra}>${body}</svg>\n`;
// lockup: tile 64 + gap 14 + wordmark (scale .4 => 152 x ~40)
const lockup = (sym, c1, c2) => svg('0 0 232 64', sym + `<g transform="translate(78 12) scale(.4)">${wordmark(c1, c2)}</g>`);

export function files() {
  return {
    'symbol-app.svg': svg('0 0 64 64', symbolApp()),
    'symbol.svg': svg('6 6 52 52', symbolOutline()),
    'symbol-mono.svg': svg('6 6 52 52', symbolMono(C.ink)),
    'symbol-white.svg': svg('6 6 52 52', symbolMono(C.white)),
    'wordmark.svg': svg('-2 -10 384 120', wordmark(C.deep, C.orange)),
    'wordmark-mono.svg': svg('-2 -10 384 120', wordmark(C.ink, C.ink)),
    'wordmark-white.svg': svg('-2 -10 384 120', wordmark(C.white, C.white)),
    'logo-horizontal.svg': lockup(symbolApp(), C.deep, C.orange),
    'logo-horizontal-on-dark.svg': lockup(symbolApp(), C.lime, C.orange),
    'logo-horizontal-mono.svg': lockup(`<g transform="translate(32 32) scale(1.18) translate(-32 -32)">${symbolMono(C.ink)}</g>`, C.ink, C.ink),
    'logo-horizontal-white.svg': lockup(`<g transform="translate(32 32) scale(1.18) translate(-32 -32)">${symbolMono(C.white)}</g>`, C.white, C.white),
  };
}

// ---- mascot 수다볼 (viewBox 0 0 122 122) ----
const D = C.deep;
const dimples = [[30,56],[26,72],[34,88],[48,100],[66,101],[82,94],[90,80],[88,62],[80,44],[62,32],[44,36],[32,44]]
  .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.6" fill="#DCE6DF"/>`).join('');
const tee = `<path d="M42 104h28l-6 6h-16z" fill="${C.orange}"/><path d="M56 109v9" stroke="${C.orange}" stroke-width="5" stroke-linecap="round"/>`;
const ball = `<circle cx="56" cy="66" r="40" fill="#fff" stroke="${D}" stroke-width="4"/>` + dimples;
const cheeks = `<ellipse cx="37" cy="75" rx="5.5" ry="3.4" fill="${C.orange}" opacity=".3"/><ellipse cx="75" cy="75" rx="5.5" ry="3.4" fill="${C.orange}" opacity=".3"/>`;
const arm = (d) => `<path d="${d}" stroke="${D}" stroke-width="5" stroke-linecap="round" fill="none"/>`;
const hand = (x, y) => `<circle cx="${x}" cy="${y}" r="4.6" fill="${D}"/>`;
const sb = (content) => `<path d="M86 6h22a10 10 0 0 1 10 10v8a10 10 0 0 1 -10 10h-12l-8 7 1-7a10 10 0 0 1 -13 -10v-8a10 10 0 0 1 10 -10z" fill="${C.lime}" stroke="${D}" stroke-width="3" stroke-linejoin="round"/>` + content;
const P = {
  default:
    tee + ball + arm('M17 74q-7 5-8 12') + arm('M95 74q7 5 8 12') + cheeks +
    `<ellipse cx="45" cy="64" rx="3.8" ry="4.8" fill="${D}"/><ellipse cx="67" cy="64" rx="3.8" ry="4.8" fill="${D}"/>` +
    `<path d="M47 76q9 8 18 0" stroke="${D}" stroke-width="3.8" stroke-linecap="round" fill="none"/>` +
    sb(`<circle cx="90" cy="20" r="2.8" fill="${D}"/><circle cx="98" cy="20" r="2.8" fill="${D}"/><circle cx="106" cy="20" r="2.8" fill="${D}"/>`),
  cheer:
    tee + ball + arm('M20 50q-8-6-10-16') + arm('M92 52q9 0 15-6') + hand(10, 34) + hand(107, 46) + cheeks +
    `<path d="M39 65q6-7 12 0M61 65q6-7 12 0" stroke="${D}" stroke-width="3.8" stroke-linecap="round" fill="none"/>` +
    `<path d="M44 74h24q-1 14-12 14t-12-14z" fill="${D}" stroke="${D}" stroke-width="2" stroke-linejoin="round"/><path d="M49.5 83.5q6.5-4.5 13 0q-2.5 4.5-6.5 4.5t-6.5-4.5z" fill="${C.orange}"/>` +
    sb(`<path d="M98 11.5l2.6 5.2 5.8.8-4.2 4.1 1 5.7-5.2-2.7-5.2 2.7 1-5.7-4.2-4.1 5.8-.8z" fill="${C.orange}" stroke="${C.orange}" stroke-width="1.2" stroke-linejoin="round"/>`),
  think:
    tee + ball + arm('M17 74q-7 5-8 12') + cheeks +
    `<ellipse cx="47" cy="61" rx="3.6" ry="4.6" fill="${D}"/><ellipse cx="69" cy="61" rx="3.6" ry="4.6" fill="${D}"/>` +
    `<circle cx="48.4" cy="59" r="1.3" fill="#fff"/><circle cx="70.4" cy="59" r="1.3" fill="#fff"/>` +
    `<path d="M63 50q6-3 11 0" stroke="${D}" stroke-width="3" stroke-linecap="round" fill="none"/>` +
    `<path d="M49 78q5-2.5 9-1" stroke="${D}" stroke-width="3.8" stroke-linecap="round" fill="none"/>` +
    arm('M95 72q2 14-20 16') + hand(70, 88) +
    sb(`<path d="M94 15.5a4.5 4.5 0 1 1 6 4.2c-1.4.6-2 1.4-2 2.8" stroke="${D}" stroke-width="3" stroke-linecap="round" fill="none"/><circle cx="98" cy="27.6" r="1.9" fill="${D}"/>`),
};
export const mascot = (pose) => P[pose];
export const MASCOT_VB = '0 0 122 122';
export function mascotFiles() {
  return Object.fromEntries(Object.keys(P).map((k) => [`sudaball-${k}.svg`, svg(MASCOT_VB, P[k])]));
}

if (process.argv[2]) {
  const out = process.argv[2];
  mkdirSync(out + '/mascot', { recursive: true });
  for (const [n, s] of Object.entries(files())) writeFileSync(`${out}/${n}`, s);
  for (const [n, s] of Object.entries(mascotFiles())) writeFileSync(`${out}/mascot/${n}`, s);
}
