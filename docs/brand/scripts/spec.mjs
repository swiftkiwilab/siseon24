import { readFileSync, writeFileSync } from 'fs';
const B = '/home/user/siseon24/docs/brand/';
// h = mark height; w follows the SVG's own aspect ratio so the mark is centred with even margins
const wrap = (file, W, H, h) => {
  const src = readFileSync(B + file, 'utf8').trim();
  const [, , vw, vh] = src.match(/viewBox="([^"]+)"/)[1].split(' ').map(Number);
  const w = Math.round((h * vw) / vh);
  const inner = src.replace('<svg xmlns="http://www.w3.org/2000/svg"', `<svg x="${(W - w) / 2}" y="${(H - h) / 2}" width="${w}" height="${h}"`);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="#fff"/>${inner}</svg>`;
};
writeFileSync('spec-logo.svg', wrap('logo-horizontal.svg', 900, 300, 170));
writeFileSync('spec-symbol.svg', wrap('symbol-app.svg', 600, 600, 400));
writeFileSync('spec-mono.svg', wrap('logo-horizontal-mono.svg', 900, 300, 170));
