/**
 * 클릭·이벤트 통계. 서버가 없으므로
 *  1) 이 기기 localStorage 에 이벤트 수를 센다 (항상, #stats 화면에서 확인)
 *  2) config/analytics.ts 에 GoatCounter / GA4 가 설정돼 있을 때만 그 스크립트를 불러와 보낸다.
 *
 * 개인정보 원칙: 닉네임·후기 본문·검색어 같은 사용자 입력은 절대 보내지 않는다.
 * 이벤트마다 허용된 속성만 통과시키고(EVENT_PROPS), 값은 짧은 식별자 형식만 허용한다.
 */
import { ANALYTICS, ANALYTICS_PROVIDERS } from '../config/analytics';
import { readJSON, writeJSON, STORAGE_KEYS } from './storage';

export type AnalyticsEvent = 'booking_click' | 'course_open' | 'review_submit' | 'fee_mode_toggle';

export interface EventProps {
  booking_click: { courseId: string; destination: 'partner' | 'official' | 'search'; from?: 'sheet' | 'list'; partner?: string };
  course_open: { courseId: string };
  review_submit: { courseId: string };
  fee_mode_toggle: { mode: 'weekday' | 'weekend' };
}

/** 이벤트별로 내보낼 수 있는 속성 이름 (여기 없는 키는 버린다) */
const EVENT_PROPS: { [E in AnalyticsEvent]: readonly (keyof EventProps[E])[] } = {
  booking_click: ['destination', 'courseId', 'from', 'partner'],
  course_open: ['courseId'],
  review_submit: ['courseId'],
  fee_mode_toggle: ['mode'],
};

/** 'gyeonggi-011', 'official', 'weekday' 같은 짧은 식별자만 */
const SAFE_VALUE = /^[a-z0-9_-]{1,40}$/i;

type Props = Record<string, string>;

function sanitize<E extends AnalyticsEvent>(event: E, props: EventProps[E]): Props {
  const out: Props = {};
  const src = props as Record<string, unknown>;
  for (const k of EVENT_PROPS[event] as readonly string[]) {
    const v = src[k];
    if (typeof v === 'string' && SAFE_VALUE.test(v)) out[k] = v;
  }
  return out;
}

// ── 로컬 카운터 (rolling) ────────────────────────────────────

export interface LocalStats {
  since: string; // ISO, 첫 기록 시각
  /** 'booking_click' → 12 */
  totals: Record<string, number>;
  /** 'booking_click:official' 처럼 주요 속성별 세분 */
  breakdown: Record<string, number>;
  /** 골프장별 예약 클릭 수 */
  bookingByCourse: Record<string, number>;
  /** 최근 이벤트 (새 것이 앞) */
  recent: { e: string; t: string; p: Props }[];
}

const emptyStats = (): LocalStats => ({ since: new Date().toISOString(), totals: {}, breakdown: {}, bookingByCourse: {}, recent: [] });

function isStats(v: unknown): v is LocalStats {
  if (!v || typeof v !== 'object') return false;
  const s = v as Record<string, unknown>;
  return (
    typeof s.since === 'string' &&
    !!s.totals && typeof s.totals === 'object' &&
    !!s.breakdown && typeof s.breakdown === 'object' &&
    !!s.bookingByCourse && typeof s.bookingByCourse === 'object' &&
    Array.isArray(s.recent)
  );
}

export function readLocalStats(): LocalStats {
  const v = readJSON<unknown>(STORAGE_KEYS.analytics, null);
  return isStats(v) ? v : emptyStats();
}

export function resetLocalStats(): void {
  writeJSON(STORAGE_KEYS.analytics, emptyStats());
}

const BREAKDOWN_KEY: Partial<Record<AnalyticsEvent, string>> = { booking_click: 'destination', fee_mode_toggle: 'mode' };

function recordLocal(event: AnalyticsEvent, p: Props): void {
  try {
    const s = readLocalStats();
    s.totals[event] = (s.totals[event] ?? 0) + 1;
    const bk = BREAKDOWN_KEY[event];
    if (bk && p[bk]) {
      const key = `${event}:${p[bk]}`;
      s.breakdown[key] = (s.breakdown[key] ?? 0) + 1;
    }
    if (event === 'booking_click' && p.courseId) s.bookingByCourse[p.courseId] = (s.bookingByCourse[p.courseId] ?? 0) + 1;
    s.recent = [{ e: event, t: new Date().toISOString(), p }, ...s.recent].slice(0, ANALYTICS.recentLimit);
    writeJSON(STORAGE_KEYS.analytics, s);
  } catch {
    /* storage unavailable: ignore */
  }
}

// ── 외부 제공자 ──────────────────────────────────────────────

interface GoatCounter {
  count: (vars: { path: string; title?: string; event?: boolean }) => void;
}
type Gtag = (...args: unknown[]) => void;
declare global {
  interface Window {
    goatcounter?: GoatCounter & { no_onload?: boolean; allow_local?: boolean };
    dataLayer?: unknown[];
    gtag?: Gtag;
  }
}

let initialized = false;
const goatQueue: { path: string; title: string }[] = [];

function loadScript(src: string, attrs: Record<string, string> = {}, onload?: () => void) {
  const s = document.createElement('script');
  s.async = true;
  s.src = src;
  for (const [k, v] of Object.entries(attrs)) s.setAttribute(k, v);
  if (onload) s.addEventListener('load', onload);
  document.head.appendChild(s);
}

function flushGoat() {
  const gc = window.goatcounter;
  if (!gc || typeof gc.count !== 'function') return;
  while (goatQueue.length) {
    const v = goatQueue.shift()!;
    try {
      gc.count({ ...v, event: true });
    } catch {
      /* ignore */
    }
  }
}

/** main.tsx 에서 한 번 부른다. 설정된 제공자가 없으면 아무것도 불러오지 않는다. */
export function initAnalytics(): void {
  if (initialized || typeof document === 'undefined') return;
  initialized = true;
  try {
    if (ANALYTICS_PROVIDERS.includes('goatcounter')) {
      // count.js 는 로드되면 현재 페이지뷰 1회를 자동으로 센다.
      loadScript('https://gc.zgo.at/count.js', { 'data-goatcounter': ANALYTICS.goatcounterUrl }, flushGoat);
    }
    if (ANALYTICS_PROVIDERS.includes('ga4')) {
      window.dataLayer = window.dataLayer || [];
      window.gtag = function gtag() {
        // eslint-disable-next-line prefer-rest-params
        window.dataLayer!.push(arguments);
      };
      window.gtag('js', new Date());
      window.gtag('config', ANALYTICS.ga4Id, {
        allow_google_signals: false,
        allow_ad_personalization_signals: false,
      });
      loadScript(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(ANALYTICS.ga4Id)}`);
    }
  } catch {
    /* never break the app for analytics */
  }
}

/** 이벤트 1건 기록. 실패해도 앱 동작에는 영향이 없다. */
export function track<E extends AnalyticsEvent>(event: E, props: EventProps[E]): void {
  const p = sanitize(event, props);
  recordLocal(event, p);
  try {
    if (ANALYTICS_PROVIDERS.includes('goatcounter')) {
      // GoatCounter 이벤트는 path 하나로 센다: booking_click/official/gyeonggi-011
      const parts = [event, ...(EVENT_PROPS[event] as readonly string[]).map((k) => p[k]).filter(Boolean)];
      goatQueue.push({ path: parts.join('/'), title: event });
      flushGoat();
    }
    if (ANALYTICS_PROVIDERS.includes('ga4') && window.gtag) {
      window.gtag('event', event, p);
    }
  } catch {
    /* ignore */
  }
}
