/**
 * 골프장 목록 (프로토타입용)
 *
 * - 골프장 이름 / 지역 / 주소(시·군 단위) / 좌표 / 홀 수 / 운영형태는 공개된 일반 정보를
 *   바탕으로 한 근사치입니다. 좌표는 OpenStreetMap 골프장(leisure=golf_course) 영역의 중심점으로
 *   보정했습니다(검증 내역: docs/data/coordinates-audit.md). OSM에서 찾지 못한 일부 골프장은 근사치입니다.
 * - 좌표: © OpenStreetMap contributors (ODbL)
 * - 대표 그린피(greenFee):
 *   · 공식 요금표가 수집된 골프장(data/officialFees.ts)은 공식 비회원 18홀 요금에서 도출합니다
 *     (규칙: lib/fees.ts `headlineFromSheet`). feeStatus = 'official'.
 *   · 실시간 변동 요금 골프장은 데모 값을 유지하고 feeStatus = 'dynamic' (UI에서 숫자 대신 '변동').
 *   · 나머지는 DEMO 데이터입니다. feeStatus = 'demo'.
 * - 요금 추이(feeHistory)는 항상 DEMO 데이터입니다. 공식 요금이 있는 골프장은 마지막 달이
 *   공식 대표가와 맞도록 데모 곡선을 비례 조정합니다(차트가 대표가와 어긋나지 않게).
 * - 데모 값은 시드 고정 난수로 생성되므로 새로고침해도 변하지 않습니다.
 */
import type { Course, CourseType, FeePoint, GreenFee, Region } from '../types';
import { OFFICIAL_FEE_SHEETS } from './officialFees';
import { headlineFromSheet } from '../lib/fees';
import { BOOKING_URLS, OFFICIAL_HOMEPAGES } from './bookingLinks';

interface CourseSeed {
  name: string;
  region: Region;
  address: string;
  lat: number;
  lng: number;
  holes: number;
  type: CourseType;
}

// prettier-ignore
const SEEDS: CourseSeed[] = [
  // ── 경기 ──────────────────────────────────────────────
  { name: '레이크사이드CC', region: '경기', address: '경기도 용인시 처인구 모현읍', lat: 37.3102, lng: 127.1624, holes: 54, type: '회원제' },
  { name: '남서울CC', region: '경기', address: '경기도 성남시 분당구 대장동', lat: 37.3822, lng: 127.0828, holes: 18, type: '회원제' },
  { name: '88CC', region: '경기', address: '경기도 용인시 기흥구 청덕동', lat: 37.2830, lng: 127.1450, holes: 36, type: '회원제' },
  { name: '골드CC', region: '경기', address: '경기도 용인시 기흥구 고매동', lat: 37.2180, lng: 127.1383, holes: 36, type: '회원제' },
  { name: '아시아나CC', region: '경기', address: '경기도 용인시 처인구 양지면', lat: 37.2556, lng: 127.2815, holes: 36, type: '회원제' },
  { name: '신원CC', region: '경기', address: '경기도 용인시 처인구 이동읍', lat: 37.1815, lng: 127.2478, holes: 27, type: '회원제' },
  { name: '화산CC', region: '경기', address: '경기도 용인시 처인구 이동읍', lat: 37.1527, lng: 127.2356, holes: 18, type: '회원제' },
  { name: '은화삼CC', region: '경기', address: '경기도 용인시 처인구 남동', lat: 37.2159, lng: 127.2201, holes: 18, type: '회원제' },
  { name: '리베라CC', region: '경기', address: '경기도 화성시 동탄면', lat: 37.1904, lng: 127.1077, holes: 36, type: '회원제' },
  { name: '안양CC', region: '경기', address: '경기도 군포시 부곡동', lat: 37.3381, lng: 126.9425, holes: 18, type: '회원제' },
  { name: '뉴서울CC', region: '경기', address: '경기도 광주시 삼동', lat: 37.4246, lng: 127.2097, holes: 36, type: '회원제' },
  { name: '남촌CC', region: '경기', address: '경기도 광주시 곤지암읍', lat: 37.3513, lng: 127.4189, holes: 18, type: '회원제' },
  { name: '이스트밸리CC', region: '경기', address: '경기도 광주시 도척면', lat: 37.4073, lng: 127.3899, holes: 18, type: '회원제' },
  { name: '블루헤런GC', region: '경기', address: '경기도 여주시 대신면', lat: 37.3832, lng: 127.6485, holes: 18, type: '회원제' },
  { name: '해슬리나인브릿지', region: '경기', address: '경기도 여주시 명품로', lat: 37.2540, lng: 127.6200, holes: 18, type: '회원제' },
  { name: '360도CC', region: '경기', address: '경기도 여주시 가남읍', lat: 37.2971, lng: 127.7372, holes: 18, type: '대중제' },
  { name: '블랙스톤 이천', region: '경기', address: '경기도 이천시 장호원읍', lat: 37.1659, lng: 127.6178, holes: 27, type: '회원제' },
  { name: '비에이비스타CC', region: '경기', address: '경기도 이천시 모가면', lat: 37.1796, lng: 127.4190, holes: 36, type: '회원제' },
  { name: '서서울CC', region: '경기', address: '경기도 파주시 광탄면', lat: 37.7323, lng: 126.8958, holes: 27, type: '회원제' },
  { name: '서원밸리CC', region: '경기', address: '경기도 파주시 광탄면', lat: 37.8214, lng: 126.8898, holes: 18, type: '회원제' },
  { name: '레이크우드CC', region: '경기', address: '경기도 양주시 백석읍', lat: 37.7807, lng: 127.0868, holes: 27, type: '회원제' },
  { name: '한양CC', region: '경기', address: '경기도 고양시 덕양구 원당동', lat: 37.6568, lng: 126.8554, holes: 36, type: '회원제' },
  { name: '크리스탈밸리CC', region: '경기', address: '경기도 가평군 상면', lat: 37.7942, lng: 127.3862, holes: 18, type: '회원제' },
  { name: '프리스틴밸리GC', region: '경기', address: '경기도 가평군 설악면', lat: 37.6556, lng: 127.4523, holes: 18, type: '회원제' },
  { name: '포레스트힐CC', region: '경기', address: '경기도 포천시 화현면', lat: 37.8743, lng: 127.2705, holes: 18, type: '회원제' },
  { name: '일동레이크GC', region: '경기', address: '경기도 포천시 일동면', lat: 37.9300, lng: 127.3162, holes: 18, type: '회원제' },
  { name: '몽베르CC', region: '경기', address: '경기도 포천시 영북면', lat: 38.0827, lng: 127.3064, holes: 36, type: '대중제' },
  // ── 인천 ──────────────────────────────────────────────
  { name: '클럽72 (구 스카이72)', region: '인천', address: '인천광역시 중구 운서동', lat: 37.4812, lng: 126.4707, holes: 72, type: '대중제' },
  { name: '베어즈베스트 청라', region: '인천', address: '인천광역시 서구 청라동', lat: 37.5494, lng: 126.6286, holes: 27, type: '대중제' },
  { name: '잭니클라우스GC코리아', region: '인천', address: '인천광역시 연수구 송도동', lat: 37.3798, lng: 126.6242, holes: 18, type: '회원제' },
  // ── 강원 ──────────────────────────────────────────────
  { name: '오크밸리CC', region: '강원', address: '강원특별자치도 원주시 지정면', lat: 37.4360, lng: 127.8175, holes: 36, type: '회원제' },
  { name: '비발디파크CC', region: '강원', address: '강원특별자치도 홍천군 서면', lat: 37.6478, lng: 127.6817, holes: 18, type: '대중제' },
  { name: '엘리시안강촌CC', region: '강원', address: '강원특별자치도 춘천시 남산면', lat: 37.8263, lng: 127.5795, holes: 18, type: '회원제' },
  { name: '라데나GC', region: '강원', address: '강원특별자치도 춘천시 신동면', lat: 37.8402, lng: 127.7229, holes: 27, type: '회원제' },
  { name: '휘닉스파크GC', region: '강원', address: '강원특별자치도 평창군 봉평면', lat: 37.5882, lng: 128.3380, holes: 18, type: '회원제' },
  { name: '용평CC', region: '강원', address: '강원특별자치도 평창군 대관령면', lat: 37.6485, lng: 128.7051, holes: 18, type: '회원제' },
  { name: '알펜시아 700GC', region: '강원', address: '강원특별자치도 평창군 대관령면', lat: 37.6629, lng: 128.6938, holes: 27, type: '대중제' },
  { name: '설해원 골프코스', region: '강원', address: '강원특별자치도 양양군 손양면', lat: 38.0523, lng: 128.6648, holes: 36, type: '대중제' },
  // ── 충청 / 대전 / 세종 ────────────────────────────────
  { name: '우정힐스CC', region: '충남', address: '충청남도 천안시 동남구 목천읍', lat: 36.7672, lng: 127.2240, holes: 18, type: '회원제' },
  { name: '도고CC', region: '충남', address: '충청남도 아산시 도고면', lat: 36.7789, lng: 126.8905, holes: 18, type: '회원제' },
  { name: '킹스데일GC', region: '충북', address: '충청북도 충주시 앙성면', lat: 37.0191, lng: 127.8139, holes: 27, type: '대중제' },
  { name: '시그너스CC', region: '충북', address: '충청북도 충주시 앙성면', lat: 37.1751, lng: 127.7353, holes: 18, type: '회원제' },
  { name: '레인보우힐스CC', region: '충북', address: '충청북도 음성군 금왕읍', lat: 37.0258, lng: 127.6448, holes: 18, type: '회원제' },
  { name: '유성CC', region: '대전', address: '대전광역시 유성구 덕명동', lat: 36.3551, lng: 127.2934, holes: 18, type: '회원제' },
  { name: '세종에머슨CC', region: '세종', address: '세종특별자치시 전동면', lat: 36.7000, lng: 127.1749, holes: 27, type: '회원제' },
  // ── 전라 / 광주 ───────────────────────────────────────
  { name: '군산CC', region: '전북', address: '전북특별자치도 군산시 옥서면', lat: 35.8936, lng: 126.6542, holes: 81, type: '대중제' },
  { name: '무주덕유산CC', region: '전북', address: '전북특별자치도 무주군 설천면', lat: 35.8838, lng: 127.7237, holes: 18, type: '회원제' },
  { name: '어등산CC', region: '광주', address: '광주광역시 광산구 운수동', lat: 35.1668, lng: 126.7720, holes: 27, type: '대중제' },
  { name: '골프존카운티 화순', region: '전남', address: '전라남도 화순군 화순읍', lat: 34.9715, lng: 126.9092, holes: 18, type: '대중제' },
  { name: '파인비치GL', region: '전남', address: '전라남도 해남군 화원면', lat: 34.6980, lng: 126.2643, holes: 18, type: '회원제' },
  { name: '디오션CC', region: '전남', address: '전라남도 여수시 소호동', lat: 34.6474, lng: 127.6265, holes: 18, type: '대중제' },
  // ── 경상 / 대구 / 부산 / 울산 ──────────────────────────
  { name: '팔공CC', region: '대구', address: '대구광역시 동구 도학동', lat: 35.9904, lng: 128.7248, holes: 18, type: '회원제' },
  { name: '대구CC', region: '경북', address: '경상북도 경산시 진량읍', lat: 35.8659, lng: 128.8113, holes: 36, type: '회원제' },
  { name: '마우나오션CC', region: '경북', address: '경상북도 경주시 양남면', lat: 35.6845, lng: 129.3724, holes: 18, type: '회원제' },
  { name: '아시아드CC', region: '부산', address: '부산광역시 기장군 일광읍', lat: 35.2844, lng: 129.2407, holes: 27, type: '대중제' },
  { name: '동래베네스트GC', region: '부산', address: '부산광역시 금정구 선동', lat: 35.2634, lng: 129.0997, holes: 18, type: '회원제' },
  { name: '보라CC', region: '울산', address: '울산광역시 울주군 삼동면', lat: 35.4949, lng: 129.1325, holes: 27, type: '회원제' },
  { name: '정산CC', region: '경남', address: '경상남도 김해시 진례면', lat: 35.2541, lng: 128.8100, holes: 27, type: '회원제' },
  { name: '에덴밸리CC', region: '경남', address: '경상남도 양산시 원동면', lat: 35.4274, lng: 128.9945, holes: 18, type: '회원제' },
  { name: '사우스케이프 오너스클럽', region: '경남', address: '경상남도 남해군 창선면', lat: 34.8373, lng: 128.0728, holes: 18, type: '회원제' },
  // ── 제주 ──────────────────────────────────────────────
  { name: '핀크스GC', region: '제주', address: '제주특별자치도 서귀포시 안덕면', lat: 33.3116, lng: 126.3883, holes: 18, type: '회원제' },
  { name: '클럽나인브릿지', region: '제주', address: '제주특별자치도 서귀포시 안덕면', lat: 33.3393, lng: 126.4064, holes: 18, type: '회원제' },
  { name: '블랙스톤 제주', region: '제주', address: '제주특별자치도 제주시 한림읍', lat: 33.3378, lng: 126.3077, holes: 27, type: '회원제' },
  { name: '롯데스카이힐 제주', region: '제주', address: '제주특별자치도 서귀포시 색달동', lat: 33.2879, lng: 126.4047, holes: 36, type: '회원제' },
  { name: '테디밸리GC', region: '제주', address: '제주특별자치도 서귀포시 안덕면', lat: 33.2896, lng: 126.3438, holes: 18, type: '대중제' },
  { name: '오라CC', region: '제주', address: '제주특별자치도 제주시 오라동', lat: 33.4456, lng: 126.5106, holes: 36, type: '회원제' },
  { name: '해비치CC 제주', region: '제주', address: '제주특별자치도 서귀포시 남원읍', lat: 33.3400, lng: 126.7500, holes: 36, type: '회원제' },
  { name: '사이프러스GC', region: '제주', address: '제주특별자치도 서귀포시 표선면', lat: 33.4135, lng: 126.7444, holes: 36, type: '회원제' },
];

// ── deterministic DEMO fee generator ──────────────────────────

const REGION_SLUG: Record<Region, string> = {
  서울: 'seoul', 경기: 'gyeonggi', 인천: 'incheon', 강원: 'gangwon', 충북: 'chungbuk',
  충남: 'chungnam', 대전: 'daejeon', 세종: 'sejong', 전북: 'jeonbuk', 전남: 'jeonnam',
  광주: 'gwangju', 경북: 'gyeongbuk', 경남: 'gyeongnam', 대구: 'daegu', 울산: 'ulsan',
  부산: 'busan', 제주: 'jeju',
};

/** Base (peak-ish) weekday fee range per region, KRW. */
const REGION_BASE: Partial<Record<Region, [number, number]>> = {
  경기: [185000, 265000],
  인천: [190000, 265000],
  서울: [190000, 265000],
  강원: [150000, 230000],
  제주: [140000, 230000],
};
const DEFAULT_BASE: [number, number] = [130000, 210000];

/** 12 months: 2025-12 .. 2026-11 */
const MONTHS = Array.from({ length: 12 }, (_, i) => {
  const m = ((11 + i) % 12) + 1;
  const y = i === 0 ? 2025 : 2026;
  return `${y}-${String(m).padStart(2, '0')}`;
});

// Seasonal multipliers aligned with MONTHS (Dec..Nov). Peak May & Oct; dip Dec–Feb, Jul–Aug.
const SEASON_DEFAULT = [0.8, 0.74, 0.77, 0.92, 1.02, 1.1, 1.0, 0.9, 0.88, 1.0, 1.1, 0.97];
// 강원/제주: deeper winter discount (강원 snow, 제주 off-season).
const SEASON_WINTER_CHEAP = [0.68, 0.6, 0.64, 0.86, 1.0, 1.1, 1.0, 0.92, 0.95, 1.02, 1.1, 0.9];

function hashString(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed: number): () => number {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const round5k = (n: number) => Math.round(n / 5000) * 5000;

function buildFeeHistory(seed: CourseSeed, rand: () => number): FeePoint[] {
  const [lo, hi] = REGION_BASE[seed.region] ?? DEFAULT_BASE;
  let base = lo + rand() * (hi - lo);
  if (seed.type === '회원제') base *= 1.06; // 비회원 그린피가 조금 더 높은 편
  const weekendPremium = 40000 + Math.floor(rand() * 9) * 5000; // 40k..80k
  const season =
    seed.region === '강원' || seed.region === '제주' ? SEASON_WINTER_CHEAP : SEASON_DEFAULT;

  return MONTHS.map((month, i) => {
    const noise = 1 + (rand() - 0.5) * 0.04; // ±2%
    const weekday = round5k(base * season[i] * noise);
    const weekendScale = 0.8 + 0.2 * season[i]; // premium shrinks a bit in off-season
    const weekend = round5k(weekday + weekendPremium * weekendScale);
    return { month, weekday, weekend };
  });
}

/** Scale a demo curve so its last point equals the official headline (per mode). */
function anchorHistory(hist: FeePoint[], headline: GreenFee): FeePoint[] {
  const last = hist[hist.length - 1];
  const kd = headline.weekday / last.weekday;
  const ke = headline.weekend / last.weekend;
  return hist.map((p, i) =>
    i === hist.length - 1
      ? { month: p.month, weekday: headline.weekday, weekend: headline.weekend }
      : { month: p.month, weekday: round5k(p.weekday * kd), weekend: round5k(p.weekend * ke) },
  );
}

const SHEETS = new Map(OFFICIAL_FEE_SHEETS.map((s) => [s.courseId, s]));
const originOf = (url: string) => {
  try {
    return new URL(url).origin;
  } catch {
    return undefined;
  }
};

const regionCounters: Partial<Record<Region, number>> = {};

export const courses: Course[] = SEEDS.map((seed) => {
  const n = (regionCounters[seed.region] = (regionCounters[seed.region] ?? 0) + 1);
  const id = `${REGION_SLUG[seed.region]}-${String(n).padStart(3, '0')}`;
  const rand = mulberry32(hashString(id));
  const demoHistory = buildFeeHistory(seed, rand);
  const demoCurrent = demoHistory[demoHistory.length - 1];
  // 노캐디 여부는 아직 확인된 출처가 없어 '미확인'(null)으로 둔다.
  // rand()는 시드 순서를 유지하기 위해 그대로 한 번 소비한다.
  rand();
  const noCaddieAvailable: boolean | null = null;
  const sheet = SHEETS.get(id);
  const official = headlineFromSheet(sheet);
  const feeHistory = official ? anchorHistory(demoHistory, official) : demoHistory;
  const greenFee: GreenFee = official ?? { weekday: demoCurrent.weekday, weekend: demoCurrent.weekend };
  const website = (sheet ? originOf(sheet.sourceUrl) : undefined) ?? OFFICIAL_HOMEPAGES[id];
  const bookingUrl = BOOKING_URLS[id];
  return {
    id,
    name: seed.name,
    region: seed.region,
    address: seed.address,
    lat: seed.lat,
    lng: seed.lng,
    holes: seed.holes,
    type: seed.type,
    ...(website ? { website } : {}),
    ...(bookingUrl ? { bookingUrl } : {}),
    noCaddieAvailable,
    greenFee,
    feeStatus: official ? 'official' : sheet?.dynamicPricing ? 'dynamic' : 'demo',
    feeHistory,
    feeHistorySource: 'demo',
  };
});
