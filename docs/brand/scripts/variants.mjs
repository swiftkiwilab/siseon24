import { writeFileSync } from 'fs';
const D='#0B4A33', LIME='#B5E07A', HILL='#8FCB5A', OR='#F26B21', CREAM='#F6F3EC';
// bubble: circle c(32,30) r19, single tail lower-left
const bubble = (fill, extra='') => `<circle cx="32" cy="29.5" r="19.5" fill="${fill}" ${extra}/><path d="M17.5 40 L11 53.5 L27 47 Z" fill="${fill}" stroke="${fill}" stroke-width="2" stroke-linejoin="round" ${extra}/>`;
const flag = (pole, cloth) => `<path d="M30 17.5V40" stroke="${pole}" stroke-width="3.6" stroke-linecap="round"/><path d="M31.5 16.2 L44 21.2 L31.5 26.2 Z" fill="${cloth}" stroke="${cloth}" stroke-width="2.2" stroke-linejoin="round"/><ellipse cx="30" cy="41" rx="5.2" ry="1.9" fill="${pole}"/>`;
const hill = `<clipPath id="bc"><circle cx="32" cy="29.5" r="19.5"/></clipPath><path clip-path="url(#bc)" d="M8 41 Q32 31 56 41 V56 H8Z" fill="${HILL}"/>`;
const tile = (inner) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="15" fill="${D}"/>${inner}</svg>`;
const V = {
  A: tile(bubble(LIME)+flag(D,D)),
  B: tile(bubble(LIME)+hill+flag(D,OR)),
  C: tile(bubble(LIME)+flag(D,OR)),
  D: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="15" fill="${CREAM}"/>${bubble(D)}<circle cx="32" cy="29.5" r="15" fill="${LIME}"/>${flag(D,OR)}</svg>`,
};
let html='<body style="margin:0;background:#fff;font:14px sans-serif">';
for (const [k,s] of Object.entries(V)) { writeFileSync(`var-${k}.svg`, s); const u='data:image/svg+xml;base64,'+Buffer.from(s).toString('base64');
 html+=`<div style="display:flex;align-items:center;gap:24px;padding:12px"><b>${k}</b><img src="${u}" width=256><img src="${u}" width=48><img src="${u}" width=32><img src="${u}" width=16><div style="background:#0B4A33;padding:8px"><img src="${u}" width=16></div></div>`;}
writeFileSync('variants.html', html);
