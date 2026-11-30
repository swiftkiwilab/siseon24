import type { Course } from '../types';
import { PARTNERS, type PartnerConfig } from '../config/partners';

/** 통계 이벤트(booking_click)의 destination 값과 같다. */
export type BookingDestination = 'partner' | 'official' | 'search';

export interface BookingTarget {
  url: string;
  destination: BookingDestination;
  /** 버튼 문구. 실제로 어디로 가는지 그대로 말한다. */
  label: string;
  /** 버튼 아래 작은 설명 (목적지 호스트, 제휴 고지 등) */
  hint: string;
  /** destination === 'partner' 일 때 제휴처 id */
  partnerId?: string;
}

export interface ResolveOptions {
  /** 특정 제휴처를 우선 시도 (config/partners.ts 의 id). 없거나 해당 골프장이 없으면 일반 순서로. */
  partner?: string;
}

const hostOf = (url: string) => {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
};

const isHttpUrl = (url: string | undefined): url is string => !!url && /^https?:\/\//i.test(url);

/** '클럽72 (구 스카이72)' → '클럽72' : 검색어에서 괄호 설명을 뺀다. */
export const searchName = (name: string) => name.replace(/\s*\([^)]*\)\s*/g, ' ').trim();

export function naverSearchUrl(course: Course): string {
  return `https://search.naver.com/search.naver?query=${encodeURIComponent(`${searchName(course.name)} 예약`)}`;
}

function partnerTarget(p: PartnerConfig, course: Course): BookingTarget | null {
  if (!p.enabled) return null;
  const venue = p.venues[course.id];
  if (!venue) return null;
  let url: string;
  try {
    url = p.buildUrl(venue, course);
  } catch {
    return null;
  }
  if (!isHttpUrl(url)) return null;
  return {
    url,
    destination: 'partner',
    label: `${p.name}에서 예약`,
    hint: '제휴 링크 · 예약 시 잔디수다가 수수료를 받을 수 있어요',
    partnerId: p.id,
  };
}

/**
 * 예약 버튼이 열 곳을 고른다.
 * 우선순위: (a) 제휴 딥링크 (config/partners.ts) → (b) course.bookingUrl (공식 예약·요금 안내 페이지)
 *          → (c) course.website (공식 홈페이지) → (d) 네이버 검색 '골프장명 예약'.
 */
export function resolveBooking(course: Course, opts: ResolveOptions = {}): BookingTarget {
  const ordered = opts.partner
    ? [...PARTNERS.filter((p) => p.id === opts.partner), ...PARTNERS.filter((p) => p.id !== opts.partner)]
    : PARTNERS;
  for (const p of ordered) {
    const t = partnerTarget(p, course);
    if (t) return t;
  }

  if (isHttpUrl(course.bookingUrl)) {
    return {
      url: course.bookingUrl,
      destination: 'official',
      label: '공식 홈페이지에서 예약',
      hint:
        course.feeStatus === 'dynamic'
          ? `${hostOf(course.bookingUrl)} · 실시간 요금·예약 안내`
          : `${hostOf(course.bookingUrl)} · 요금·예약 안내 페이지`,
    };
  }

  if (isHttpUrl(course.website)) {
    return {
      url: course.website,
      destination: 'official',
      label: '공식 홈페이지에서 예약',
      hint: `${hostOf(course.website)} · 홈페이지 첫 화면으로 이동`,
    };
  }

  return {
    url: naverSearchUrl(course),
    destination: 'search',
    label: '네이버에서 예약처 찾기',
    hint: '공식 링크 확인 전 · 네이버 검색으로 이동',
  };
}
