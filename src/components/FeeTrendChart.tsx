import { useMemo, useState } from 'react';
import type { FeePoint } from '../types';
import { FEE_MODE_LABEL, monthLabel, toManwon, formatWon, type FeeMode } from '../lib/format';

interface Props {
  history: FeePoint[];
  mode: FeeMode;
  current: number;
}

const W = 340;
const H = 150;
const PAD = { l: 34, r: 12, t: 16, b: 24 };

/** Single-series 12-month line (selected fee mode) with avg reference line and tap/hover tooltip. */
export function FeeTrendChart({ history, mode, current }: Props) {
  const [hover, setHover] = useState<number | null>(null);
  const data = useMemo(() => history.filter((p) => Number.isFinite(p[mode]) && p[mode] > 0), [history, mode]);

  const geom = useMemo(() => {
    if (data.length < 2) return null;
    const vals = data.map((p) => p[mode]);
    const avg = vals.reduce((a, b) => a + b, 0) / vals.length;
    let lo = Math.min(...vals, current, avg);
    let hi = Math.max(...vals, current, avg);
    const span = Math.max(hi - lo, 20000);
    lo = Math.floor((lo - span * 0.15) / 10000) * 10000;
    hi = Math.ceil((hi + span * 0.15) / 10000) * 10000;
    const iw = W - PAD.l - PAD.r;
    const ih = H - PAD.t - PAD.b;
    const x = (i: number) => PAD.l + (i / (data.length - 1)) * iw;
    const y = (v: number) => PAD.t + (1 - (v - lo) / (hi - lo)) * ih;
    const pts = vals.map((v, i) => [x(i), y(v)] as const);
    const line = pts.map(([px, py], i) => `${i ? 'L' : 'M'}${px.toFixed(1)},${py.toFixed(1)}`).join('');
    const area = `${line}L${x(data.length - 1).toFixed(1)},${PAD.t + ih}L${PAD.l},${PAD.t + ih}Z`;
    const ticks = [lo, (lo + hi) / 2, hi];
    const minI = vals.indexOf(Math.min(...vals));
    const maxI = vals.indexOf(Math.max(...vals));
    return { vals, avg, x, y, pts, line, area, ticks, iw, ih, minI, maxI };
  }, [data, mode, current]);

  if (!geom) return <p className="muted small">요금 추이 데이터가 부족해요.</p>;

  const { vals, avg, x, y, pts, line, area, ticks, ih, minI, maxI } = geom;
  const last = data.length - 1;
  const hi = hover ?? null;

  const pick = (clientX: number, rect: DOMRect) => {
    const sx = ((clientX - rect.left) / rect.width) * W;
    const i = Math.round(((sx - PAD.l) / (W - PAD.l - PAD.r)) * last);
    setHover(Math.max(0, Math.min(last, i)));
  };

  return (
    <div className="trend">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="trend-svg"
        role="img"
        aria-label={`최근 12개월 ${FEE_MODE_LABEL[mode]} 그린피 추이`}
        onPointerMove={(e) => pick(e.clientX, e.currentTarget.getBoundingClientRect())}
        onPointerDown={(e) => pick(e.clientX, e.currentTarget.getBoundingClientRect())}
        onPointerLeave={(e) => e.pointerType === 'mouse' && setHover(null)}
      >
        <defs>
          <linearGradient id="trendFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.18" />
            <stop offset="100%" stopColor="var(--accent)" stopOpacity="0" />
          </linearGradient>
        </defs>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={PAD.l} x2={W - PAD.r} y1={y(t)} y2={y(t)} className="trend-grid" />
            <text x={PAD.l - 6} y={y(t) + 3.5} className="trend-axis" textAnchor="end">
              {toManwon(t)}
            </text>
          </g>
        ))}
        <line x1={PAD.l} x2={W - PAD.r} y1={y(avg)} y2={y(avg)} className="trend-avg" />
        <path d={area} fill="url(#trendFill)" />
        <path d={line} className="trend-line" />
        {data.map((p, i) =>
          i % 3 === last % 3 || i === 0 ? (
            <text key={p.month} x={x(i)} y={PAD.t + ih + 16} className="trend-axis" textAnchor="middle">
              {monthLabel(p.month)}
            </text>
          ) : null,
        )}
        {/* selective direct labels: min & max */}
        {minI !== maxI &&
          [minI, maxI].map((i) => (
            <text
              key={`l${i}`}
              x={Math.min(W - PAD.r - 14, Math.max(PAD.l + 14, pts[i][0]))}
              y={i === maxI ? pts[i][1] - 8 : pts[i][1] + 15}
              className="trend-point-label"
              textAnchor="middle"
            >
              {toManwon(vals[i])}
            </text>
          ))}
        <circle cx={pts[last][0]} cy={pts[last][1]} r={4.5} className="trend-dot" />
        {hi != null && (
          <g>
            <line x1={pts[hi][0]} x2={pts[hi][0]} y1={PAD.t} y2={PAD.t + ih} className="trend-cross" />
            <circle cx={pts[hi][0]} cy={pts[hi][1]} r={5} className="trend-dot" />
          </g>
        )}
      </svg>
      <div className="trend-caption">
        <span className="trend-key trend-key-line" /> {FEE_MODE_LABEL[mode]} 월평균
        <span className="trend-key trend-key-avg" /> 12개월 평균 {toManwon(avg)}원
      </div>
      {hi != null && (
        <div
          className="trend-tip"
          style={{ left: `${(pts[hi][0] / W) * 100}%`, transform: `translateX(${hi > last / 2 ? '-100%' : '0'})` }}
        >
          <b>{data[hi].month.replace('-', '.')}</b> {formatWon(vals[hi])}
        </div>
      )}
    </div>
  );
}
