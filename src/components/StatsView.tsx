import { useState } from 'react';
import { ANALYTICS_PROVIDERS, PROVIDER_LABEL } from '../config/analytics';
import { readLocalStats, resetLocalStats } from '../lib/analytics';
import { courses } from '../data/courses';
import { CloseIcon } from './Icons';

const EVENT_LABEL: Record<string, string> = {
  booking_click: '예약 버튼 클릭',
  course_open: '골프장 상세 열기',
  review_submit: '후기 등록',
  fee_mode_toggle: '주중/주말 전환',
};
const DEST_LABEL: Record<string, string> = { partner: '제휴', official: '공식', search: '네이버 검색' };
const p2 = (n: number) => String(n).padStart(2, '0');
/** ISO → 기기 현지 시각 'MM-DD HH:mm' */
const localTime = (iso: string) => {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return `${p2(d.getMonth() + 1)}-${p2(d.getDate())} ${p2(d.getHours())}:${p2(d.getMinutes())}`;
};
const nameOf = (id: string) => courses.find((c) => c.id === id)?.name ?? id;

/** 숨은 점검 화면 (#stats). 이 기기에 쌓인 로컬 카운트만 보여준다. */
export function StatsView({ onClose }: { onClose: () => void }) {
  const [stats, setStats] = useState(readLocalStats);
  const events = Object.keys(EVENT_LABEL);
  const topCourses = Object.entries(stats.bookingByCourse)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10);

  return (
    <div className="stats-view" role="dialog" aria-modal="true" aria-label="로컬 통계">
      <div className="stats-head">
        <div>
          <h2>로컬 통계</h2>
          <p className="muted xsmall">
            이 기기에서만 센 값이에요 · {new Date(stats.since).toLocaleDateString('ko-KR')}부터 · 외부 전송:{' '}
            {ANALYTICS_PROVIDERS.length ? ANALYTICS_PROVIDERS.map((p) => PROVIDER_LABEL[p]).join(', ') : PROVIDER_LABEL.none}
          </p>
        </div>
        <button type="button" className="icon-btn" aria-label="닫기" onClick={onClose}>
          <CloseIcon size={22} />
        </button>
      </div>

      <div className="stats-body">
        <section className="card">
          <h3>이벤트</h3>
          <ul className="stats-list">
            {events.map((e) => (
              <li key={e} data-event={e}>
                <span>
                  {EVENT_LABEL[e]} <code>{e}</code>
                </span>
                <b className="stats-num">{stats.totals[e] ?? 0}</b>
              </li>
            ))}
          </ul>
        </section>

        <section className="card">
          <h3>예약 클릭 목적지</h3>
          <ul className="stats-list">
            {Object.keys(DEST_LABEL).map((d) => (
              <li key={d}>
                <span>{DEST_LABEL[d]}</span>
                <b className="stats-num">{stats.breakdown[`booking_click:${d}`] ?? 0}</b>
              </li>
            ))}
          </ul>
          {topCourses.length > 0 && (
            <>
              <h4>골프장별</h4>
              <ul className="stats-list">
                {topCourses.map(([id, n]) => (
                  <li key={id}>
                    <span>{nameOf(id)}</span>
                    <b className="stats-num">{n}</b>
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>

        <section className="card">
          <h3>최근 {stats.recent.length}건</h3>
          {stats.recent.length === 0 ? (
            <p className="muted small">아직 기록이 없어요.</p>
          ) : (
            <ol className="stats-recent">
              {stats.recent.map((r, i) => (
                <li key={`${r.t}-${i}`}>
                  <time dateTime={r.t}>{localTime(r.t)}</time> <code>{r.e}</code>{' '}
                  <span className="muted">{Object.values(r.p).join(' · ')}</span>
                </li>
              ))}
            </ol>
          )}
        </section>

        <button
          type="button"
          className="btn btn-ghost btn-block"
          onClick={() => {
            resetLocalStats();
            setStats(readLocalStats());
          }}
        >
          로컬 카운트 초기화
        </button>
      </div>
    </div>
  );
}
