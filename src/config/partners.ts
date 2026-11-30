import type { Course } from '../types';

/**
 * 예약 제휴처 설정. 지금은 비어 있다 (제휴 없음).
 *
 * 사용법
 * 1. 제휴 계약이 맺어지면 아래 PARTNERS 에 항목을 하나 추가한다.
 *    - id:       이벤트·통계에 남는 짧은 영문 키 (예: 'golfpartner')
 *    - name:     버튼에 보이는 이름 (예: 'OO골프') → "OO골프에서 예약"
 *    - venues:   우리 course id → 제휴처의 골프장 id. 여기 있는 골프장만 제휴 링크로 바뀐다.
 *    - buildUrl: 제휴처 딥링크를 만든다. 제휴(추적) 파라미터는 여기서 붙인다.
 *                예: (v) => `https://partner.example.com/club/${v}?utm_source=jandisuda&aff=XXXX`
 *    - enabled:  false 로 두면 설정은 남기고 노출만 끈다.
 * 2. 우선순위: lib/booking.ts `resolveBooking` 은 제휴 링크를 공식 링크보다 먼저 고른다.
 *    여러 제휴처가 같은 골프장을 갖고 있으면 배열 앞쪽이 이긴다. 특정 제휴처를 강제로 쓰려면
 *    resolveBooking(course, { partner: 'id' }) 처럼 넘긴다.
 * 3. 표시: 제휴 링크는 버튼 아래에 '제휴 링크' 고지가 자동으로 붙는다 (추천·보증 심사지침상
 *    경제적 이해관계 표시). 이 고지를 끄지 말 것.
 * 4. 개인정보: buildUrl 에 닉네임·후기 등 사용자 정보를 넣지 않는다. course 정보만 쓴다.
 */
export interface PartnerConfig {
  id: string;
  name: string;
  enabled: boolean;
  /** course id → 제휴처 골프장 id */
  venues: Readonly<Record<string, string>>;
  buildUrl: (venueId: string, course: Course) => string;
}

export const PARTNERS: readonly PartnerConfig[] = [];
