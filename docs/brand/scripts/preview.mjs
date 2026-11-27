import { readdirSync, readFileSync, writeFileSync } from 'fs';
const d = 'out'; const u = (f) => 'data:image/svg+xml;base64,' + readFileSync(f).toString('base64');
let h = '<body style="margin:0;font:13px sans-serif;background:#F6F3EC">';
for (const f of readdirSync(d).filter((f) => f.endsWith('.svg'))) {
  const dark = /white|dark/.test(f);
  h += `<div style="display:flex;align-items:center;gap:20px;padding:10px;background:${dark ? '#0B4A33' : 'transparent'}"><span style="width:200px;color:${dark?'#fff':'#000'}">${f}</span><img src="${u(d + '/' + f)}" style="height:96px"><img src="${u(d + '/' + f)}" style="height:32px"><img src="${u(d + '/' + f)}" style="height:16px"></div>`;
}
h += '<div style="display:flex;gap:20px;padding:10px;background:#fff">';
for (const f of readdirSync(d + '/mascot')) h += `<img src="${u(d + '/mascot/' + f)}" style="height:200px"><img src="${u(d + '/mascot/' + f)}" style="height:48px">`;
writeFileSync('preview.html', h + '</div>');
