/**
 * 방문 통계 설정. 값은 빌드할 때 환경변수로 들어온다 (설정법: docs/business/analytics-setup.md).
 *
 * - VITE_GOATCOUNTER_URL : 예) https://jandisuda.goatcounter.com/count  (쿠키 없는 무료 통계, 권장)
 * - VITE_GA4_ID          : 예) G-XXXXXXXXXX                              (Google Analytics 4, 선택)
 *
 * 둘 다 비어 있으면 provider 는 'none' 이다. 이때 외부로는 아무것도 보내지 않고,
 * 이 기기 localStorage 에만 이벤트 수를 센다 (#stats 화면에서 확인).
 * 로컬 카운터는 외부 통계를 켜도 계속 돈다.
 */
export type AnalyticsProvider = 'none' | 'goatcounter' | 'ga4';

const GOATCOUNTER_RE = /^https:\/\/[a-z0-9.-]+\/count$/i;
const GA4_RE = /^G-[A-Z0-9]{4,16}$/;

const clean = (v: unknown) => (typeof v === 'string' ? v.trim() : '');
const goatcounterUrl = clean(import.meta.env.VITE_GOATCOUNTER_URL);
const ga4Id = clean(import.meta.env.VITE_GA4_ID);

export const ANALYTICS = {
  /** 형식이 맞을 때만 켠다 (오타로 엉뚱한 곳에 스크립트를 붙이지 않게). */
  goatcounterUrl: GOATCOUNTER_RE.test(goatcounterUrl) ? goatcounterUrl : '',
  ga4Id: GA4_RE.test(ga4Id) ? ga4Id : '',
  /** 로컬 카운터의 최근 이벤트 보관 개수 */
  recentLimit: 40,
} as const;

export const ANALYTICS_PROVIDERS: readonly AnalyticsProvider[] = [
  ...(ANALYTICS.goatcounterUrl ? (['goatcounter'] as const) : []),
  ...(ANALYTICS.ga4Id ? (['ga4'] as const) : []),
];

/** 외부 통계가 하나라도 켜져 있으면 true (앱에 수집 고지를 보여준다). */
export const EXTERNAL_ANALYTICS_ON = ANALYTICS_PROVIDERS.length > 0;

export const PROVIDER_LABEL: Record<AnalyticsProvider, string> = {
  none: '없음 (이 기기에만 기록)',
  goatcounter: 'GoatCounter',
  ga4: 'Google Analytics 4',
};
