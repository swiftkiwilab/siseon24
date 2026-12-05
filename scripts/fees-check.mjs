#!/usr/bin/env node
/**
 * 공식 요금 페이지 변경 감지 (월 1회, 사람 검수용)
 *
 *   node scripts/fees-check.mjs                       # 전체 점검 + 보고서 + 지문 파일 갱신
 *   node scripts/fees-check.mjs --accept "노스팜CC"    # 재수집을 끝낸 골프장의 기준 지문을 현재 페이지로 교체
 *   node scripts/fees-check.mjs --only "뉴서울CC"      # 일부만 점검(여러 번 지정 가능)
 *   node scripts/fees-check.mjs --no-write             # 지문 파일을 쓰지 않음
 *   node scripts/fees-check.mjs --out report.md        # 보고서 경로(기본 fees-check-report.md)
 *   node scripts/fees-check.mjs --dump tmp/fees        # 비교한 텍스트 구간을 골프장별 .txt 로 저장
 *
 * - 가격을 자동으로 고치지 않습니다. 요금표 주변 텍스트의 해시만 비교해 "바뀐 것 같다"를 알립니다.
 * - docs/data/fee-samples.json 의 sourceUrl 마다 robots.txt 확인 → 페이지 1건 요청(호스트당 1초 이상 간격, 20초 타임아웃).
 * - 기준 지문: docs/data/fee-fingerprints.json  { courseName: { url, hash, checkedAt } }
 *   - unchanged: checkedAt 만 갱신 / new(기준 없음·URL 변경): 기준 생성 / changed: 기존 기준 유지(사람이 재수집 후 --accept)
 *   - unreachable·robots-blocked·needs-browser: 기준을 건드리지 않음
 * - 오래된 데이터 규칙(stale): fetchedAt 이 180일 초과, 또는 주 단위 게시(refresh: 'weekly')인데 effectiveFrom 이 14일 초과.
 * - 항상 exit 0. GITHUB_OUTPUT 이 있으면 changed/stale/attention/report 값을 기록합니다.
 */
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

// 프록시 환경(HTTPS_PROXY)에서는 Node 내장 fetch 가 프록시를 쓰도록 한 번 다시 실행합니다.
if ((process.env.HTTPS_PROXY || process.env.https_proxy) && !process.env.NODE_USE_ENV_PROXY) {
  const r = spawnSync(process.execPath, [...process.execArgv, ...process.argv.slice(1)], {
    stdio: 'inherit',
    env: { ...process.env, NODE_USE_ENV_PROXY: '1', NODE_NO_WARNINGS: '1' },
  });
  process.exit(r.status ?? 0);
}

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SAMPLES = resolve(root, 'docs/data/fee-samples.json');
const FINGERPRINTS = resolve(root, 'docs/data/fee-fingerprints.json');

const UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const TIMEOUT_MS = 20_000;
const HOST_GAP_MS = 1_100; // 호스트당 1 req/s 이하
const STALE_FETCHED_DAYS = 180;
const WEEKLY_MAX_AGE_DAYS = 14;
const KEYWORDS = /그린피|이용요금|입장요금|요금/g;
const WINDOW_BEFORE = 200;
const WINDOW_AFTER = 3000;

/** 문서(fee-source-feasibility.md 등)에 JS 렌더링 필요로 기록된 골프장. note 의 'SPA'/'Playwright' 로도 감지합니다. */
const NEEDS_BROWSER = new Set(['엘리시안 강촌CC']);

// ── 인자 ────────────────────────────────────────────────────
const args = process.argv.slice(2);
const multi = (flag) => args.flatMap((a, i) => (a === flag && args[i + 1] ? [args[i + 1]] : []));
const accept = multi('--accept');
const only = multi('--only');
const noWrite = args.includes('--no-write');
const outPath = resolve(process.cwd(), multi('--out')[0] ?? 'fees-check-report.md');
const dumpDir = multi('--dump')[0]; // 비교한 텍스트 구간을 골프장별 .txt 로 저장(원인 확인용)

const now = process.env.FEES_CHECK_NOW ? new Date(process.env.FEES_CHECK_NOW) : new Date(); // 테스트용 기준 시각
const nowIso = now.toISOString().replace(/\.\d{3}Z$/, 'Z');
const DAY = 86_400_000;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ── 호스트별 순차 요청 큐 ─────────────────────────────────────
const hostLast = new Map();
const hostChain = new Map();
function hostFetch(url) {
  const host = new URL(url).host;
  const prev = hostChain.get(host) ?? Promise.resolve();
  const run = prev.then(async () => {
    const wait = (hostLast.get(host) ?? 0) + HOST_GAP_MS - Date.now();
    if (wait > 0) await sleep(wait);
    try {
      const res = await fetch(url, {
        headers: { 'User-Agent': UA, Accept: 'text/html,application/xhtml+xml,*/*;q=0.8', 'Accept-Language': 'ko-KR,ko;q=0.9' },
        redirect: 'follow',
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
      const buf = new Uint8Array(await res.arrayBuffer());
      return { status: res.status, headers: res.headers, buf, finalUrl: res.url };
    } finally {
      hostLast.set(host, Date.now());
    }
  });
  hostChain.set(host, run.catch(() => {}));
  return run;
}

const errText = (e) =>
  e?.name === 'TimeoutError' ? `timeout(${TIMEOUT_MS / 1000}s)` : String(e?.cause?.code || e?.cause?.message || e?.message || e);

// ── robots.txt ──────────────────────────────────────────────
const robotsCache = new Map(); // origin -> Promise<{ ok, rules?, error? }>
function parseRobots(txt) {
  // '*' 그룹만 사용합니다(일반 브라우저 UA로 요청하므로).
  const groups = [];
  let cur = null;
  let lastWasAgent = false;
  for (const raw of txt.split(/\r?\n/)) {
    const line = raw.replace(/#.*$/, '').trim();
    const m = line.match(/^([A-Za-z-]+)\s*:\s*(.*)$/);
    if (!m) continue;
    const key = m[1].toLowerCase();
    const val = m[2].trim();
    if (key === 'user-agent') {
      if (!lastWasAgent) groups.push((cur = { agents: [], rules: [] }));
      cur.agents.push(val.toLowerCase());
      lastWasAgent = true;
    } else {
      lastWasAgent = false;
      if (cur && (key === 'allow' || key === 'disallow')) cur.rules.push({ allow: key === 'allow', path: val });
    }
  }
  return groups.filter((g) => g.agents.includes('*')).flatMap((g) => g.rules);
}
function robotsAllows(rules, pathAndQuery) {
  let best = null;
  for (const r of rules) {
    if (r.path === '') continue; // "Disallow:" (빈 값) = 전부 허용
    const re = new RegExp(
      '^' + r.path.replace(/[.+?^{}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\\?\$$/, '$'),
    );
    if (!re.test(pathAndQuery)) continue;
    const len = r.path.length;
    if (!best || len > best.len || (len === best.len && r.allow && !best.allow)) best = { len, allow: r.allow };
  }
  return best ? best.allow : true;
}
function getRobots(origin) {
  if (!robotsCache.has(origin)) {
    robotsCache.set(
      origin,
      hostFetch(`${origin}/robots.txt`).then(
        (r) => {
          if (r.status >= 500) return { ok: false, error: `robots.txt HTTP ${r.status}` };
          if (r.status >= 400) return { ok: true, rules: [], note: `robots.txt HTTP ${r.status}` }; // RFC 9309: 4xx = 제한 없음
          return { ok: true, rules: parseRobots(new TextDecoder('utf-8').decode(r.buf)) };
        },
        (e) => ({ ok: false, error: `robots.txt ${errText(e)}` }),
      ),
    );
  }
  return robotsCache.get(origin);
}

// ── 본문 텍스트·지문 ─────────────────────────────────────────
function decodeBody(buf, contentType) {
  let cs = contentType?.match(/charset=["']?([\w-]+)/i)?.[1];
  if (!cs) {
    const head = new TextDecoder('latin1').decode(buf.slice(0, 4096));
    cs = head.match(/<meta[^>]+charset=["']?\s*([\w-]+)/i)?.[1];
  }
  cs = (cs || 'utf-8').toLowerCase();
  if (/^(ks_c_5601|ksc5601|cp949|x-windows-949|euc-kr)/.test(cs)) cs = 'euc-kr';
  try {
    return new TextDecoder(cs).decode(buf);
  } catch {
    return new TextDecoder('utf-8').decode(buf);
  }
}
const ENTITIES = { nbsp: ' ', amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", middot: '·', times: '×', sim: '~' };
function visibleText(html) {
  return html
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<(script|style|noscript|svg|template|iframe|head)\b[\s\S]*?<\/\1\s*>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&([a-z]+);/gi, (m, n) => ENTITIES[n.toLowerCase()] ?? m)
    .normalize('NFKC') // 전각 숫자·기호 → 반각
    .replace(/(\d)[,，](?=\d{3}\b)/g, '$1') // 70,000 → 70000
    .replace(/[\s ​﻿]+/g, ' ')
    .trim();
}
const PRICE = /\b\d{4,7}\b/g;
/** 요금 키워드 주변 창 중 금액 숫자가 가장 많은 구간. 키워드가 없으면 본문 전체. */
function feeRegion(text) {
  let best = null;
  for (const m of text.matchAll(KEYWORDS)) {
    const start = Math.max(0, m.index - WINDOW_BEFORE);
    const slice = text.slice(start, m.index + WINDOW_AFTER);
    const score = slice.match(PRICE)?.length ?? 0;
    if (!best || score > best.score) best = { score, slice, start };
  }
  return best && best.score > 0 ? { region: best.slice, mode: 'keyword' } : { region: text, mode: 'body' };
}
const sha = (s) => createHash('sha256').update(s).digest('hex').slice(0, 20);

const pageCache = new Map(); // 같은 URL(신안/그린힐 통합 페이지 등)은 한 번만 요청
async function checkPage(url) {
  if (pageCache.has(url)) return pageCache.get(url);
  const p = (async () => {
    const u = new URL(url);
    const robots = await getRobots(u.origin);
    if (!robots.ok) return { status: 'unreachable', reason: robots.error };
    if (!robotsAllows(robots.rules, u.pathname + u.search)) return { status: 'robots-blocked', reason: 'robots.txt Disallow' };
    let r;
    try {
      r = await hostFetch(url);
    } catch (e) {
      return { status: 'unreachable', reason: errText(e) };
    }
    if (r.status >= 400) return { status: 'unreachable', reason: `HTTP ${r.status}` };
    const html = decodeBody(r.buf, r.headers.get('content-type'));
    if (/해외\s*접속|foreign\s*(ip|access)|access\s*denied/i.test(html.slice(0, 5000)) && html.length < 20000)
      return { status: 'unreachable', reason: '해외 접속 차단 안내 페이지' };
    const text = visibleText(html);
    if (text.length < 200 && /<script/i.test(html))
      return { status: 'needs-browser', reason: `본문 텍스트 ${text.length}자(JS 렌더링 필요 추정)` };
    const { region, mode } = feeRegion(text);
    return { status: 'ok', hash: sha(region), mode, region, finalUrl: r.finalUrl };
  })();
  pageCache.set(url, p);
  return p;
}

// ── stale 규칙 ───────────────────────────────────────────────
const isWeekly = (s) => s.refresh === 'weekly' || /주\s*단위\s*(로\s*)?(갱신|게시)/.test(`${s.note ?? ''} ${s.rawExcerpt ?? ''}`);
function staleReasons(s) {
  const out = [];
  const fetched = Date.parse(s.fetchedAt ?? '');
  if (!Number.isFinite(fetched)) out.push('fetchedAt 없음');
  else if ((now - fetched) / DAY > STALE_FETCHED_DAYS)
    out.push(`수집 ${Math.floor((now - fetched) / DAY)}일 경과(>${STALE_FETCHED_DAYS}일)`);
  if (isWeekly(s)) {
    const eff = Date.parse(s.effectiveFrom ?? '');
    if (!Number.isFinite(eff)) out.push('주 단위 게시인데 effectiveFrom 없음');
    else if ((now - eff) / DAY > WEEKLY_MAX_AGE_DAYS)
      out.push(`주 단위 게시, 적용일 ${s.effectiveFrom} 이후 ${Math.floor((now - eff) / DAY)}일 경과(>${WEEKLY_MAX_AGE_DAYS}일)`);
  }
  return out;
}
const needsBrowser = (s) => NEEDS_BROWSER.has(s.courseName) || /\bSPA\b|Playwright/.test(s.note ?? '');

// ── 실행 ────────────────────────────────────────────────────
async function main() {
  const samples = JSON.parse(readFileSync(SAMPLES, 'utf8'));
  const fps = existsSync(FINGERPRINTS) ? JSON.parse(readFileSync(FINGERPRINTS, 'utf8')) : {};

  // --accept: 지정한 골프장의 기준 지문만 현재 페이지로 교체
  if (accept.length) {
    for (const name of accept) {
      const s = samples.find((x) => x.courseName === name);
      if (!s?.sourceUrl) {
        console.log(`✗ ${name}: fee-samples.json 에 없거나 sourceUrl 이 없습니다.`);
        continue;
      }
      const r = await checkPage(s.sourceUrl);
      if (r.status !== 'ok') {
        console.log(`✗ ${name}: ${r.status} (${r.reason}) — 기준을 바꾸지 않았습니다.`);
        continue;
      }
      const old = fps[name]?.hash;
      fps[name] = { url: s.sourceUrl, hash: r.hash, checkedAt: nowIso };
      console.log(`✓ ${name}: 기준 지문 ${old ?? '(없음)'} → ${r.hash}`);
    }
    if (!noWrite) writeFileSync(FINGERPRINTS, JSON.stringify(fps, null, 2) + '\n');
    return;
  }

  const targets = samples.filter((s) => !only.length || only.includes(s.courseName));
  const results = await Promise.all(
    targets.map(async (s) => {
      const base = { name: s.courseName, url: s.sourceUrl, stale: staleReasons(s) };
      if (!s.sourceUrl) return { ...base, status: 'no-url', reason: 'sourceUrl 없음' };
      if (needsBrowser(s)) return { ...base, status: 'needs-browser', reason: '문서상 SPA(JS 렌더링) — 브라우저 점검 필요, 건너뜀' };
      let r;
      try {
        r = await checkPage(s.sourceUrl);
      } catch (e) {
        r = { status: 'unreachable', reason: errText(e) };
      }
      if (r.status !== 'ok') return { ...base, ...r };
      if (dumpDir) {
        mkdirSync(dumpDir, { recursive: true });
        writeFileSync(resolve(dumpDir, `${s.courseName.replace(/[\\/:*?"<>|\s]+/g, '_')}.txt`), r.region + '\n');
      }
      const prev = fps[s.courseName];
      if (!prev || prev.url !== s.sourceUrl)
        return { ...base, status: 'new', hash: r.hash, mode: r.mode, reason: prev ? 'URL 변경 → 기준 재생성' : '기준 생성' };
      return { ...base, status: prev.hash === r.hash ? 'unchanged' : 'changed', hash: r.hash, prevHash: prev.hash, mode: r.mode, prevCheckedAt: prev.checkedAt };
    }),
  );

  // 지문 갱신: unchanged → checkedAt, new → 생성, changed → 유지
  const next = {};
  for (const s of samples) if (fps[s.courseName]) next[s.courseName] = fps[s.courseName];
  for (const r of results) {
    if (r.status === 'unchanged') next[r.name] = { ...next[r.name], checkedAt: nowIso };
    if (r.status === 'new') next[r.name] = { url: r.url, hash: r.hash, checkedAt: nowIso };
  }
  for (const [k, v] of Object.entries(fps)) if (!(k in next)) next[k] = v; // 샘플에서 빠진 항목도 보존
  if (!noWrite) writeFileSync(FINGERPRINTS, JSON.stringify(next, null, 2) + '\n');

  // 보고서
  const by = (st) => results.filter((r) => r.status === st);
  const stale = results.filter((r) => r.stale.length);
  const changed = by('changed');
  const kstMonth = new Date(now.getTime() + 9 * 3600_000).toISOString().slice(0, 7);
  const link = (r) => (r.url ? `[${r.name}](${r.url})` : r.name);
  const L = [];
  L.push(`# 공식 요금 변경 감지 보고서 (${kstMonth})`, '');
  L.push(`- 점검 시각: ${nowIso} (UTC)`);
  L.push(`- 대상: ${results.length}곳 · 변경 의심 ${changed.length} · 변경 없음 ${by('unchanged').length} · 기준 생성 ${by('new').length} · 접속 불가 ${by('unreachable').length} · robots 차단 ${by('robots-blocked').length} · 브라우저 필요 ${by('needs-browser').length} · 오래됨 ${stale.length}`);
  L.push('- 가격은 자동으로 바뀌지 않습니다. 아래 "변경 의심"과 "오래됨" 항목을 사람이 재수집해 주세요(docs/data/fees-check.md).', '');
  const section = (title, rows, fmt, note) => {
    L.push(`## ${title} (${rows.length})`, '');
    if (note) L.push(`> ${note}`, '');
    if (!rows.length) L.push('- 없음');
    for (const r of rows) L.push(`- ${fmt(r)}`);
    L.push('');
  };
  section('변경 의심 (changed)', changed, (r) => `${link(r)} — 지문 \`${r.prevHash}\` → \`${r.hash}\` (기준 확인 ${r.prevCheckedAt ?? '?'}, 범위: ${r.mode === 'keyword' ? '요금표 주변' : '본문 전체'})`);
  section('오래됨 (stale)', stale, (r) => `${link(r)} — ${r.stale.join('; ')}`);
  section('접속 불가 (unreachable)', by('unreachable'), (r) => `${link(r)} — ${r.reason}`, 'GitHub 러너는 해외 IP라 차단·타임아웃이 날 수 있습니다. 접속 불가는 변경으로 보지 않습니다.');
  section('robots 차단 (robots-blocked)', by('robots-blocked'), (r) => `${link(r)} — ${r.reason}`);
  section('브라우저 필요 (needs-browser)', by('needs-browser'), (r) => `${link(r)} — ${r.reason}`);
  section('기준 생성 (new)', by('new'), (r) => `${link(r)} — ${r.reason} \`${r.hash}\``);
  section('변경 없음 (unchanged)', by('unchanged'), (r) => link(r));
  if (by('no-url').length) section('출처 URL 없음', by('no-url'), (r) => r.name);
  const report = L.join('\n');

  console.log(report);
  writeFileSync(outPath, report + '\n');
  if (process.env.GITHUB_OUTPUT) {
    appendFileSync(
      process.env.GITHUB_OUTPUT,
      `changed=${changed.length}\nstale=${stale.length}\nattention=${changed.length + stale.length > 0}\nmonth=${kstMonth}\nreport=${outPath}\n`,
    );
  }
}

try {
  await main();
} catch (e) {
  console.error('fees-check 실패:', e);
  if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, 'attention=false\n');
}
process.exit(0);
