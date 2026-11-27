// 잔디수다 wordmark generator (v2.1 — "option B": SUIT Heavy, outlined + rounded).
// Produces the WM path data that is embedded in ./brand.mjs. The repo does NOT vendor the font
// or these build-time dependencies; fetch them into any scratch folder when you need to regenerate.
//
//   mkdir -p /tmp/wm && npm i --prefix /tmp/wm --no-save \
//     @sun-typeface/suit@2.0.5 opentype.js@1.3.4 paper@0.12.18 clipper-lib@6.4.2
//   node docs/brand/scripts/wordmark-gen.mjs /tmp/wm            # print WM json
//   node docs/brand/scripts/wordmark-gen.mjs /tmp/wm --write    # replace WM block in brand.mjs
//   node docs/brand/scripts/brand.mjs docs/brand                # then regenerate the SVGs
//
// Font: SUIT Heavy, © 2022 SUNN, SIL Open Font License 1.1 (Reserved Font Name "SUIT").
// The OFL permits using outlined glyphs as artwork in a logo; we never redistribute the font
// itself and never call the modified shapes "SUIT".
//
// Pipeline: glyphs '잔디수다' at 1000 upm -> union -> round convex corners (open, r=48) and
// concave corners (close, r=16) with Clipper -> RDP simplify + curve refit -> place syllables by
// ink bounds with optical gaps [64, 80, 62] -> normalise ink box to height 100, origin top-left.
// Output with these exact versions is byte-identical to the WM block in brand.mjs.
import { createRequire } from 'module';
import { readFileSync, writeFileSync } from 'fs';
import { dirname, resolve } from 'path';
import { fileURLToPath } from 'url';
const HERE = dirname(fileURLToPath(import.meta.url));
const DEPS = resolve(process.argv[2] || '/tmp/wm');
const require = createRequire(DEPS + '/node_modules/x.js');
const ot = require('opentype.js');
const paper = require('paper');
const ClipperLib = require('clipper-lib');
paper.setup(new paper.Size(10, 10));

const FONT = DEPS + '/node_modules/@sun-typeface/suit/fonts/static/otf/SUIT-Heavy.otf';
const OPT = { file: FONT, gaps: [64, 80, 62], post: (g) => roundCorners(g, 48, 16) };

// ---------- helpers ----------
/** rounds convex corners (rc) and concave corners (rv) via morphological open/close in Clipper */
function roundCorners(item, rc, rv) {
  const S = 100; // clipper integer scale
  const polys = [];
  const children = item.children ? item.children : [item];
  for (const ch of children) {
    const c = ch.clone({ insert: false });
    c.flatten(0.15);
    polys.push(c.segments.map((s) => ({ X: Math.round(s.point.x * S), Y: Math.round(s.point.y * S) })));
  }
  const off = (pp, d) => {
    const co = new ClipperLib.ClipperOffset(2, 0.05 * S);
    co.AddPaths(pp, ClipperLib.JoinType.jtRound, ClipperLib.EndType.etClosedPolygon);
    const out = new ClipperLib.Paths();
    co.Execute(out, d * S);
    return out;
  };
  // normalise with a union first (nonzero)
  const cl = new ClipperLib.Clipper();
  cl.AddPaths(polys, ClipperLib.PolyType.ptSubject, true);
  let sol = new ClipperLib.Paths();
  cl.Execute(ClipperLib.ClipType.ctUnion, sol, ClipperLib.PolyFillType.pftNonZero, ClipperLib.PolyFillType.pftNonZero);
  if (rc) sol = off(off(sol, -rc), rc);
  if (rv) sol = off(off(sol, rv), -rv);
  const d = sol.map((poly) => {
    const pts = simplify(poly.map((p) => [p.X / S, p.Y / S]), 0.35);
    return 'M' + pts.map(([x, y]) => `${+x.toFixed(1)} ${+y.toFixed(1)}`).join('L') + 'Z';
  }).join('');
  const r = new paper.CompoundPath(d);
  r.fillRule = 'nonzero';
  // re-fit curves for compact, smooth output
  for (const ch of r.children) ch.simplify(0.25);
  return r;
}
function simplify(pts, tol) { // Ramer–Douglas–Peucker on a closed ring
  if (pts.length < 4) return pts;
  const rdp = (a) => {
    if (a.length < 3) return a;
    const [x1, y1] = a[0], [x2, y2] = a[a.length - 1];
    let md = 0, mi = 0;
    for (let i = 1; i < a.length - 1; i++) {
      const [x, y] = a[i];
      const L = Math.hypot(x2 - x1, y2 - y1) || 1e-9;
      const d = Math.abs((y2 - y1) * x - (x2 - x1) * y + x2 * y1 - y2 * x1) / L;
      if (d > md) { md = d; mi = i; }
    }
    if (md > tol) return rdp(a.slice(0, mi + 1)).slice(0, -1).concat(rdp(a.slice(mi)));
    return [a[0], a[a.length - 1]];
  };
  const h = Math.floor(pts.length / 2);
  return rdp(pts.slice(0, h + 1)).slice(0, -1).concat(rdp(pts.slice(h).concat([pts[0]])).slice(0, -1));
}

const fontCache = {};
function buildWordmark(opt) {
  const font = (fontCache[opt.file] ||= ot.loadSync(opt.file));
  let x = 0;
  const glyphs = [...'잔디수다'].map((ch, i) => {
    let g = new paper.CompoundPath(font.charToGlyph(ch).getPath(0, 0, 1000).toPathData(3));
    g = g.unite(new paper.Path());
    if (opt.custom?.[i]) g = opt.custom[i](g);
    if (opt.post) g = opt.post(g);
    return g;
  });
  // place by ink bounds with explicit optical gaps
  glyphs.forEach((g, i) => {
    g.translate(new paper.Point(x - g.bounds.left, 0));
    x = g.bounds.right + (opt.gaps[i] ?? 0);
  });
  const all = new paper.Group(glyphs.map((g) => g.clone()));
  const B = all.bounds; all.remove();
  // normalise: ink height => 100 units, origin at top-left of ink
  const k = 100 / B.height;
  const d = glyphs.map((g) => {
    g.translate(new paper.Point(-B.left, -B.top));
    g.scale(k, new paper.Point(0, 0));
    return g.pathData;
  });
  const w = (B.width * k);
  glyphs.forEach((g) => g.remove());
  return { d, w: +w.toFixed(2), h: 100 };
}

const fmt = (d) => d.replace(/(\d+\.\d{2})\d+/g, '$1');

const wm = buildWordmark(OPT);
const out = { w: wm.w, green: fmt(wm.d[0] + wm.d[1]), orange: fmt(wm.d[2] + wm.d[3]) };
if (process.argv.includes('--write')) {
  const f = HERE + '/brand.mjs';
  let s = readFileSync(f, 'utf8');
  s = s
    .replace(/(\n  w: )[\d.]+,/, `$1${out.w},`)
    .replace(/(\n  green: ')[^']*'/, `$1${out.green}'`)
    .replace(/(\n  orange: ')[^']*'/, `$1${out.orange}'`)
    .replace(/(Ink box is normalised to 0 0 )[\d.]+/, `$1${out.w}`);
  writeFileSync(f, s);
  console.log('updated', f, 'w =', out.w);
} else console.log(JSON.stringify(out, null, 1));
