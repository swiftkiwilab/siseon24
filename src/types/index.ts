// Shared data contract. Owned by the lead; agents must not change shapes without coordinating.

export type CourseType = '대중제' | '회원제';
export type Region =
  | '서울' | '경기' | '인천' | '강원' | '충북' | '충남' | '대전' | '세종'
  | '전북' | '전남' | '광주' | '경북' | '경남' | '대구' | '울산' | '부산' | '제주';

export interface GreenFee {
  weekday: number; // KRW, 18홀 1인 기준
  weekend: number;
}

// ── 요금 출처 모델 ─────────────────────────────────────────────
// 가격은 항상 (언제 · 어떤 요일 유형 · 어떤 시간대 · 누구 기준 · 어디서 온 값) 과 함께 다닌다.

/**
 * official: 골프장 공식 홈페이지 게시 요금표
 * report:   이용자 제보(후기의 실제 낸 그린피)
 * partner:  제휴 채널 피드(예약 플랫폼 등, 아직 없음)
 * demo:     시드 고정 난수로 만든 데모 값
 */
export type FeeSource = 'official' | 'report' | 'partner' | 'demo';
export type DayType = 'weekday' | 'weekend' | 'holiday';
/** dawn=새벽, part1=1부(오전), part2=2부(오후), night=야간, all=시간대 구분 없음 */
export type TeeSlot = 'dawn' | 'part1' | 'part2' | 'night' | 'all';
/** nonmember=비회원, member=정회원, public=대중제 일반 요금(회원 구분 없음) */
export type FeeAudience = 'nonmember' | 'member' | 'public';

export interface FeeQuote {
  courseId: string;
  source: FeeSource;
  dayType: DayType;
  slot: TeeSlot;
  audience?: FeeAudience;
  /** 시즌/운영 조건 설명 (예: '4~9월 9홀 운영'). 없으면 정규 요금 */
  season?: string;
  holes?: number;
  fee: number; // KRW, 1인
  /** 요금표 적용일 'YYYY-MM-DD' (official) */
  effectiveFrom?: string;
  /** 관측 시각: official=수집 시각(ISO), report=라운드 날짜('YYYY-MM-DD') */
  observedAt: string;
  sourceUrl?: string;
  note?: string;
}

/** 한 골프장의 공식 홈페이지 요금 안내 페이지 1건을 읽은 결과. */
export interface OfficialFeeSheet {
  courseId: string;
  sourceUrl: string;
  /** ISO 시각 */
  fetchedAt: string;
  effectiveFrom?: string;
  /** dynamicPricing=true 이면 비어 있음 */
  quotes: FeeQuote[];
  cartFee?: number; // KRW, 팀당 18홀
  caddieFee?: number; // KRW, 팀당 18홀
  /** 고정 그린피 없이 실시간 예약가로 운영 (공식 페이지에 금액 미게시) */
  dynamicPricing?: boolean;
  /** 게시 요금이 '기준요금'이며 시즌·시간대별 차등 가능하다고 명시 */
  referencePrice?: boolean;
  /** 수집자 메모 (내부용) */
  note?: string;
}

/**
 * 지도·필터에서 쓰는 대표가(greenFee)의 출처 상태.
 * official: 공식 요금표에서 도출 / dynamic: 실시간 변동(대표가는 데모 값) / demo: 데모 값
 */
export type HeadlineFeeStatus = 'official' | 'dynamic' | 'demo';

/** One month's observed average green fee (for the trend chart). DEMO data. */
export interface FeePoint {
  month: string; // 'YYYY-MM'
  weekday: number;
  weekend: number;
}

export interface Course {
  id: string; // stable slug, e.g. 'gyeonggi-001'
  name: string;
  region: Region;
  address: string;
  lat: number;
  lng: number;
  holes: number; // 9, 18, 27, 36 ...
  type: CourseType;
  phone?: string;
  website?: string;
  /**
   * 공식 예약(또는 예약 안내가 있는 요금) 페이지. 확인된 URL만 넣는다 (src/data/bookingLinks.ts).
   * 예약 버튼은 lib/booking.ts `resolveBooking` 이 제휴 > bookingUrl > website > 네이버 검색 순으로 고른다.
   */
  bookingUrl?: string;
  /** 노캐디 가능 여부. null = 미확인 (확인된 출처가 생기면 true/false로 채운다). */
  noCaddieAvailable: boolean | null;
  /**
   * 대표가(headline): 비회원 18홀 1인 기준 주중/주말. 지도 핀·가격 필터·최저가 정렬에 쓴다.
   * feeStatus === 'official' 일 때만 실제 공식 요금에서 도출된 값이고, 나머지는 데모 값.
   */
  greenFee: GreenFee;
  feeStatus: HeadlineFeeStatus;
  /** last 12 months, oldest first. 항상 데모 데이터 (feeHistorySource === 'demo'). */
  feeHistory: FeePoint[];
  feeHistorySource: 'demo';
}

export interface RatingBreakdown {
  green: number; // 그린 상태 1-5
  difficulty: number; // 난이도 1-5 (높을수록 어려움)
  caddie: number; // 캐디 1-5
  facility: number; // 클럽하우스/식당/카트 1-5
  value: number; // 가성비 1-5
}

export interface Review {
  id: string;
  courseId: string;
  author: string; // nickname
  playedOn: string; // 'YYYY-MM-DD'
  createdAt: string; // ISO
  ratings: RatingBreakdown;
  paidFee?: number; // 실제 낸 그린피 (제보), KRW
  teeTime?: '새벽' | '오전' | '오후' | '야간';
  text: string;
}
