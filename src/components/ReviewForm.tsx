import { useState, type FormEvent } from 'react';
import type { Course, RatingBreakdown, Review } from '../types';
import { makeId, todayYMD } from '../lib/format';
import { RATING_KEYS, RATING_LABEL } from '../lib/stats';
import { CloseIcon } from './Icons';
import { StarInput } from './StarRating';

type TeeTime = NonNullable<Review['teeTime']>;
const TEE_TIMES: TeeTime[] = ['새벽', '오전', '오후', '야간'];
const MIN_TEXT = 10;
const MAX_TEXT = 1000;

interface Props {
  course: Course;
  onSubmit: (r: Review) => void;
  onClose: () => void;
}

type Errors = Partial<Record<'author' | 'playedOn' | 'teeTime' | 'ratings' | 'paidFee' | 'text', string>>;

export function ReviewForm({ course, onSubmit, onClose }: Props) {
  const [author, setAuthor] = useState('');
  const [playedOn, setPlayedOn] = useState(todayYMD());
  const [teeTime, setTeeTime] = useState<TeeTime | null>(null);
  const [ratings, setRatings] = useState<Record<keyof RatingBreakdown, number>>({
    green: 0,
    difficulty: 0,
    caddie: 0,
    facility: 0,
    value: 0,
  });
  const [paid, setPaid] = useState('');
  const [text, setText] = useState('');
  const [errors, setErrors] = useState<Errors>({});
  const [touched, setTouched] = useState(false);

  const validate = (): Errors => {
    const e: Errors = {};
    const a = author.trim();
    if (!a) e.author = '닉네임을 입력해 주세요.';
    else if (a.length > 20) e.author = '닉네임은 20자 이내로 입력해 주세요.';
    if (!/^\d{4}-\d{2}-\d{2}$/.test(playedOn)) e.playedOn = '라운드 날짜를 선택해 주세요.';
    else if (playedOn > todayYMD()) e.playedOn = '미래 날짜는 선택할 수 없어요.';
    else if (playedOn < '2000-01-01') e.playedOn = '날짜를 확인해 주세요.';
    if (!teeTime) e.teeTime = '티타임을 선택해 주세요.';
    if (RATING_KEYS.some((k) => !ratings[k])) e.ratings = '모든 항목의 별점을 선택해 주세요.';
    if (paid.trim()) {
      const n = Number(paid.replace(/,/g, ''));
      if (!Number.isFinite(n) || n <= 0) e.paidFee = '금액을 숫자로 입력해 주세요.';
      else if (n < 3 || n > 100) e.paidFee = '3만 ~ 100만원 사이로 입력해 주세요.';
    }
    const t = text.trim();
    if (t.length < MIN_TEXT) e.text = `후기는 ${MIN_TEXT}자 이상 써 주세요. (현재 ${t.length}자)`;
    else if (t.length > MAX_TEXT) e.text = `후기는 ${MAX_TEXT}자 이내로 써 주세요.`;
    return e;
  };

  const liveErrors = touched ? validate() : errors;

  const submit = (ev: FormEvent) => {
    ev.preventDefault();
    setTouched(true);
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) {
      const first = document.querySelector('.review-form .field-error');
      first?.scrollIntoView({ block: 'center', behavior: 'smooth' });
      return;
    }
    const paidNum = paid.trim() ? Math.round(Number(paid.replace(/,/g, '')) * 10000) : undefined;
    onSubmit({
      id: makeId(),
      courseId: course.id,
      author: author.trim(),
      playedOn,
      createdAt: new Date().toISOString(),
      ratings: { ...ratings },
      paidFee: paidNum,
      teeTime: teeTime ?? undefined,
      text: text.trim(),
    });
  };

  const err = (k: keyof Errors) =>
    liveErrors[k] ? (
      <p className="field-error" role="alert">
        {liveErrors[k]}
      </p>
    ) : null;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <form
        className="modal review-form"
        onSubmit={submit}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="rf-title"
        noValidate
      >
        <header className="modal-head">
          <div>
            <h2 id="rf-title">후기 쓰기</h2>
            <p className="muted small">{course.name}</p>
          </div>
          <button type="button" className="icon-btn" aria-label="닫기" onClick={onClose}>
            <CloseIcon size={22} />
          </button>
        </header>

        <div className="modal-body">
          <div className="field">
            <label htmlFor="rf-author">닉네임</label>
            <input
              id="rf-author"
              value={author}
              maxLength={30}
              onChange={(e) => setAuthor(e.target.value)}
              placeholder="예) 주말골퍼"
              autoComplete="nickname"
            />
            {err('author')}
          </div>

          <div className="field">
            <label htmlFor="rf-date">라운드 날짜</label>
            <input id="rf-date" type="date" value={playedOn} max={todayYMD()} onChange={(e) => setPlayedOn(e.target.value)} />
            {err('playedOn')}
          </div>

          <div className="field">
            <span className="label" id="rf-tee">
              티타임
            </span>
            <div className="seg seg-block" role="radiogroup" aria-labelledby="rf-tee">
              {TEE_TIMES.map((t) => (
                <button
                  key={t}
                  type="button"
                  role="radio"
                  aria-checked={teeTime === t}
                  className={teeTime === t ? 'is-on' : ''}
                  onClick={() => setTeeTime(t)}
                >
                  {t}
                </button>
              ))}
            </div>
            {err('teeTime')}
          </div>

          <div className="field">
            <span className="label">항목별 평가</span>
            <ul className="rating-inputs">
              {RATING_KEYS.map((k) => (
                <li key={k}>
                  <span id={`rf-r-${k}`} className="rating-input-label">
                    {RATING_LABEL[k]}
                    {k === 'difficulty' && <small>높을수록 어려움</small>}
                  </span>
                  <StarInput
                    id={`rf-r-${k}`}
                    label={RATING_LABEL[k]}
                    value={ratings[k]}
                    onChange={(v) => setRatings((r) => ({ ...r, [k]: v }))}
                  />
                </li>
              ))}
            </ul>
            {err('ratings')}
          </div>

          <div className="field">
            <label htmlFor="rf-paid">
              실제 낸 그린피 <span className="optional">선택</span>
            </label>
            <div className="input-suffix">
              <input
                id="rf-paid"
                inputMode="decimal"
                value={paid}
                onChange={(e) => setPaid(e.target.value.replace(/[^0-9.,]/g, ''))}
                placeholder="예) 19.5"
              />
              <span>만원</span>
            </div>
            <p className="hint">1인 그린피만 입력해 주세요 (카트비·캐디피 제외)</p>
            {err('paidFee')}
          </div>

          <div className="field">
            <label htmlFor="rf-text">후기</label>
            <textarea
              id="rf-text"
              rows={5}
              value={text}
              maxLength={MAX_TEXT + 50}
              onChange={(e) => setText(e.target.value)}
              placeholder="그린 상태, 진행 속도, 캐디 서비스 등 라운드 경험을 들려주세요 (10자 이상)"
            />
            <div className="counter xsmall muted">
              {text.trim().length} / {MAX_TEXT}
            </div>
            {err('text')}
          </div>
        </div>

        <footer className="modal-foot">
          <button type="submit" className="btn btn-primary btn-block btn-lg">
            후기 등록
          </button>
        </footer>
      </form>
    </div>
  );
}
