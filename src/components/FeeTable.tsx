import { useMemo, useState, type ReactNode } from 'react';
import type { Course, FeeQuote, OfficialFeeSheet, Review } from '../types';
import { formatWon, toManwon, type FeeMode } from '../lib/format';
import {
  AUDIENCE_LABEL,
  DAY_GROUP_LABEL,
  SLOT_LABEL,
  SLOT_ORDER,
  dayGroupOf,
  feeTableRows,
  officialFeeFor,
  reportQuotesFromReviews,
  type DayGroup,
} from '../lib/fees';

const GROUPS: DayGroup[] = ['weekday', 'weekend'];

/** Small source chip: 공식 / 변동 / 데모 / 제보 */
export function SourceChip({ kind }: { kind: 'official' | 'dynamic' | 'demo' | 'report' }) {
  const text = { official: '공식', dynamic: '변동', demo: '데모', report: '제보' }[kind];
  return <span className={`src-chip src-${kind}`}>{text}</span>;
}

function ExternalLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className="ext-link">
      {children}
      <span aria-hidden="true"> ↗</span>
    </a>
  );
}

function TeamFees({ sheet }: { sheet: OfficialFeeSheet }) {
  if (sheet.cartFee == null && sheet.caddieFee == null) return null;
  const perHead = ((sheet.cartFee ?? 0) + (sheet.caddieFee ?? 0)) / 4;
  return (
    <div className="team-fees">
      {sheet.cartFee != null && (
        <div>
          <span>카트비</span>
          <b>팀당 {formatWon(sheet.cartFee)}</b>
        </div>
      )}
      {sheet.caddieFee != null && (
        <div>
          <span>캐디피</span>
          <b>팀당 {formatWon(sheet.caddieFee)}</b>
        </div>
      )}
      {perHead > 0 && <p className="muted xsmall">4인 1팀 기준 1인당 약 +{toManwon(perHead)}원 (18홀)</p>}
    </div>
  );
}

function DayTabs({ value, onChange }: { value: DayGroup; onChange: (g: DayGroup) => void }) {
  return (
    <div className="seg seg-block fee-tabs" role="tablist" aria-label="요일 구분">
      {GROUPS.map((g) => (
        <button
          key={g}
          type="button"
          role="tab"
          aria-selected={value === g}
          className={value === g ? 'is-on' : ''}
          onClick={() => onChange(g)}
        >
          {DAY_GROUP_LABEL[g]}
        </button>
      ))}
    </div>
  );
}

/** 요금표 카드: 공식 요금표 / 실시간 변동 / 데모 세 가지 상태. */
export function FeeTableCard({ course, sheet, mode }: { course: Course; sheet?: OfficialFeeSheet; mode: FeeMode }) {
  const [group, setGroup] = useState<DayGroup>(mode);
  const rows = useMemo(() => (sheet && !sheet.dynamicPricing ? feeTableRows(sheet, group) : []), [sheet, group]);

  if (course.feeStatus === 'dynamic' && sheet) {
    return (
      <section className="card fee-table-card">
        <div className="card-head">
          <h3>요금표</h3>
          <SourceChip kind="dynamic" />
        </div>
        <div className="dyn-box">
          <strong>실시간 변동 요금</strong>
          <p className="small">
            공식 홈페이지에 고정 그린피표가 없어요. 날짜·시간대별 가격은 공식 예약 페이지에서 확인하세요.
          </p>
          <ExternalLink href={sheet.sourceUrl}>공식 요금·예약 안내 열기</ExternalLink>
        </div>
        <TeamFees sheet={sheet} />
        <p className="fee-foot muted xsmall">
          공식 홈페이지 게시 기준 · 수집 {sheet.fetchedAt.slice(0, 10)}
        </p>
      </section>
    );
  }

  if (course.feeStatus !== 'official' || !sheet) {
    return (
      <section className="card fee-table-card">
        <div className="card-head">
          <h3>요금표</h3>
          <span className="demo-badge">공식 요금 수집 전 · 데모 가격</span>
        </div>
        <ul className="fee-rows is-demo">
          {(['weekday', 'weekend'] as const).map((m) => (
            <li key={m}>
              <span className="fee-row-main">
                {DAY_GROUP_LABEL[m]}
                <small>18홀 · 대표가</small>
              </span>
              <span className="fee-row-fee">{formatWon(course.greenFee[m])}</span>
            </li>
          ))}
        </ul>
        <p className="fee-foot muted xsmall">임의로 만든 데모 값이에요. 실제 요금과 관계없어요.</p>
      </section>
    );
  }

  // 대표가로 쓰인 행 표시 (lib/fees.ts headlineFromSheet 규칙과 같은 대상·홀수)
  const headlineKey = rows.find(
    (r) =>
      !r.season &&
      r.holes === 18 &&
      (r.audience === 'nonmember' || r.audience === 'public') &&
      r.dayType !== 'holiday' &&
      r.fee === course.greenFee[group],
  )?.key;

  return (
    <section className="card fee-table-card">
      <div className="card-head">
        <h3>요금표</h3>
        <SourceChip kind="official" />
      </div>
      <DayTabs value={group} onChange={setGroup} />
      {rows.length === 0 ? (
        <p className="muted small">이 요일 구분의 게시 요금이 없어요.</p>
      ) : (
        <ul className="fee-rows" role="tabpanel">
          {rows.map((r) => (
            <li key={r.key} className={r.key === headlineKey ? 'is-headline' : ''}>
              <span className="fee-row-main">
                {r.audience ? AUDIENCE_LABEL[r.audience] : '일반'}
                {r.dayType === 'holiday' && group === 'weekend' && ' (공휴일)'}
                {r.key === headlineKey && <em className="headline-tag">대표가</em>}
                <small>
                  {r.holes}홀 · {SLOT_LABEL[r.slot]}
                  {r.season ? ` · ${r.season}` : ''}
                </small>
              </span>
              <span className="fee-row-fee">{formatWon(r.fee)}</span>
            </li>
          ))}
        </ul>
      )}
      <TeamFees sheet={sheet} />
      {sheet.referencePrice && (
        <p className="fee-warn xsmall">게시된 값은 ‘기준요금’이에요. 시즌·시간대별로 달라질 수 있어요.</p>
      )}
      <p className="fee-foot muted xsmall">
        공식 기준요금 · {sheet.effectiveFrom ? `적용일 ${sheet.effectiveFrom}` : '적용일 미표기'} · 수집{' '}
        {sheet.fetchedAt.slice(0, 10)} · <ExternalLink href={sheet.sourceUrl}>출처: 공식 홈페이지</ExternalLink>
        <br />
        1인 기준 · 실제 결제가와 다를 수 있어요.
      </p>
    </section>
  );
}

interface ReportRow {
  key: string;
  group: DayGroup;
  slot: FeeQuote['slot'];
  avg: number;
  count: number;
  /** (avg paid / avg reference) - 1, in % */
  diffPct?: number;
}

/** 실제 낸 그린피(제보) 카드: 요일 구분 × 시간대별 평균, 공식가(없으면 데모 대표가) 대비. */
export function ReportedFeesCard({ course, sheet, reviews }: { course: Course; sheet?: OfficialFeeSheet; reviews: Review[] }) {
  const quotes = useMemo(() => reportQuotesFromReviews(reviews), [reviews]);
  const refKind: 'official' | 'demo' | null =
    course.feeStatus === 'official' ? 'official' : course.feeStatus === 'demo' ? 'demo' : null;

  const rows = useMemo<ReportRow[]>(() => {
    const map = new Map<string, { group: DayGroup; slot: FeeQuote['slot']; fees: number[]; refs: number[] }>();
    for (const q of quotes) {
      const group = dayGroupOf(q.dayType);
      const key = `${group}|${q.slot}`;
      let e = map.get(key);
      if (!e) map.set(key, (e = { group, slot: q.slot, fees: [], refs: [] }));
      e.fees.push(q.fee);
      const ref =
        refKind === 'official' ? officialFeeFor(sheet, q.dayType, q.slot) : refKind === 'demo' ? course.greenFee[group] : undefined;
      if (ref) e.refs.push(ref);
    }
    const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
    return [...map.entries()]
      .map(([key, e]) => {
        const avg = mean(e.fees);
        // 모든 제보에 기준가가 있을 때만 비교
        const diffPct = e.refs.length === e.fees.length ? (avg / mean(e.refs) - 1) * 100 : undefined;
        return { key, group: e.group, slot: e.slot, avg, count: e.fees.length, diffPct };
      })
      .sort((a, b) => GROUPS.indexOf(a.group) - GROUPS.indexOf(b.group) || SLOT_ORDER.indexOf(a.slot) - SLOT_ORDER.indexOf(b.slot));
  }, [quotes, refKind, sheet, course]);

  const total = quotes.length;
  const overall = total ? quotes.reduce((a, q) => a + q.fee, 0) / total : 0;
  const refLabel = refKind === 'official' ? '공식가' : '데모가';

  return (
    <section className="card">
      <div className="card-head">
        <h3>실제 낸 그린피</h3>
        <span className="muted xsmall">후기 제보 {total}건</span>
      </div>
      {total === 0 ? (
        <p className="muted small">아직 제보가 없어요. 후기를 쓰면서 실제 낸 금액을 알려주세요.</p>
      ) : (
        <div className="paid">
          <div className="paid-main">
            평균 <strong>{formatWon(overall)}</strong>
          </div>
          <ul className="report-rows">
            {rows.map((r) => (
              <li key={r.key}>
                <span className="report-when">
                  {DAY_GROUP_LABEL[r.group]} · {r.slot === 'all' ? '시간대 미상' : SLOT_LABEL[r.slot]}
                </span>
                <span className="report-avg">
                  {toManwon(r.avg)}원 <small>({r.count}건)</small>
                </span>
                {r.diffPct != null && refKind && (
                  <em
                    className={`report-diff ${Math.abs(r.diffPct) < 1 ? 'even' : r.diffPct < 0 ? 'down' : 'up'}${
                      refKind === 'demo' ? ' is-demo' : ''
                    }`}
                  >
                    {refLabel} 대비{' '}
                    {Math.abs(r.diffPct) < 1 ? '±0%' : `${r.diffPct < 0 ? '-' : '+'}${Math.round(Math.abs(r.diffPct))}%`}
                  </em>
                )}
              </li>
            ))}
          </ul>
          <p className="muted xsmall report-foot">
            라운드 날짜로 주중/주말·공휴일, 티타임으로 시간대를 나눴어요.
            {refKind === 'official' && ' 공식가는 비회원 18홀 기준.'}
            {refKind === 'demo' && ' 비교 기준은 데모 대표가예요.'}
            {course.feeStatus === 'dynamic' && ' 실시간 변동 요금이라 정가 비교는 하지 않아요.'}
          </p>
        </div>
      )}
    </section>
  );
}
