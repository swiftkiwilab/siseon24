import type { Course } from '../types';
import { resolveBooking } from '../lib/booking';
import { track } from '../lib/analytics';
import { CalendarIcon, ExternalIcon, SearchIcon } from './Icons';

/** 상세 시트의 '예약하러 가기' 버튼. 목적지(제휴/공식/검색)를 문구로 정직하게 밝힌다. */
export function BookingButton({ course }: { course: Course }) {
  const t = resolveBooking(course);
  const isSearch = t.destination === 'search';
  return (
    <a
      className={`book-cta book-${t.destination}`}
      href={t.url}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() =>
        track('booking_click', {
          courseId: course.id,
          destination: t.destination,
          from: 'sheet',
          ...(t.partnerId ? { partner: t.partnerId } : {}),
        })
      }
    >
      <span className="book-icon" aria-hidden="true">
        {isSearch ? <SearchIcon size={18} /> : <CalendarIcon size={18} />}
      </span>
      <span className="book-text">
        <span className="book-kicker">예약하러 가기</span>
        <b>{t.label}</b>
        <small>{t.hint}</small>
      </span>
      <ExternalIcon size={16} className="book-ext" />
      <span className="sr-only"> (새 탭에서 열림)</span>
    </a>
  );
}

/** 최저가 목록 행 오른쪽의 작은 예약 링크. 공식·제휴 링크가 있을 때만 그린다 (검색 폴백은 생략). */
export function BookingMini({ course }: { course: Course }) {
  const t = resolveBooking(course);
  if (t.destination === 'search') return null;
  return (
    <a
      className="book-mini"
      href={t.url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${course.name} ${t.label} (새 탭)`}
      title={t.label}
      onClick={() =>
        track('booking_click', {
          courseId: course.id,
          destination: t.destination,
          from: 'list',
          ...(t.partnerId ? { partner: t.partnerId } : {}),
        })
      }
    >
      예약
      <ExternalIcon size={12} />
    </a>
  );
}
