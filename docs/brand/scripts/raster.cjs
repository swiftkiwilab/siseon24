// usage: node raster.cjs jobs.json   jobs: [{svg, out, w, h, bg?, type?('png'|'jpeg')}]
const { chromium } = require('/opt/node-tools/node_modules/playwright');
const fs = require('fs');
(async () => {
  const jobs = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
  const b = await chromium.launch();
  for (const j of jobs) {
    const p = await b.newPage({ viewport: { width: j.w, height: j.h }, deviceScaleFactor: 1 });
    const svg = fs.readFileSync(j.svg, 'utf8');
    const u = 'data:image/svg+xml;base64,' + Buffer.from(svg).toString('base64');
    await p.setContent(`<html><body style="margin:0;background:${j.bg || 'transparent'}"><img src="${u}" style="display:block;width:${j.w}px;height:${j.h}px"></body></html>`);
    await p.waitForTimeout(80);
    await p.screenshot({ path: j.out, omitBackground: !j.bg, type: j.type || 'png', quality: j.type === 'jpeg' ? 95 : undefined });
    await p.close();
  }
  await b.close();
})();
