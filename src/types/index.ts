// Shared data contract. Owned by the lead; agents must not change shapes without coordinating.

export type CourseType = '대중제' | '회원제';
export type Region =
  | '서울' | '경기' | '인천' | '강원' | '충북' | '충남' | '대전' | '세종'
  | '전북' | '전남' | '광주' | '경북' | '경남' | '대구' | '울산' | '부산' | '제주';

export interface GreenFee {
  weekday: number; // KRW, 18홀 1인 기준
  weekend: number;
}

/** One month's observed average green fee (for the trend chart). */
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
  noCaddieAvailable: boolean;
  greenFee: GreenFee; // current
  feeHistory: FeePoint[]; // last 12 months, oldest first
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
