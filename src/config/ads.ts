/**
 * 광고 자리 설정. 광고는 골프장 상세 시트 맨 아래 한 곳에만 나온다 (지도 위에는 절대 두지 않는다).
 *
 * - enabled: false 이면 아무것도 그리지 않는다 (기본값).
 * - provider:
 *   'none'    아무것도 안 그림
 *   'house'   자체 프로모션 카드 (아래 HOUSE_PROMO 문구). 외부 스크립트 없음.
 *   'adsense' 자리만 잡아 둔 '광고' 상자. 실제 AdSense 스크립트는 아직 붙이지 않았다.
 *             붙일 때는 components/AdSlot.tsx 의 AdsenseSlot 에 <ins class="adsbygoogle"> 를 넣고,
 *             개인정보처리방침·쿠키 고지를 먼저 갖춘다.
 */
export type AdProvider = 'none' | 'adsense' | 'house';

export interface AdsConfig {
  enabled: boolean;
  provider: AdProvider;
}

export const ADS: AdsConfig = { enabled: false, provider: 'none' };

/** provider === 'house' 일 때 보여줄 자체 프로모션 (자리 표시용 문구, 실제 이벤트 아님) */
export const HOUSE_PROMO = {
  title: '후기 쓰고 커피 받기 이벤트',
  body: '다녀온 골프장 후기를 남기면 추첨으로 커피 쿠폰을 드려요. (준비 중)',
  cta: '후기 쓰러 가기',
} as const;
