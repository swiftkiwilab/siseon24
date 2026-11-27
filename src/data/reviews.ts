/**
 * 시드 리뷰 (프로토타입용)
 *
 * - 모든 리뷰·닉네임·제보 그린피는 DEMO 데이터입니다. 실제 이용자의 후기가 아닙니다.
 * - 골프장 이름/위치(courses.ts)는 공개 정보지만, 리뷰 내용은 일반적인 표현만 사용하며
 *   특정 직원·사건에 대한 사실 주장을 담고 있지 않습니다.
 * - 시드 고정 난수로 생성되므로 새로고침해도 결과가 동일합니다.
 */
import type { RatingBreakdown, Review } from '../types';
import { courses } from './courses';

function mulberry32(seed: number): () => number {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rand = mulberry32(20261127);
const int = (lo: number, hi: number) => lo + Math.floor(rand() * (hi - lo + 1));
const pick = <T>(arr: readonly T[]): T => arr[Math.floor(rand() * arr.length)];
const clamp = (n: number) => Math.max(1, Math.min(5, n));

const NICK_PREFIX = [
  '주말골퍼', '백돌이', '보기플레이어', '싱글꿈나무', '라베갱신', '새벽티업', '골린이', '드라이버장인',
  '퍼팅요정', '버디사냥꾼', '양파탈출', '구력10년', '아이언맨', '숏게임러', '필드나들이', '장타자',
  '굿샷', '파세이브', '머리올리기', '스크린탈출', '오비주의', '페어웨이킵', '벙커탈출', '홀인원기원',
];
const NICK_SUFFIX = ['', '77', '88', '_kim', '_lee', '23', '_park', '99', '01', '_j', '365', '_go', '7'];

// 문장 조각: 각 항목의 점수대에 맞는 표현만 고른다.
const T = {
  greenGood: [
    '그린 스피드가 빠르고 일정해서 퍼팅하는 재미가 있었어요.',
    '그린 관리가 정말 잘 되어 있었습니다.',
    '그린 상태가 좋아서 굴러가는 게 예측대로였어요.',
  ],
  greenMid: [
    '그린은 무난한 편이었어요.',
    '그린 스피드가 조금 느렸지만 플레이에 지장은 없었습니다.',
  ],
  greenBad: [
    '그린에 보수 자국이 많아서 아쉬웠어요.',
    '그린이 많이 느리고 군데군데 상태가 별로였습니다.',
  ],
  fairwayGood: [
    '페어웨이 잔디가 촘촘해서 아이언 치기 편했어요.',
    '페어웨이가 넓고 관리가 잘 되어 있었어요.',
  ],
  fairwayMid: ['페어웨이 상태는 시즌 감안하면 무난했어요.'],
  fairwayBad: ['페어웨이 디봇이 많아서 라이가 좋지 않았어요.'],
  hard: [
    '업다운이 심하고 해저드가 많아서 난이도가 꽤 있습니다.',
    '블라인드 홀이 많아 처음 가면 어렵게 느껴질 수 있어요.',
    '페어웨이가 좁아서 티샷 부담이 컸어요.',
  ],
  easy: [
    '전체적으로 평탄해서 초보자도 부담 없이 칠 수 있어요.',
    '코스가 넓고 무난해서 스코어가 잘 나오는 편이에요.',
  ],
  diffMid: ['난이도는 적당해서 편하게 즐기기 좋았어요.', '쉬운 홀과 어려운 홀이 적당히 섞여 있어요.'],
  caddieGood: [
    '캐디님이 거리랑 라인을 잘 봐주셔서 편하게 쳤습니다.',
    '캐디 서비스가 친절하고 진행도 매끄러웠어요.',
  ],
  caddieMid: ['캐디 서비스는 평범했어요.'],
  caddieBad: ['진행을 너무 재촉하는 느낌이라 조금 아쉬웠어요.'],
  facilityGood: [
    '클럽하우스가 깔끔하고 그늘집 음식도 괜찮았어요.',
    '카트가 새것이라 쾌적했고 내비도 잘 됐어요.',
    '라커룸이랑 샤워 시설이 깨끗했습니다.',
  ],
  facilityMid: ['그늘집 메뉴는 평범한데 가격이 좀 있는 편이에요.'],
  facilityBad: [
    '클럽하우스가 오래돼서 시설이 낡은 느낌이에요.',
    '카트 상태가 좋지 않았고 그늘집 대기가 길었어요.',
  ],
  valueGood: [
    '이 가격에 이 정도면 가성비 훌륭합니다.',
    '그린피 대비 만족도가 높아서 재방문 의사 있어요.',
  ],
  valueMid: ['가격은 주변 시세랑 비슷한 수준이에요.'],
  valueBad: [
    '그린피가 비싼 편이라 가성비는 아쉽네요.',
    '이 가격이면 다른 곳도 고려해볼 것 같아요.',
  ],
  overallGood: ['전반적으로 만족스러운 라운드였습니다.', '다음 시즌에 또 오고 싶어요.'],
  overallBad: ['기대보다는 아쉬운 라운드였어요.'],
} as const;

function sentenceFor(aspect: string, r: RatingBreakdown): string {
  switch (aspect) {
    case 'green':
      return pick(r.green >= 4 ? T.greenGood : r.green === 3 ? T.greenMid : T.greenBad);
    case 'fairway':
      return pick(r.green >= 4 ? T.fairwayGood : r.green === 3 ? T.fairwayMid : T.fairwayBad);
    case 'difficulty':
      return pick(r.difficulty >= 4 ? T.hard : r.difficulty === 3 ? T.diffMid : T.easy);
    case 'caddie':
      return pick(r.caddie >= 4 ? T.caddieGood : r.caddie === 3 ? T.caddieMid : T.caddieBad);
    case 'facility':
      return pick(r.facility >= 4 ? T.facilityGood : r.facility === 3 ? T.facilityMid : T.facilityBad);
    default:
      return pick(r.value >= 4 ? T.valueGood : r.value === 3 ? T.valueMid : T.valueBad);
  }
}

function makeRatings(mood: number, isPremium: boolean): RatingBreakdown {
  // mood: course/visit quality center, 2..5
  const j = () => clamp(Math.round(mood + (rand() - 0.5) * 2));
  const ratings = { green: j(), difficulty: int(2, 5), caddie: j(), facility: j(), value: j() };
  if (isPremium) ratings.value = clamp(ratings.value - 1); // 비싼 곳은 가성비 점수 낮게
  return ratings;
}

function buildText(r: RatingBreakdown): string {
  const avg = (r.green + r.caddie + r.facility + r.value) / 4;
  const aspects = ['green', 'fairway', 'difficulty', 'caddie', 'facility', 'value'];
  // shuffle (deterministic)
  for (let i = aspects.length - 1; i > 0; i--) {
    const k = Math.floor(rand() * (i + 1));
    [aspects[i], aspects[k]] = [aspects[k], aspects[i]];
  }
  const n = int(1, 3);
  const parts = aspects.slice(0, n).map((a) => sentenceFor(a, r));
  if (n < 3 && rand() < 0.4) {
    if (avg >= 4) parts.push(pick(T.overallGood));
    else if (avg <= 2.5) parts.push(pick(T.overallBad));
  }
  return parts.join(' ');
}

const pad = (n: number) => String(n).padStart(2, '0');
const DAYS_IN_MONTH: Record<number, number> = { 6: 30, 7: 31, 8: 31, 9: 30, 10: 31, 11: 26 };
const TEE_TIMES = ['새벽', '오전', '오전', '오후', '오후', '야간'] as const;

// 리뷰가 많이 달리는 "인기" 골프장 (수도권 + 관광지 위주)
const POPULAR = new Set([
  '레이크사이드CC', '남서울CC', '클럽72 (구 스카이72)', '베어즈베스트 청라', '오크밸리CC',
  '뉴서울CC', '몽베르CC', '360도CC', '블랙스톤 제주', '핀크스GC', '테디밸리GC',
  '아시아드CC', '군산CC', '비발디파크CC',
]);

function generate(): Review[] {
  const out: Review[] = [];
  let seq = 1;
  for (const c of courses) {
    const count = POPULAR.has(c.name) ? int(5, 8) : pick([0, 0, 1, 1, 1, 2, 2, 3]);
    const mood = 2.6 + rand() * 2.0; // course-level quality tendency
    const isPremium = c.greenFee.weekday >= 240000;
    for (let i = 0; i < count; i++) {
      const month = int(6, 11);
      const day = int(1, DAYS_IN_MONTH[month]);
      const playedOn = `2026-${pad(month)}-${pad(day)}`;
      rand(); // keep the seeded sequence stable for the values below
      const dow = new Date(Date.UTC(2026, month - 1, day)).getUTCDay();
      const weekend = dow === 0 || dow === 6; // match the play date so 주중/주말 grouping is consistent
      const point = c.feeHistory.find((p) => p.month === `2026-${pad(month)}`) ?? c.feeHistory[11];
      const listed = weekend ? point.weekend : point.weekday;
      const paidFee = rand() < 0.8 ? Math.round((listed * (0.92 + rand() * 0.14)) / 5000) * 5000 : undefined;
      const ratings = makeRatings(mood, isPremium);
      const lag = int(0, 3);
      const created = new Date(Date.UTC(2026, month - 1, day + lag, int(0, 14), int(0, 59)));
      const createdAt = created > new Date(Date.UTC(2026, 10, 27)) ? '2026-11-26T12:00:00.000Z' : created.toISOString();
      out.push({
        id: `seed-${String(seq++).padStart(4, '0')}`,
        courseId: c.id,
        author: pick(NICK_PREFIX) + pick(NICK_SUFFIX),
        playedOn,
        createdAt,
        ratings,
        ...(paidFee !== undefined ? { paidFee } : {}),
        teeTime: pick(TEE_TIMES),
        text: buildText(ratings),
      });
    }
  }
  return out;
}

export const seedReviews: Review[] = generate();
