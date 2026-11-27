import { readFileSync, writeFileSync } from 'fs';
const B = '/home/user/siseon24/docs/brand/';
const u = (f) => 'data:image/svg+xml;base64,' + readFileSync(B + f).toString('base64');
const sw = [
  ['딥 그린', 'Deep Green', '#0B4A33', '잔디 워드마크 · 타일', '#fff'],
  ['잔디 그린', 'Turf', '#14774A', '버튼 · 링크', '#fff'],
  ['라임', 'Lime', '#B5E07A', '심볼 말풍선 · 채움', '#0B4A33'],
  ['수다 오렌지', 'Suda Orange', '#F26B21', '수다 워드마크 · 깃발', '#15201A'],
  ['크림', 'Cream', '#F6F3EC', '배경 면', '#0B4A33'],
  ['잉크', 'Ink', '#15201A', '본문 텍스트', '#fff'],
];
const card = (t, body, extra = '') => `<div style="background:#fff;border-radius:22px;padding:24px 28px;${extra}"><div style="font-size:12px;letter-spacing:2px;color:#69756E;font-weight:bold">${t}</div>${body}</div>`;
const h = `<html style="overflow:hidden"><body style="margin:0;width:1600px;height:1000px;background:#F6F3EC;font-family:'WenQuanYi Zen Hei',sans-serif;display:grid;grid-template-columns:540px 1fr;gap:24px;padding:40px;box-sizing:border-box">
<div style="background:#0B4A33;border-radius:28px;padding:36px;color:#fff;position:relative;overflow:hidden">
  <div style="font-size:12px;letter-spacing:2px;color:#B5E07A;font-weight:bold">BRAND IDENTITY v2 · 2026</div>
  <img src="${u('symbol-app.svg')}" style="width:280px;display:block;margin:34px 0 0 -8px;border-radius:66px;box-shadow:0 0 0 2px rgba(181,224,122,.25)">
  <img src="${u('mascot/sudaball-default.svg')}" style="position:absolute;right:40px;top:330px;width:170px">
  <div style="position:absolute;left:36px;bottom:36px;right:36px">
    <img src="${u('logo-horizontal-on-dark.svg')}" style="height:64px;display:block">
    <div style="font-size:30px;margin-top:22px;font-weight:bold">그린피 지도와 진짜 후기</div>
    <div style="font-size:17px;line-height:1.7;margin-top:14px;color:#E3F1CC">말풍선이 곧 퍼팅 그린이에요. 라임 말풍선 안에 꽂힌 오렌지 깃발 하나 — 지도 위 골프장마다 골퍼들의 솔직한 수다가 있다는 뜻입니다.</div>
  </div>
</div>
<div style="display:grid;grid-template-rows:auto auto 1fr;gap:20px">
  ${card('LOGO · LOCKUPS', `<div style="display:flex;gap:18px;align-items:center;margin-top:18px">
    <div style="background:#F6F3EC;border-radius:14px;padding:22px 24px"><img src="${u('logo-horizontal.svg')}" style="height:56px;display:block"></div>
    <div style="border:1px solid #E5E3DA;border-radius:14px;padding:22px 24px"><img src="${u('logo-horizontal-mono.svg')}" style="height:56px;display:block"></div>
    <div style="background:#0B4A33;border-radius:14px;padding:22px 24px"><img src="${u('logo-horizontal-white.svg')}" style="height:56px;display:block"></div></div>`)}
  ${card('COLOR', `<div style="display:grid;grid-template-columns:repeat(6,1fr);gap:10px;margin-top:16px">${sw.map(([k, e, hex, use, ink]) => `<div style="background:${hex};color:${ink};border-radius:12px;padding:14px 12px;height:118px;box-sizing:border-box;display:flex;flex-direction:column;justify-content:flex-end;${hex === '#F6F3EC' ? 'box-shadow:inset 0 0 0 1px #E5E3DA' : ''}"><div style="font-size:14px;font-weight:bold">${k}</div><div style="font-size:11px">${e}</div><div style="font-size:15px;font-weight:bold;margin-top:4px">${hex}</div><div style="font-size:11px;margin-top:2px;opacity:.85">${use}</div></div>`).join('')}</div>`)}
  <div style="display:grid;grid-template-columns:1fr 1fr;gap:20px">
    ${card('APP ICON · FAVICON', `<div style="display:flex;align-items:flex-end;gap:22px;margin-top:22px">
      <div style="text-align:center;font-size:11px;color:#69756E"><img src="${u('symbol-app.svg')}" style="width:120px;display:block;margin-bottom:8px">512</div>
      <div style="text-align:center;font-size:11px;color:#69756E"><div style="width:96px;height:96px;border-radius:50%;overflow:hidden;margin-bottom:8px"><img src="${u('symbol-app.svg')}" style="width:120px;margin:-12px"></div>maskable</div>
      <div style="text-align:center;font-size:11px;color:#69756E"><img src="${u('symbol-app.svg')}" style="width:48px;display:block;margin-bottom:8px">48</div>
      <div style="text-align:center;font-size:11px;color:#69756E"><img src="${u('symbol-app.svg')}" style="width:32px;display:block;margin-bottom:8px">32</div>
      <div style="text-align:center;font-size:11px;color:#69756E"><img src="${u('symbol-app.svg')}" style="width:16px;display:block;margin:0 auto 8px">16</div></div>
      <div style="margin-top:16px;font-size:13px;color:#4A5650;line-height:1.6">어디서나 같은 심볼 하나: 딥 그린 타일 · 라임 말풍선(꼬리 하나) · 오렌지 깃발</div><div style="font-size:12px;letter-spacing:2px;color:#69756E;font-weight:bold;margin-top:30px">WORDMARK</div><img src="${u('wordmark.svg')}" style="height:74px;display:block;margin-top:14px"><div style="margin-top:12px;font-size:13px;color:#4A5650;line-height:1.6">SUIT Heavy(OFL 1.1) 아웃라인 + 모서리 라운드 커스텀. 잔디 = 딥 그린, 수다 = 오렌지</div>`)}
    ${card('MASCOT · 수다볼', `<div style="display:flex;align-items:flex-end;gap:10px;margin-top:14px">${['default', 'cheer', 'think'].map((p, i) => `<div style="text-align:center;font-size:12px;color:#69756E"><img src="${u('mascot/sudaball-' + p + '.svg')}" style="width:128px;display:block">${['기본', '응원', '고민'][i]}</div>`).join('')}</div>
      <div style="margin-top:18px;font-size:14px;color:#4A5650;line-height:1.8">· 로고와 분리된 보조 캐릭터 — 로고 옆에 붙이지 않기<br>· 앱에서는 빈 상태·완료 피드백 두 곳에만, 작게<br>· 말풍선 안에는 기호만 (••• / ★ / ?), 글자 넣지 않기<br>· 색은 브랜드 팔레트만, 형태 변형·회전 금지</div>`)}
  </div>
</div></body></html>`;
writeFileSync('board.html', h);
