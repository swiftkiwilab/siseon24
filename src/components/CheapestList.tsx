import type { Course } from '../types';
import { FEE_MODE_LABEL, feeShortLabel, hasKnownFee, type FeeMode } from '../lib/format';
import { PRICE_COLORS, PRICE_INKS, type PriceScale } from '../lib/priceScale';
import { BookingMini } from './BookingButton';
import { HeartIcon } from './Icons';

interface Props {
  courses: Course[]; // already sorted
  mode: FeeMode;
  scale: PriceScale;
  favorites: Set<string>;
  onPick: (c: Course) => void;
}

export function CheapestListHeader({ count, mode, onClose }: { count: number; mode: FeeMode; onClose: () => void }) {
  return (
    <div className="list-head">
      <div>
        <h2>현재 화면에서 가장 싼 곳</h2>
        <p className="muted small">
          {FEE_MODE_LABEL[mode]} 그린피 낮은 순 · {count}곳
        </p>
      </div>
      <button type="button" className="btn btn-ghost btn-sm" onClick={onClose}>
        지도 보기
      </button>
    </div>
  );
}

export function CheapestList({ courses, mode, scale, favorites, onPick }: Props) {
  if (!courses.length)
    return <p className="empty">현재 화면에 조건에 맞는 골프장이 없어요.<br />지도를 이동하거나 필터를 바꿔보세요.</p>;
  return (
    <ol className="cheap-list">
      {courses.map((c, i) => {
        const known = hasKnownFee(c);
        const b = scale.bucketOf(c.greenFee[mode]);
        return (
          <li key={c.id} className="cheap-row">
            <button type="button" className="cheap-item" onClick={() => onPick(c)}>
              <span className="rank">{i + 1}</span>
              <span className="cheap-main">
                <span className="cheap-name">
                  {c.name}
                  {favorites.has(c.id) && <HeartIcon size={13} filled className="fav-mini" />}
                  {c.feeStatus === 'official' && <span className="src-chip src-official">공식</span>}
                </span>
                <span className="muted xsmall">
                  {c.region} · {c.type} · {c.holes}홀{c.noCaddieAvailable ? ' · 노캐디' : ''}
                </span>
              </span>
              <span
                className={`price-badge${known ? '' : ' is-dynamic'}`}
                style={known ? { background: PRICE_COLORS[b], color: PRICE_INKS[b] } : undefined}
              >
                {feeShortLabel(c, mode)}
              </span>
            </button>
            <BookingMini course={c} />
          </li>
        );
      })}
    </ol>
  );
}
