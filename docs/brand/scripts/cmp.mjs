import { readFileSync, writeFileSync } from 'fs';
const B = '/home/user/siseon24/docs/brand/';
const s = (f) => 'data:image/svg+xml;base64,' + readFileSync(B + f).toString('base64');
const p = (f) => 'data:image/png;base64,' + readFileSync(f).toString('base64');
const UP = '/root/.claude/uploads/47eaef54-36e9-5d15-bf2d-c1ac7a45aa46/';
const col = (t, inner) => `<div style="background:#fff;border-radius:18px;padding:18px;display:flex;flex-direction:column;gap:14px"><div style="font-weight:bold;font-size:18px;color:#15201A">${t}</div>${inner}</div>`;
const icons = (dir) => `<div style="display:flex;align-items:flex-end;gap:14px;background:#F6F3EC;border-radius:12px;padding:14px"><img src="${s(dir + 'symbol-app.svg')}" width=96><img src="${s(dir + 'symbol-app.svg')}" width=48><img src="${s(dir + 'symbol-app.svg')}" width=32><img src="${s(dir + 'symbol-app.svg')}" width=16></div>`;
const h = `<html style="overflow:hidden"><meta charset="utf-8"><body style="margin:0;width:1800px;height:540px;background:#E9E6DE;font-family:'WenQuanYi Zen Hei',sans-serif;display:grid;grid-template-columns:repeat(4,1fr);gap:16px;padding:24px;box-sizing:border-box">
${col('ref A', `<img src="${p(UP + '239a4ff6-image.png')}" style="width:100%;border-radius:10px">`)}
${col('ref B', `<img src="${p(UP + 'cf279b9a-image.png')}" style="width:100%;border-radius:10px">`)}
${col('v1 (현재 배포)', `<div style="padding:24px 10px"><img src="${s('v1/logo-horizontal.svg')}" style="width:100%"></div>${icons('v1/')}`)}
${col('v2 (제안)', `<div style="padding:24px 10px"><img src="${s('logo-horizontal.svg')}" style="width:100%"></div>${icons('')}<div style="display:flex;justify-content:center;gap:4px">${['default','cheer','think'].map(k=>`<img src="${s('mascot/sudaball-'+k+'.svg')}" width=96>`).join('')}</div>`)}
</body></html>`;
writeFileSync('cmp.html', h);
