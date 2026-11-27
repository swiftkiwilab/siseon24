import type { Course, Review } from '../types';
import { FEE_MODE_LABEL, formatWon, toManwon, type FeeMode } from '../lib/format';
import { RATING_KEYS, RATING_LABEL, feeTrendInsight, summarizePaidFees, summarizeRatings } from '../lib/stats';
import { FeeTrendChart } from './FeeTrendChart';
import { GlobeIcon, HeartIcon, PencilIcon, PhoneIcon, PinIcon, CloseIcon } from './Icons';
import { ReviewList } from './ReviewList';
import { Stars } from './StarRating';

interface HeaderProps {
  course: Course;
  mode: FeeMode;
  isFav: boolean;
  onToggleFav: () => void;
  onClose: () => void;
}

export function CourseHeader({ course, mode, isFav, onToggleFav, onClose }: HeaderProps) {
  return (
    <div className="detail-head">
      <div className="detail-title">
        <div className="detail-tags">
          <span className={`tag ${course.type === '대중제' ? 'tag-public' : 'tag-member'}`}>{course.type}</span>
          <span className="tag">{course.holes}홀</span>
          {course.noCaddieAvailable && <span className="tag tag-nocaddie">노캐디</span>}
        </div>
        <h2>{course.name}</h2>
        <p className="muted small">
          {course.region} · {FEE_MODE_LABEL[mode]} <b className="fee-inline">{toManwon(course.greenFee[mode])}원</b>
        </p>
      </div>
      <div className="detail-actions">
        <button
          type="button"
          className={`icon-btn fav-btn${isFav ? ' is-on' : ''}`}
          aria-pressed={isFav}
          aria-label={isFav ? '관심 골프장 해제' : '관심 골프장 추가'}
          onClick={onToggleFav}
        >
          <HeartIcon size={22} filled={isFav} />
        </button>
        <button type="button" className="icon-btn" aria-label="닫기" onClick={onClose}>
          <CloseIcon size={22} />
        </button>
      </div>
    </div>
  );
}

interface BodyProps {
  course: Course;
  mode: FeeMode;
  reviews: Review[];
  userReviewIds: Set<string>;
  onWriteReview: () => void;
}

export function CourseBody({ course, mode, reviews, userReviewIds, onWriteReview }: BodyProps) {
  const insight = feeTrendInsight(course, mode);
  const ratings = summarizeRatings(reviews);
  const paid = summarizePaidFees(reviews);

  let insightText = '';
  let insightTone: 'cheap' | 'pricey' | 'even' = 'even';
  if (insight) {
    const p = Math.round(Math.abs(insight.pct));
    if (p < 2) insightText = '지금은 12개월 평균과 비슷한 수준이에요';
    else if (insight.pct < 0) {
      insightText = `지금은 평균 대비 ${p}% 저렴해요`;
      insightTone = 'cheap';
    } else {
      insightText = `지금은 평균 대비 ${p}% 비싸요`;
      insightTone = 'pricey';
    }
  }

  return (
    <div className="detail-body">
      <div className="fee-cards">
        {(['weekday', 'weekend'] as FeeMode[]).map((m) => (
          <div key={m} className={`fee-card${m === mode ? ' is-on' : ''}`}>
            <span className="fee-card-label">{FEE_MODE_LABEL[m]} 그린피</span>
            <strong>{formatWon(course.greenFee[m])}</strong>
          </div>
        ))}
      </div>
      <p className="muted xsmall">18홀 1인 기준 · 카트비/캐디피 별도</p>

      <ul className="info-list">
        <li>
          <PinIcon size={16} />
          <span>{course.address}</span>
        </li>
        {course.phone && (
          <li>
            <PhoneIcon size={16} />
            <a href={`tel:${course.phone.replace(/[^0-9+]/g, '')}`}>{course.phone}</a>
          </li>
        )}
        {course.website && (
          <li>
            <GlobeIcon size={16} />
            <a href={course.website} target="_blank" rel="noopener noreferrer">
              {course.website.replace(/^https?:\/\//, '').replace(/\/$/, '')}
            </a>
          </li>
        )}
      </ul>

      <section className="card">
        <div className="card-head">
          <h3>{FEE_MODE_LABEL[mode]} 그린피 추이</h3>
          <span className="muted xsmall">최근 12개월</span>
        </div>
        {insight && <p className={`insight insight-${insightTone}`}>{insightText}</p>}
        <FeeTrendChart history={course.feeHistory} mode={mode} current={course.greenFee[mode]} />
      </section>

      <section className="card">
        <div className="card-head">
          <h3>실제 낸 그린피</h3>
          <span className="muted xsmall">후기 제보 {paid.all.count}건</span>
        </div>
        {paid.all.count === 0 ? (
          <p className="muted small">아직 제보가 없어요. 후기를 쓰면서 실제 낸 금액을 알려주세요.</p>
        ) : (
          <div className="paid">
            <div className="paid-main">
              평균 <strong>{formatWon(paid.all.avg)}</strong>
            </div>
            <div className="paid-split">
              {(['weekday', 'weekend'] as FeeMode[]).map((m) => {
                const s = paid[m];
                if (!s.count) return null;
                const diff = ((s.avg - course.greenFee[m]) / course.greenFee[m]) * 100;
                return (
                  <span key={m}>
                    {FEE_MODE_LABEL[m]} {toManwon(s.avg)} ({s.count}건)
                    {Math.abs(diff) >= 1 && (
                      <em className={diff < 0 ? 'down' : 'up'}>
                        {' '}
                        정가 대비 {diff < 0 ? '▼' : '▲'}
                        {Math.round(Math.abs(diff))}%
                      </em>
                    )}
                  </span>
                );
              })}
            </div>
          </div>
        )}
      </section>

      <section className="card">
        <div className="card-head">
          <h3>평점</h3>
          {ratings.count > 0 && (
            <span className="overall">
              <Stars value={ratings.overall} /> <b>{ratings.overall.toFixed(1)}</b>
              <span className="muted xsmall"> ({ratings.count})</span>
            </span>
          )}
        </div>
        {ratings.count === 0 ? (
          <p className="muted small">아직 평점이 없어요.</p>
        ) : (
          <ul className="bars">
            {RATING_KEYS.map((k) => {
              const v = ratings.averages[k];
              return (
                <li key={k}>
                  <span className="bar-label">
                    {RATING_LABEL[k]}
                    {k === 'difficulty' && <small>높을수록 어려움</small>}
                  </span>
                  <span className="bar-track">
                    <span
                      className={`bar-fill${k === 'difficulty' ? ' is-neutral' : ''}`}
                      style={{ width: `${(v / 5) * 100}%` }}
                    />
                  </span>
                  <span className="bar-value">{v.toFixed(1)}</span>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section className="card card-reviews">
        <div className="card-head">
          <h3>후기 {reviews.length > 0 && <span className="count">{reviews.length}</span>}</h3>
          <button type="button" className="btn btn-primary btn-sm" onClick={onWriteReview}>
            <PencilIcon size={15} /> 후기 쓰기
          </button>
        </div>
        <ReviewList reviews={reviews} userReviewIds={userReviewIds} />
      </section>
    </div>
  );
}
