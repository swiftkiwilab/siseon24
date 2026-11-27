import { useState } from 'react';
import type { Review } from '../types';
import { formatDate, toManwon } from '../lib/format';
import { RATING_KEYS, RATING_LABEL } from '../lib/stats';
import { Mascot } from './Mascot';
import { Stars } from './StarRating';

const PAGE = 5;

export function ReviewList({ reviews, userReviewIds }: { reviews: Review[]; userReviewIds: Set<string> }) {
  const [shown, setShown] = useState(PAGE);
  if (!reviews.length)
    return (
      <div className="review-empty">
        <Mascot size={64} />
        <p className="muted small">첫 번째 후기를 남겨주세요.</p>
      </div>
    );
  return (
    <>
      <ul className="reviews">
        {reviews.slice(0, shown).map((r) => {
          const overall = (r.ratings.green + r.ratings.caddie + r.ratings.facility + r.ratings.value) / 4;
          return (
            <li key={r.id} className="review">
              <div className="review-top">
                <span className="review-author">
                  {r.author}
                  {userReviewIds.has(r.id) && <span className="tag tag-mine">내 후기</span>}
                </span>
                <Stars value={overall} size={13} />
              </div>
              <div className="review-meta muted xsmall">
                {formatDate(r.playedOn)} 라운드
                {r.teeTime && ` · ${r.teeTime}`}
                {r.paidFee ? ` · 실제 ${toManwon(r.paidFee)}원` : ''}
              </div>
              <p className="review-text">{r.text}</p>
              <div className="review-scores xsmall">
                {RATING_KEYS.map((k) => (
                  <span key={k}>
                    {RATING_LABEL[k]} <b>{r.ratings[k]}</b>
                  </span>
                ))}
              </div>
            </li>
          );
        })}
      </ul>
      {reviews.length > shown && (
        <button type="button" className="btn btn-ghost btn-block" onClick={() => setShown((s) => s + PAGE * 2)}>
          후기 더보기 ({reviews.length - shown})
        </button>
      )}
    </>
  );
}
