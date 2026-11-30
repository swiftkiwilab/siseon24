import type { Course, Review } from '../types';
import { FEE_MODE_LABEL, formatWon, toManwon, type FeeMode } from '../lib/format';
import { officialSheetOf } from '../lib/fees';
import { ANALYTICS_PROVIDERS, EXTERNAL_ANALYTICS_ON, PROVIDER_LABEL } from '../config/analytics';
import { RATING_KEYS, RATING_LABEL, feeTrendInsight, summarizeRatings } from '../lib/stats';
import { AdSlot } from './AdSlot';
import { BookingButton } from './BookingButton';
import { FeeTableCard, ReportedFeesCard, SourceChip } from './FeeTable';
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
          {course.region} ·{' '}
          {course.feeStatus === 'dynamic' ? (
            <b className="fee-inline">실시간 변동 요금</b>
          ) : (
            <>
              {FEE_MODE_LABEL[mode]} <b className="fee-inline">{toManwon(course.greenFee[mode])}원</b>{' '}
              <SourceChip kind={course.feeStatus === 'official' ? 'official' : 'demo'} />
            </>
          )}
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
  const sheet = officialSheetOf(course.id);
  const dynamic = course.feeStatus === 'dynamic';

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
          <div key={m} className={`fee-card${m === mode ? ' is-on' : ''}${course.feeStatus === 'demo' ? ' is-demo' : ''}`}>
            <span className="fee-card-label">{FEE_MODE_LABEL[m]} 그린피</span>
            <strong>{dynamic ? '변동' : formatWon(course.greenFee[m])}</strong>
          </div>
        ))}
      </div>
      <p className="muted xsmall">
        {course.feeStatus === 'official'
          ? '공식 기준요금 · 비회원 18홀 1인 · 카트비/캐디피 별도'
          : dynamic
            ? '실시간 변동 요금 · 공식 예약 페이지에서 확인'
            : '데모 가격 · 18홀 1인 기준 · 카트비/캐디피 별도'}
      </p>

      <BookingButton course={course} />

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

      <FeeTableCard course={course} sheet={sheet} mode={mode} />

      <section className="card">
        <div className="card-head">
          <h3>{FEE_MODE_LABEL[mode]} 그린피 추이</h3>
          <span className="muted xsmall">
            최근 12개월 <SourceChip kind="demo" />
          </span>
        </div>
        <p className="muted xsmall trend-demo-note">
          월별 추이는 아직 수집 전이라 데모 곡선이에요{course.feeStatus === 'official' ? ' (이번 달 = 공식 기준요금)' : ''}.
        </p>
        {insight && course.feeStatus === 'demo' && <p className={`insight insight-${insightTone}`}>{insightText}</p>}
        <FeeTrendChart history={course.feeHistory} mode={mode} current={course.greenFee[mode]} />
      </section>

      <ReportedFeesCard course={course} sheet={sheet} reviews={reviews} />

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

      <AdSlot onHouseAction={onWriteReview} />

      {EXTERNAL_ANALYTICS_ON && (
        <p className="analytics-note muted xsmall">
          익명 이용 통계({ANALYTICS_PROVIDERS.map((p) => PROVIDER_LABEL[p]).join(', ')})를 모아요 ·
          닉네임·후기 내용은 보내지 않아요
        </p>
      )}
    </div>
  );
}
