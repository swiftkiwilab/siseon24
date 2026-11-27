import { readFileSync, writeFileSync } from 'fs';
const u = (f) => 'data:image/svg+xml;base64,' + readFileSync(f).toString('base64');
const h = `<html style="overflow:hidden"><body style="margin:0;width:1200px;height:630px;overflow:hidden;background:#F6F3EC;font-family:'WenQuanYi Zen Hei',sans-serif;position:relative">
<div style="position:absolute;left:-120px;bottom:-260px;width:620px;height:420px;border-radius:50%;background:#EAF5D6"></div>
<div style="position:absolute;left:84px;top:150px">
  <img src="${u('out/logo-horizontal.svg')}" style="height:104px;display:block">
  <div style="margin-top:44px;font-size:60px;font-weight:bold;color:#0B4A33;letter-spacing:-2px;line-height:1.2">그린피 지도와<br><span style="color:#0B4A33">진짜 </span><span style="color:#B9480E">후기</span></div>
  <div style="margin-top:22px;font-size:26px;color:#4A5650;letter-spacing:-0.5px">전국 골프장 그린피를 지도에서 한눈에</div>
</div>
<div style="position:absolute;right:-40px;top:70px;width:470px;height:470px;border-radius:36px;background:#E3EAE2;transform:rotate(-4deg);box-shadow:0 24px 60px rgba(11,74,51,.18);overflow:hidden">
  <div style="position:absolute;left:-20px;top:170px;width:560px;height:22px;background:#fff;transform:rotate(8deg)"></div>
  <div style="position:absolute;left:250px;top:-20px;width:22px;height:560px;background:#fff;transform:rotate(4deg)"></div>
  <div style="position:absolute;left:40px;top:80px;width:180px;height:120px;border-radius:50%;background:#CFE5BE"></div>
  ${[['9.8만','#8fdcae','#0b2e1b',70,110],['12만','#239a5d','#fff',300,250],['18.5만','#0b4a2b','#fff',290,60]].map(([t,b,c,x,y])=>`<div style="position:absolute;left:${x}px;top:${y}px;background:${b};color:${c};font-size:28px;font-weight:bold;padding:8px 18px;border-radius:999px;box-shadow:0 4px 10px rgba(0,0,0,.15)">${t}</div>`).join('')}
</div>
<div style="position:absolute;right:70px;top:372px;width:380px;background:#fff;border-radius:22px;padding:22px 26px;box-shadow:0 14px 40px rgba(11,74,51,.18);transform:rotate(-4deg)">
  <div style="color:#F26B21;font-size:28px;letter-spacing:2px">★★★★★</div>
  <div style="font-size:24px;color:#15201A;margin-top:6px">그린 상태 최고, 또 갈래요!</div>
</div>
<img src="${u('out/mascot/sudaball-cheer.svg')}" style="position:absolute;right:150px;top:470px;width:128px;transform:rotate(-6deg)">
</body></html>`;
writeFileSync('og.html', h);
