/**
 * 골프장 목록 (프로토타입용)
 *
 * - 골프장 이름 / 지역 / 주소(시·군 단위) / 좌표 / 홀 수 / 운영형태는 공개된 일반 정보를
 *   바탕으로 한 근사치입니다. 좌표는 OpenStreetMap 골프장(leisure=golf_course) 영역의 중심점으로
 *   보정했습니다(검증 내역: docs/data/coordinates-audit.md). OSM에서 찾지 못한 일부 골프장은 근사치입니다.
 * - 좌표: © OpenStreetMap contributors (ODbL)
 * - SEEDS 끝의 '문체부 2024' 블록(줄 끝 주석으로 표시)은 「문화체육관광부_전국 골프장 현황_20241231」
 *   (문화체육관광부, 공공데이터포털 https://www.data.go.kr/data/15118920/fileData.do,
 *   이용허락범위 제한 없음)에서 이름·소재지·홀 수·운영형태(비회원제는 대중제로 통일)를 가져왔고,
 *   좌표는 OSM 골프장 영역 중심점(Nominatim)입니다. 행정안전부 인허가 좌표는 다운로드 서버 접속이
 *   되지 않아 쓰지 않았습니다. 병합 내역: docs/data/official-course-merge.md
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
  // ── 서울 ──────────────────────────────────────────────
  { name: '인서울27골프클럽', region: '서울', address: '서울특별시 강서구 오쇠동', lat: 37.5506, lng: 126.7884, holes: 27, type: '대중제' },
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
  // 수도권 확장(2026-11, OSM leisure=golf_course 기반 · 검증: docs/data/metro-courses.md). 기존 id 보존을 위해 지역별로 기존 줄 뒤에만 추가.
  { name: '가평베네스트GC', region: '경기', address: '경기도 가평군 상면', lat: 37.8006, lng: 127.3049, holes: 27, type: '회원제' },
  { name: '리앤리CC', region: '경기', address: '경기도 가평군 조종면', lat: 37.8755, lng: 127.3681, holes: 27, type: '대중제' },
  { name: '베뉴지CC', region: '경기', address: '경기도 가평군 가평읍', lat: 37.8478, lng: 127.4615, holes: 27, type: '대중제' },
  { name: '썬힐GC', region: '경기', address: '경기도 가평군 조종면', lat: 37.8744, lng: 127.3495, holes: 36, type: '대중제' },
  { name: '아난티클럽 서울', region: '경기', address: '경기도 가평군 설악면', lat: 37.6205, lng: 127.4814, holes: 27, type: '회원제' },
  { name: '마이다스밸리 청평', region: '경기', address: '경기도 가평군 설악면', lat: 37.6648, lng: 127.4570, holes: 18, type: '회원제' },
  { name: '고양CC', region: '경기', address: '경기도 고양시 덕양구 흥도동', lat: 37.6353, lng: 126.8578, holes: 9, type: '대중제' },
  { name: '뉴코리아CC', region: '경기', address: '경기도 고양시 덕양구 원신동', lat: 37.6660, lng: 126.8794, holes: 18, type: '회원제' },
  { name: '올림픽CC', region: '경기', address: '경기도 고양시 덕양구 고양동', lat: 37.7210, lng: 126.8931, holes: 9, type: '대중제' },
  { name: '일산스프링힐스CC', region: '경기', address: '경기도 고양시 일산동구 산황동', lat: 37.6562, lng: 126.8125, holes: 9, type: '대중제' },
  { name: '한양파인CC', region: '경기', address: '경기도 고양시 덕양구 원흥동', lat: 37.6547, lng: 126.8674, holes: 9, type: '대중제' },
  { name: '강남300CC', region: '경기', address: '경기도 광주시 신현동', lat: 37.3841, lng: 127.1819, holes: 18, type: '회원제' },
  { name: '곤지암GC', region: '경기', address: '경기도 광주시 도척면', lat: 37.3300, lng: 127.2976, holes: 18, type: '회원제' },
  { name: '그린힐CC', region: '경기', address: '경기도 광주시 곤지암읍', lat: 37.3591, lng: 127.4318, holes: 18, type: '회원제' },
  { name: '큐로CC (구 블루버드CC)', region: '경기', address: '경기도 광주시 곤지암읍', lat: 37.3848, lng: 127.3732, holes: 27, type: '대중제' },
  { name: '중부CC', region: '경기', address: '경기도 광주시 곤지암읍', lat: 37.3346, lng: 127.3505, holes: 18, type: '회원제' },
  { name: '김포씨사이드CC', region: '경기', address: '경기도 김포시 월곶면', lat: 37.7030, lng: 126.5341, holes: 18, type: '회원제' },
  { name: '남양주CC', region: '경기', address: '경기도 남양주시 오남읍', lat: 37.6801, lng: 127.2179, holes: 9, type: '대중제' },
  { name: '양주CC', region: '경기', address: '경기도 남양주시 화도읍', lat: 37.6433, lng: 127.3536, holes: 18, type: '회원제' },
  { name: '비전힐스CC', region: '경기', address: '경기도 남양주시 화도읍', lat: 37.6414, lng: 127.2685, holes: 18, type: '회원제' },
  { name: '한림광릉CC', region: '경기', address: '경기도 남양주시 진접읍', lat: 37.7574, lng: 127.2421, holes: 18, type: '회원제' },
  { name: '해비치CC 서울', region: '경기', address: '경기도 남양주시 화도읍', lat: 37.6134, lng: 127.2953, holes: 18, type: '회원제' },
  { name: '솔트베이GC', region: '경기', address: '경기도 시흥시 월곶동', lat: 37.3911, lng: 126.7706, holes: 18, type: '대중제' },
  { name: '아세코밸리GC', region: '경기', address: '경기도 시흥시 군자동', lat: 37.3678, lng: 126.7697, holes: 9, type: '대중제' },
  { name: '더헤븐CC', region: '경기', address: '경기도 안산시 단원구 대부동', lat: 37.2308, lng: 126.5609, holes: 27, type: '대중제' },
  { name: '제일CC', region: '경기', address: '경기도 안산시 상록구 이동', lat: 37.3272, lng: 126.8675, holes: 27, type: '회원제' },
  { name: '골프존카운티 안성H', region: '경기', address: '경기도 안성시 보개면', lat: 37.0956, lng: 127.3379, holes: 18, type: '대중제' },
  { name: '골프존카운티 안성W', region: '경기', address: '경기도 안성시 양성면', lat: 37.0760, lng: 127.1943, holes: 18, type: '대중제' },
  { name: '골프클럽Q 안성', region: '경기', address: '경기도 안성시 죽산면', lat: 37.0461, lng: 127.3905, holes: 18, type: '대중제' },
  { name: '포웰CC 안성 (구 루나힐스안성)', region: '경기', address: '경기도 안성시 양성면', lat: 37.1191, lng: 127.2713, holes: 18, type: '대중제' },
  { name: '마에스트로CC', region: '경기', address: '경기도 안성시 양성면', lat: 37.1046, lng: 127.2626, holes: 18, type: '대중제' },
  { name: '신안CC', region: '경기', address: '경기도 안성시 고삼면', lat: 37.0949, lng: 127.2475, holes: 27, type: '회원제' },
  { name: '안성CC', region: '경기', address: '경기도 안성시 죽산면', lat: 37.0377, lng: 127.4081, holes: 18, type: '회원제' },
  { name: '안성베네스트GC', region: '경기', address: '경기도 안성시 금광면', lat: 37.0207, lng: 127.3861, holes: 36, type: '회원제' },
  { name: '에덴블루CC', region: '경기', address: '경기도 안성시 죽산면', lat: 37.0546, lng: 127.3890, holes: 27, type: '대중제' },
  { name: '윈체스트GC', region: '경기', address: '경기도 안성시 서운면', lat: 36.9610, lng: 127.2877, holes: 18, type: '대중제' },
  { name: '이글몬트CC', region: '경기', address: '경기도 안성시 보개면', lat: 37.0958, lng: 127.3218, holes: 27, type: '대중제' },
  { name: '파인크리크CC', region: '경기', address: '경기도 안성시 양성면', lat: 37.0932, lng: 127.2347, holes: 27, type: '대중제' },
  { name: '골프존카운티 한림안성', region: '경기', address: '경기도 안성시 양성면', lat: 37.0859, lng: 127.1990, holes: 9, type: '대중제' },
  { name: '송추CC', region: '경기', address: '경기도 양주시 광적면', lat: 37.7969, lng: 126.9090, holes: 18, type: '회원제' },
  { name: '더스타휴 골프앤리조트', region: '경기', address: '경기도 양평군 양동면', lat: 37.4761, lng: 127.7002, holes: 18, type: '회원제' },
  { name: '여주CC', region: '경기', address: '경기도 여주시 월송동', lat: 37.2793, lng: 127.6012, holes: 27, type: '회원제' },
  { name: '금강CC', region: '경기', address: '경기도 여주시 점봉동', lat: 37.2393, lng: 127.5994, holes: 27, type: '회원제' },
  { name: '남여주GC', region: '경기', address: '경기도 여주시 하거동', lat: 37.2240, lng: 127.6263, holes: 27, type: '대중제' },
  { name: '더시에나 벨루토 (구 세라지오CC)', region: '경기', address: '경기도 여주시 대신면', lat: 37.3277, lng: 127.6576, holes: 18, type: '대중제' },
  { name: '동여주CC', region: '경기', address: '경기도 여주시 점동면', lat: 37.2185, lng: 127.6161, holes: 18, type: '대중제' },
  { name: '렉스필드CC', region: '경기', address: '경기도 여주시 산북면', lat: 37.4032, lng: 127.4216, holes: 27, type: '회원제' },
  { name: '루트52CC', region: '경기', address: '경기도 여주시 북내면', lat: 37.3478, lng: 127.7244, holes: 18, type: '대중제' },
  { name: '빅토리아CC', region: '경기', address: '경기도 여주시 점동면', lat: 37.1790, lng: 127.6301, holes: 18, type: '회원제' },
  { name: '소피아그린CC', region: '경기', address: '경기도 여주시 점동면', lat: 37.1780, lng: 127.7075, holes: 27, type: '대중제' },
  { name: '솔모로CC', region: '경기', address: '경기도 여주시 가남읍', lat: 37.1913, lng: 127.5859, holes: 36, type: '회원제' },
  { name: '스카이밸리CC', region: '경기', address: '경기도 여주시 북내면', lat: 37.3325, lng: 127.7311, holes: 36, type: '회원제' },
  { name: '신라CC', region: '경기', address: '경기도 여주시 북내면', lat: 37.3615, lng: 127.6983, holes: 27, type: '회원제' },
  { name: '아리지CC', region: '경기', address: '경기도 여주시 점동면', lat: 37.2154, lng: 127.5953, holes: 27, type: '대중제' },
  { name: 'TPC 양평', region: '경기', address: '경기도 양평군 지평면', lat: 37.4134, lng: 127.6451, holes: 27, type: '대중제' },
  { name: '여주썬밸리CC', region: '경기', address: '경기도 여주시 강천면', lat: 37.2688, lng: 127.7385, holes: 9, type: '대중제' },
  { name: '이포CC', region: '경기', address: '경기도 여주시 금사면', lat: 37.3900, lng: 127.4981, holes: 18, type: '회원제' },
  { name: '자유CC', region: '경기', address: '경기도 여주시 가남읍', lat: 37.2087, lng: 127.5678, holes: 36, type: '회원제' },
  { name: '캐슬파인GC', region: '경기', address: '경기도 여주시 강천면', lat: 37.3009, lng: 127.7449, holes: 18, type: '대중제' },
  { name: '트리니티클럽', region: '경기', address: '경기도 여주시 가남읍', lat: 37.2079, lng: 127.5777, holes: 18, type: '회원제' },
  { name: '페럼클럽', region: '경기', address: '경기도 여주시 점동면', lat: 37.2093, lng: 127.6836, holes: 18, type: '회원제' },
  { name: '자유로CC', region: '경기', address: '경기도 연천군 백학면', lat: 38.0017, lng: 126.9522, holes: 27, type: '대중제' },
  { name: '글렌로스GC', region: '경기', address: '경기도 용인시 처인구 포곡읍', lat: 37.2946, lng: 127.1844, holes: 9, type: '대중제' },
  { name: '남부CC', region: '경기', address: '경기도 용인시 기흥구 구갈동', lat: 37.2628, lng: 127.1278, holes: 18, type: '회원제' },
  { name: '레이크힐스 용인CC', region: '경기', address: '경기도 용인시 처인구 남사읍', lat: 37.1299, lng: 127.1869, holes: 27, type: '회원제' },
  { name: '블루원 용인CC', region: '경기', address: '경기도 용인시 처인구 원삼면', lat: 37.1296, lng: 127.3222, holes: 27, type: '회원제' },
  { name: '세현CC', region: '경기', address: '경기도 용인시 처인구 이동읍', lat: 37.1881, lng: 127.1877, holes: 18, type: '대중제' },
  { name: '수원CC', region: '경기', address: '경기도 용인시 기흥구 구갈동', lat: 37.2805, lng: 127.1245, holes: 36, type: '회원제' },
  { name: '써닝포인트CC', region: '경기', address: '경기도 용인시 처인구 백암면', lat: 37.1443, lng: 127.4219, holes: 18, type: '대중제' },
  { name: '양지파인CC', region: '경기', address: '경기도 용인시 처인구 양지면', lat: 37.2153, lng: 127.2974, holes: 27, type: '대중제' },
  { name: '용인CC', region: '경기', address: '경기도 용인시 처인구 백암면', lat: 37.1127, lng: 127.3447, holes: 18, type: '대중제' },
  { name: '플라자CC 용인', region: '경기', address: '경기도 용인시 처인구 남사읍', lat: 37.1338, lng: 127.1413, holes: 36, type: '대중제' },
  { name: '지산CC', region: '경기', address: '경기도 용인시 처인구 원삼면', lat: 37.2154, lng: 127.3327, holes: 27, type: '회원제' },
  { name: '처인CC', region: '경기', address: '경기도 용인시 처인구 이동읍', lat: 37.1709, lng: 127.2209, holes: 9, type: '대중제' },
  { name: '코리아CC', region: '경기', address: '경기도 용인시 처인구 남동', lat: 37.2202, lng: 127.1562, holes: 27, type: '회원제' },
  { name: '코리아퍼블릭CC', region: '경기', address: '경기도 용인시 기흥구 고매동', lat: 37.2236, lng: 127.1236, holes: 9, type: '대중제' },
  { name: '태광CC', region: '경기', address: '경기도 용인시 기흥구 영덕동', lat: 37.2838, lng: 127.0840, holes: 36, type: '회원제' },
  { name: '한성CC', region: '경기', address: '경기도 용인시 기흥구 보정동', lat: 37.3105, lng: 127.1201, holes: 27, type: '회원제' },
  { name: '한원CC', region: '경기', address: '경기도 용인시 처인구 남사읍', lat: 37.1592, lng: 127.1337, holes: 27, type: '회원제' },
  { name: '해솔리아CC', region: '경기', address: '경기도 용인시 처인구 남동', lat: 37.2084, lng: 127.1842, holes: 27, type: '대중제' },
  { name: '뉴스프링빌CC', region: '경기', address: '경기도 이천시 모가면', lat: 37.1566, lng: 127.4203, holes: 45, type: '회원제' },
  { name: '더크로스비GC', region: '경기', address: '경기도 이천시 호법면', lat: 37.2326, lng: 127.4136, holes: 27, type: '대중제' },
  { name: '마이다스레이크 이천', region: '경기', address: '경기도 이천시 설성면', lat: 37.1734, lng: 127.5253, holes: 27, type: '대중제' },
  { name: '사우스스프링스CC', region: '경기', address: '경기도 이천시 모가면', lat: 37.1759, lng: 127.4532, holes: 18, type: '대중제' },
  { name: 'H1클럽', region: '경기', address: '경기도 이천시 호법면', lat: 37.1846, lng: 127.3995, holes: 18, type: '회원제' },
  { name: '웰링턴CC', region: '경기', address: '경기도 이천시 모가면', lat: 37.1663, lng: 127.4231, holes: 27, type: '회원제' },
  { name: '이천실크밸리GC', region: '경기', address: '경기도 이천시 율면', lat: 37.0813, lng: 127.5758, holes: 27, type: '대중제' },
  { name: '노스팜CC', region: '경기', address: '경기도 파주시 광탄면', lat: 37.7861, lng: 126.9096, holes: 18, type: '대중제' },
  { name: '베스트밸리GC', region: '경기', address: '경기도 파주시 광탄면', lat: 37.7572, lng: 126.8858, holes: 9, type: '대중제' },
  { name: '서원힐스CC', region: '경기', address: '경기도 파주시 광탄면', lat: 37.8150, lng: 126.8930, holes: 18, type: '대중제' },
  { name: '스마트KU골프파빌리온', region: '경기', address: '경기도 파주시 법원읍', lat: 37.8240, lng: 126.8778, holes: 27, type: '대중제' },
  { name: '제이퍼블릭GC', region: '경기', address: '경기도 파주시 조리읍', lat: 37.7492, lng: 126.8470, holes: 6, type: '대중제' },
  { name: '타이거CC', region: '경기', address: '경기도 파주시 파평면', lat: 37.9242, lng: 126.8918, holes: 18, type: '대중제' },
  { name: '파주CC', region: '경기', address: '경기도 파주시 법원읍', lat: 37.8432, lng: 126.9044, holes: 18, type: '대중제' },
  { name: '베어크리크 포천', region: '경기', address: '경기도 포천시 화현면', lat: 37.9111, lng: 127.2862, holes: 36, type: '대중제' },
  { name: '샴발라CC', region: '경기', address: '경기도 포천시 군내면', lat: 37.8670, lng: 127.2581, holes: 18, type: '대중제' },
  { name: '티클라우드CC', region: '경기', address: '경기도 동두천시 탑동동', lat: 37.9652, lng: 127.0890, holes: 18, type: '회원제' },
  { name: '아도니스CC', region: '경기', address: '경기도 포천시 신북면', lat: 37.9682, lng: 127.1699, holes: 36, type: '회원제' },
  { name: '푸른솔GC 포천', region: '경기', address: '경기도 포천시 가산면', lat: 37.8412, lng: 127.2372, holes: 27, type: '대중제' },
  { name: '포천힐스CC', region: '경기', address: '경기도 포천시 군내면', lat: 37.8859, lng: 127.2473, holes: 27, type: '대중제' },
  { name: '필로스CC', region: '경기', address: '경기도 포천시 일동면', lat: 37.9384, lng: 127.3327, holes: 27, type: '대중제' },
  { name: '캐슬렉스서울GC', region: '경기', address: '경기도 하남시 감이동', lat: 37.4976, lng: 127.1680, holes: 18, type: '회원제' },
  { name: '기흥CC', region: '경기', address: '경기도 화성시 동탄구', lat: 37.1931, lng: 127.1459, holes: 36, type: '회원제' },
  { name: '남수원CC', region: '경기', address: '경기도 화성시 병점구', lat: 37.2173, lng: 127.0126, holes: 18, type: '회원제' },
  { name: '라비돌CC', region: '경기', address: '경기도 화성시 효행구 정남면', lat: 37.1889, lng: 126.9868, holes: 9, type: '대중제' },
  { name: '발리오스CC', region: '경기', address: '경기도 화성시 만세구', lat: 37.1163, lng: 126.8574, holes: 27, type: '회원제' },
  { name: '링크나인GC', region: '경기', address: '경기도 화성시 만세구', lat: 37.1692, lng: 126.7538, holes: 9, type: '대중제' },
  { name: '화성GC', region: '경기', address: '경기도 화성시 만세구 남양읍', lat: 37.2282, lng: 126.8338, holes: 9, type: '대중제' },
  { name: '화성상록GC', region: '경기', address: '경기도 화성시 동탄구', lat: 37.1937, lng: 127.1361, holes: 27, type: '대중제' },
  // ── 인천 ──────────────────────────────────────────────
  { name: '클럽72 (구 스카이72)', region: '인천', address: '인천광역시 중구 운서동', lat: 37.4812, lng: 126.4707, holes: 72, type: '대중제' },
  { name: '베어즈베스트 청라', region: '인천', address: '인천광역시 서구 청라동', lat: 37.5494, lng: 126.6286, holes: 27, type: '대중제' },
  { name: '잭니클라우스GC코리아', region: '인천', address: '인천광역시 연수구 송도동', lat: 37.3798, lng: 126.6242, holes: 18, type: '회원제' },
  // 수도권 확장(2026-11, OSM leisure=golf_course 기반 · 검증: docs/data/metro-courses.md). 기존 id 보존을 위해 지역별로 기존 줄 뒤에만 추가.
  { name: '드림파크CC', region: '인천', address: '인천광역시 검단구 오류동', lat: 37.5774, lng: 126.6356, holes: 36, type: '대중제' },
  { name: '베르힐CC 영종', region: '인천', address: '인천광역시 영종구 영종동', lat: 37.5270, lng: 126.5617, holes: 36, type: '대중제' },
  { name: '오렌지듄스 영종GC', region: '인천', address: '인천광역시 영종구 운서동', lat: 37.4344, lng: 126.4575, holes: 18, type: '대중제' },
  { name: '유니아일랜드 골프&리조트', region: '인천', address: '인천광역시 강화군 삼산면', lat: 37.6576, lng: 126.3455, holes: 18, type: '대중제' },
  { name: '인천국제CC', region: '인천', address: '인천광역시 서해구 경서동', lat: 37.5611, lng: 126.6469, holes: 18, type: '회원제' },
  { name: '인천그랜드CC', region: '인천', address: '인천광역시 서해구 원창동', lat: 37.5132, lng: 126.6384, holes: 18, type: '대중제' },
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
  // ── 문화체육관광부 전국 골프장 현황(2024-12-31) 추가분 ─────────────
  // 기존 줄의 id·데모 값(리뷰 포함)이 바뀌지 않도록 SEEDS 맨 끝에만 덧붙인다.
  // id는 지역별 순번이라 기존 지역 번호 뒤를 잇는다(예: gangwon-009~).
  // ·· 경기 (문체부 2024) ··
  { name: '참밸리CC', region: '경기', address: '경기도 포천시', lat: 37.8650, lng: 127.1322, holes: 18, type: '대중제' }, // 문체부 2024 + Nominatim(주소→OSM 골프장)
  // ·· 강원 (문체부 2024) ··
  { name: '메이플비치 골프&리조트', region: '강원', address: '강원특별자치도 강릉시 강동면', lat: 37.7439, lng: 128.9677, holes: 18, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '샌드파인GC', region: '강원', address: '강원특별자치도 강릉시 저동', lat: 37.8000, lng: 128.8810, holes: 18, type: '회원제' }, // 문체부 2024 + OSM 좌표
  { name: '설악썬밸리CC', region: '강원', address: '강원특별자치도 고성군 죽왕면', lat: 38.3138, lng: 128.5030, holes: 27, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '소노펠리체CC 델피노', region: '강원', address: '강원특별자치도 고성군 토성면', lat: 38.2100, lng: 128.4989, holes: 18, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '파인리즈CC', region: '강원', address: '강원특별자치도 고성군 토성면', lat: 38.2486, lng: 128.5465, holes: 27, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '블랙밸리CC', region: '강원', address: '강원특별자치도 삼척시 도계읍', lat: 37.2230, lng: 129.0709, holes: 18, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '파인밸리CC', region: '강원', address: '강원특별자치도 삼척시 근덕면', lat: 37.3739, lng: 129.2079, holes: 18, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '영랑호CC', region: '강원', address: '강원특별자치도 속초시', lat: 38.2136, lng: 128.5785, holes: 9, type: '대중제' }, // 문체부 2024 + Nominatim(주소)
  { name: '동강시스타 골프장', region: '강원', address: '강원특별자치도 영월군 영월읍', lat: 37.2146, lng: 128.5108, holes: 18, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '동서울레스피아', region: '강원', address: '강원특별자치도 원주시 지정면', lat: 37.4011, lng: 127.8792, holes: 9, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '성문안CC', region: '강원', address: '강원특별자치도 원주시 지정면', lat: 37.3956, lng: 127.8331, holes: 18, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '센추리21CC', region: '강원', address: '강원특별자치도 원주시 문막읍', lat: 37.2825, lng: 127.8496, holes: 45, type: '회원제' }, // 문체부 2024 + OSM 좌표
  { name: '오로라 골프&리조트', region: '강원', address: '강원특별자치도 원주시 신림면', lat: 37.2048, lng: 128.0477, holes: 18, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '오크힐스CC', region: '강원', address: '강원특별자치도 원주시 지정면', lat: 37.4064, lng: 127.8115, holes: 18, type: '회원제' }, // 문체부 2024 + OSM 좌표
  { name: '인터불고원주GC', region: '강원', address: '강원특별자치도 원주시 반곡동', lat: 37.3312, lng: 127.9768, holes: 9, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '파크밸리GC', region: '강원', address: '강원특별자치도 원주시 소초면', lat: 37.3932, lng: 128.0099, holes: 18, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '에콜리안정선골프장', region: '강원', address: '강원특별자치도 정선군 신동읍', lat: 37.2228, lng: 128.6831, holes: 9, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '하이원CC', region: '강원', address: '강원특별자치도 정선군 고한읍', lat: 37.1735, lng: 128.8444, holes: 18, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '한탄강CC', region: '강원', address: '강원특별자치도 철원군 갈말읍', lat: 38.1660, lng: 127.2919, holes: 18, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '남춘천CC', region: '강원', address: '강원특별자치도 춘천시 신동면', lat: 37.7909, lng: 127.6924, holes: 18, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '더플레이어스GC', region: '강원', address: '강원특별자치도 춘천시 동산면', lat: 37.7762, lng: 127.7496, holes: 27, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '라비에벨CC', region: '강원', address: '강원특별자치도 춘천시 동산면', lat: 37.7414, lng: 127.7628, holes: 36, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '로드힐스GC', region: '강원', address: '강원특별자치도 춘천시 동산면', lat: 37.7400, lng: 127.7324, holes: 27, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '베어크리크 춘천', region: '강원', address: '강원특별자치도 춘천시 신동면', lat: 37.7689, lng: 127.7195, holes: 18, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '오너스GC', region: '강원', address: '강원특별자치도 춘천시 남산면', lat: 37.7717, lng: 127.6548, holes: 18, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '파가니카CC', region: '강원', address: '강원특별자치도 춘천시 남면', lat: 37.7523, lng: 127.6132, holes: 18, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '휘슬링락CC', region: '강원', address: '강원특별자치도 춘천시 남산면', lat: 37.7665, lng: 127.6748, holes: 27, type: '회원제' }, // 문체부 2024 + OSM 좌표
  { name: '비콘힐스GC', region: '강원', address: '강원특별자치도 홍천군 홍천읍', lat: 37.6246, lng: 127.8679, holes: 18, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '샤인데일 골프&리조트', region: '강원', address: '강원특별자치도 홍천군 서면', lat: 37.6747, lng: 127.5612, holes: 27, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '세이지우드 홍천', region: '강원', address: '강원특별자치도 홍천군 두촌면', lat: 37.8827, lng: 128.1201, holes: 27, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '힐드로사이CC', region: '강원', address: '강원특별자치도 홍천군 남면', lat: 37.5937, lng: 127.7100, holes: 18, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '동원썬밸리CC', region: '강원', address: '강원특별자치도 횡성군 서원면', lat: 37.4838, lng: 127.7898, holes: 18, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '알프스대영CC', region: '강원', address: '강원특별자치도 횡성군 우천면', lat: 37.4646, lng: 128.0719, holes: 18, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '올데이 옥스필드', region: '강원', address: '강원특별자치도 횡성군 서원면', lat: 37.5200, lng: 127.8463, holes: 18, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '웰리힐리CC', region: '강원', address: '강원특별자치도 횡성군 둔내면', lat: 37.4905, lng: 128.2436, holes: 46, type: '회원제' }, // 문체부 2024 + OSM 좌표
  // ·· 충북 (문체부 2024) ··
  { name: '대호단양CC', region: '충북', address: '충청북도 단양군 매포읍', lat: 37.0875, lng: 128.2739, holes: 18, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '클럽디보은', region: '충북', address: '충청북도 보은군 보은읍', lat: 36.5103, lng: 127.6900, holes: 18, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '클럽디속리산', region: '충북', address: '충청북도 보은군 탄부면', lat: 36.4459, lng: 127.7877, holes: 18, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '일라이트CC', region: '충북', address: '충청북도 영동군 영동읍', lat: 36.1542, lng: 127.7928, holes: 18, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '감곡CC', region: '충북', address: '충청북도 음성군 감곡면', lat: 37.1294, lng: 127.6969, holes: 18, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '모나크CC', region: '충북', address: '충청북도 음성군 금왕읍', lat: 37.0075, lng: 127.6282, holes: 18, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '썬밸리CC', region: '충북', address: '충청북도 음성군 삼성면', lat: 37.0401, lng: 127.4634, holes: 18, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '젠스필드CC', region: '충북', address: '충청북도 음성군 삼성면', lat: 37.0391, lng: 127.5156, holes: 18, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '진양밸리CC', region: '충북', address: '충청북도 음성군 삼성면', lat: 37.0299, lng: 127.4666, holes: 27, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '코스카CC', region: '충북', address: '충청북도 음성군 음성읍', lat: 36.9300, lng: 127.6219, holes: 27, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '에콜리안제천', region: '충북', address: '충청북도 제천시 고암동', lat: 37.1727, lng: 128.2386, holes: 9, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '킹즈락CC', region: '충북', address: '충청북도 제천시 천남동', lat: 37.1397, lng: 128.1841, holes: 27, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '블랙스톤 증평', region: '충북', address: '충청북도 증평군 도안면', lat: 36.8449, lng: 127.5838, holes: 18, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '골프존카운티 진천', region: '충북', address: '충청북도 진천군 진천읍', lat: 36.8163, lng: 127.4009, holes: 27, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '골프존카운티 화랑', region: '충북', address: '충청북도 진천군 문백면', lat: 36.8212, lng: 127.4688, holes: 18, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '아난티 중앙GC', region: '충북', address: '충청북도 진천군 백곡면', lat: 36.9375, lng: 127.3390, holes: 27, type: '회원제' }, // 문체부 2024 + OSM 좌표
  { name: '천룡CC', region: '충북', address: '충청북도 진천군 이월면', lat: 36.9484, lng: 127.3861, holes: 36, type: '회원제' }, // 문체부 2024 + OSM 좌표
  { name: '히든밸리CC', region: '충북', address: '충청북도 진천군 백곡면', lat: 36.9085, lng: 127.3084, holes: 27, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '그랜드CC', region: '충북', address: '충청북도 청주시 청원구 오창읍', lat: 36.7212, lng: 127.3791, holes: 27, type: '회원제' }, // 문체부 2024 + OSM 좌표
  { name: '이븐데일CC', region: '충북', address: '충청북도 청주시 상당구 미원면', lat: 36.6828, lng: 127.6035, holes: 18, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '세레니티CC', region: '충북', address: '충청북도 청주시 서원구 남이면', lat: 36.5469, lng: 127.3887, holes: 27, type: '회원제' }, // 문체부 2024 + OSM 좌표
  { name: '골드나인CC', region: '충북', address: '충청북도 청주시 청원구 낭성면', lat: 36.6147, lng: 127.6184, holes: 9, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '오창에딘버러GC', region: '충북', address: '충청북도 청주시 청원구 오창읍', lat: 36.7340, lng: 127.4270, holes: 9, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '떼제베CC', region: '충북', address: '충청북도 청주시 흥덕구 옥산면', lat: 36.6660, lng: 127.3203, holes: 36, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '대영베이스CC', region: '충북', address: '충청북도 충주시 대소원면', lat: 36.9461, lng: 127.8336, holes: 18, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '대영힐스CC', region: '충북', address: '충청북도 충주시 대소원면', lat: 36.9517, lng: 127.8536, holes: 27, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '동촌CC', region: '충북', address: '충청북도 충주시 노은면', lat: 37.0551, lng: 127.7438, holes: 18, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '로얄포레CC', region: '충북', address: '충청북도 충주시 신니면', lat: 36.9948, lng: 127.6778, holes: 18, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '세일CC', region: '충북', address: '충청북도 충주시 신니면', lat: 37.0261, lng: 127.6708, holes: 18, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '센테리움CC', region: '충북', address: '충청북도 충주시 노은면', lat: 37.0286, lng: 127.7865, holes: 27, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '스타CC', region: '충북', address: '충청북도 충주시 앙성면', lat: 37.0839, lng: 127.6997, holes: 18, type: '회원제' }, // 문체부 2024 + OSM 좌표
  { name: '일레븐CC', region: '충북', address: '충청북도 충주시 앙성면', lat: 37.0914, lng: 127.7357, holes: 18, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '임페리얼레이크', region: '충북', address: '충청북도 충주시 금가면', lat: 37.0272, lng: 127.8691, holes: 18, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '중원CC', region: '충북', address: '충청북도 충주시 산척면', lat: 37.0691, lng: 127.9922, holes: 27, type: '대중제' }, // 문체부 2024 + OSM 좌표
  // ·· 충남 (문체부 2024) ··
  { name: '프린세스GC', region: '충남', address: '충청남도 공주시 정안면', lat: 36.6537, lng: 127.1139, holes: 18, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '에딘버러CC', region: '충남', address: '충청남도 금산군 진산면', lat: 36.1537, lng: 127.3257, holes: 18, type: '회원제' }, // 문체부 2024 + OSM 좌표
  { name: '더힐CC', region: '충남', address: '충청남도 논산시 상월면', lat: 36.2758, lng: 127.1679, holes: 9, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '아리스타CC', region: '충남', address: '충청남도 논산시 연무읍', lat: 36.0840, lng: 127.1268, holes: 18, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '파나시아GC', region: '충남', address: '충청남도 당진시 신평면', lat: 36.8861, lng: 126.7915, holes: 9, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '보령베이스CC', region: '충남', address: '충청남도 보령시', lat: 36.3307, lng: 126.6204, holes: 9, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '에스앤 골프리조트', region: '충남', address: '충청남도 보령시 남포면', lat: 36.2836, lng: 126.5549, holes: 9, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '롯데스카이힐 부여', region: '충남', address: '충청남도 부여군 규암면', lat: 36.3029, lng: 126.9075, holes: 18, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '백제CC', region: '충남', address: '충청남도 부여군 은산면', lat: 36.3438, lng: 126.7910, holes: 27, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '서산수 골프&리조트', region: '충남', address: '충청남도 서산시 대산읍', lat: 36.9898, lng: 126.4454, holes: 18, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '골프존카운티 천안', region: '충남', address: '충청남도 천안시 동남구 병천면', lat: 36.8033, lng: 127.3052, holes: 18, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '마론CC', region: '충남', address: '충청남도 천안시 동남구 북면', lat: 36.8659, lng: 127.2561, holes: 18, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '천안상록 골프장', region: '충남', address: '충청남도 천안시 동남구 수신면', lat: 36.7431, lng: 127.2812, holes: 27, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '골든베이 골프&리조트', region: '충남', address: '충청남도 태안군 근흥면', lat: 36.7070, lng: 126.1758, holes: 27, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '솔라고CC', region: '충남', address: '충청남도 태안군 태안읍', lat: 36.6935, lng: 126.3226, holes: 36, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '스톤비치CC', region: '충남', address: '충청남도 태안군 근흥면', lat: 36.6875, lng: 126.1571, holes: 18, type: '대중제' }, // 문체부 2024 + OSM 좌표
  // ·· 대전 (문체부 2024) ··
  { name: '금실대덕밸리CC', region: '대전', address: '대전광역시 유성구 용산동', lat: 36.4187, lng: 127.4017, holes: 9, type: '대중제' }, // 문체부 2024 + Nominatim(주소→OSM 골프장)
  // ·· 세종 (문체부 2024) ··
  { name: '건설공제조합세종필드GC', region: '세종', address: '세종특별자치시', lat: 36.5350, lng: 127.2542, holes: 18, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '세종레이캐슬 골프&리조트', region: '세종', address: '세종특별자치시 전의면', lat: 36.6183, lng: 127.1922, holes: 27, type: '대중제' }, // 문체부 2024 + OSM 좌표
  // ·· 전북 (문체부 2024) ··
  { name: '고창CC', region: '전북', address: '전북특별자치도 고창군 심원면', lat: 35.5202, lng: 126.5060, holes: 21, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '골프존카운티 선운', region: '전북', address: '전북특별자치도 고창군 아산면', lat: 35.4931, lng: 126.6435, holes: 18, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '석정힐CC', region: '전북', address: '전북특별자치도 고창군 고창읍', lat: 35.4269, lng: 126.7366, holes: 18, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '김제스파힐스CC', region: '전북', address: '전북특별자치도 김제시', lat: 35.8311, lng: 126.9172, holes: 18, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '더나인GC', region: '전북', address: '전북특별자치도 김제시 금구면', lat: 35.7978, lng: 127.0280, holes: 9, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '아네스빌CC', region: '전북', address: '전북특별자치도 김제시 황산면', lat: 35.7863, lng: 126.9621, holes: 9, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '에스페란사GC', region: '전북', address: '전북특별자치도 김제시 금구면', lat: 35.8050, lng: 127.0068, holes: 9, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '골프존카운티 드래곤', region: '전북', address: '전북특별자치도 남원시 대산면', lat: 35.4356, lng: 127.3427, holes: 27, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '남원상록골프장', region: '전북', address: '전북특별자치도 남원시 대산면', lat: 35.4157, lng: 127.2947, holes: 18, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '골프존카운티 무주', region: '전북', address: '전북특별자치도 무주군 안성면', lat: 35.8317, lng: 127.6360, holes: 18, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: 'OKCC', region: '전북', address: '전북특별자치도 완주군 소양면', lat: 35.8176, lng: 127.2612, holes: 9, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '웅포CC', region: '전북', address: '전북특별자치도 익산시 웅포면', lat: 36.0690, lng: 126.8895, holes: 36, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '전주샹그릴라CC', region: '전북', address: '전북특별자치도 임실군 신덕면', lat: 35.7036, lng: 127.2001, holes: 27, type: '회원제' }, // 문체부 2024 + OSM 좌표
  { name: '장수골프리조트', region: '전북', address: '전북특별자치도 장수군 계남면', lat: 35.6782, lng: 127.6012, holes: 18, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '내장산 골프&리조트', region: '전북', address: '전북특별자치도 정읍시', lat: 35.5038, lng: 126.8642, holes: 18, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '태인CC', region: '전북', address: '전북특별자치도 정읍시 태인면', lat: 35.6807, lng: 126.9674, holes: 27, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '써미트CC', region: '전북', address: '전북특별자치도 진안군 부귀면', lat: 35.8385, lng: 127.3262, holes: 27, type: '대중제' }, // 문체부 2024 + OSM 좌표
  // ·· 전남 (문체부 2024) ··
  { name: '다산베아채 골프&리조트', region: '전남', address: '전라남도 강진군 도암면', lat: 34.5471, lng: 126.7604, holes: 27, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '광주CC', region: '전남', address: '전라남도 곡성군 옥과면', lat: 35.3096, lng: 127.1728, holes: 27, type: '회원제' }, // 문체부 2024 + OSM 좌표
  { name: '옥과기안CC', region: '전남', address: '전라남도 곡성군 옥과면', lat: 35.2885, lng: 127.1631, holes: 9, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '골드레이크CC', region: '전남', address: '전라남도 나주시 남평읍', lat: 34.9593, lng: 126.8736, holes: 36, type: '회원제' }, // 문체부 2024 + OSM 좌표
  { name: '나주CC', region: '전남', address: '전라남도 나주시 공산면', lat: 34.9403, lng: 126.6415, holes: 9, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '나주힐스CC', region: '전남', address: '전라남도 나주시 공산면', lat: 34.8920, lng: 126.7242, holes: 9, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '해피니스CC', region: '전남', address: '전라남도 나주시 다도면', lat: 35.0020, lng: 126.8377, holes: 36, type: '회원제' }, // 문체부 2024 + OSM 좌표
  { name: '죽향CC', region: '전남', address: '전라남도 담양군 창평면', lat: 35.2673, lng: 126.9943, holes: 9, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '창평CC', region: '전남', address: '전라남도 담양군 창평면', lat: 35.2229, lng: 127.0149, holes: 9, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '무안CC', region: '전남', address: '전라남도 무안군 청계면', lat: 34.9641, lng: 126.4082, holes: 54, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '클린밸리CC', region: '전남', address: '전라남도 무안군 청계면', lat: 34.9411, lng: 126.4606, holes: 18, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '보성CC', region: '전남', address: '전라남도 보성군 조성면', lat: 34.8206, lng: 127.2201, holes: 18, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '보성에덴CC', region: '전남', address: '전라남도 보성군 보성읍', lat: 34.7535, lng: 127.0522, holes: 9, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '골프존카운티 순천', region: '전남', address: '전라남도 순천시 주암면', lat: 35.0467, lng: 127.3098, holes: 36, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '순천CC', region: '전남', address: '전라남도 순천시 별량면', lat: 34.8670, lng: 127.4026, holes: 9, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '파인힐스CC', region: '전남', address: '전라남도 순천시 주암면', lat: 35.0368, lng: 127.2730, holes: 27, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '포라이즌', region: '전남', address: '전라남도 순천시 별량면', lat: 34.9002, lng: 127.4493, holes: 27, type: '회원제' }, // 문체부 2024 + OSM 좌표
  { name: '세이지우드 여수경도', region: '전남', address: '전라남도 여수시', lat: 34.7148, lng: 127.7250, holes: 27, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '여수시티파크골프&호텔', region: '전남', address: '전라남도 여수시', lat: 34.7758, lng: 127.6814, holes: 18, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '에콜리안영광골프장', region: '전남', address: '전라남도 영광군 영광읍', lat: 35.2969, lng: 126.5005, holes: 9, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '웨스트오션CC', region: '전남', address: '전라남도 영광군 백수읍', lat: 35.3529, lng: 126.4232, holes: 18, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '아크로CC', region: '전남', address: '전라남도 영암군 금정면', lat: 34.8674, lng: 126.7901, holes: 27, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '백양우리CC', region: '전남', address: '전라남도 장성군 북이면', lat: 35.4202, lng: 126.8093, holes: 9, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '푸른솔GC 장성', region: '전남', address: '전라남도 장성군 동화면', lat: 35.2502, lng: 126.7162, holes: 27, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: 'JNJ골프리조트', region: '전남', address: '전라남도 장흥군 장평면', lat: 34.7969, lng: 126.9678, holes: 27, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '베르힐CC 함평', region: '전남', address: '전라남도 함평군 대동면', lat: 35.0748, lng: 126.5719, holes: 27, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '엘리체CC 함평', region: '전남', address: '전라남도 함평군 학교면', lat: 35.0044, lng: 126.5601, holes: 27, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '천지CC', region: '전남', address: '전라남도 함평군', lat: 35.0532, lng: 126.5006, holes: 9, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '무등산CC', region: '전남', address: '전라남도 화순군 화순읍', lat: 35.0445, lng: 126.9367, holes: 27, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '엘리체CC 화순', region: '전남', address: '전라남도 화순군 춘양면', lat: 34.9540, lng: 126.9208, holes: 18, type: '회원제' }, // 문체부 2024 + OSM 좌표
  { name: '조아밸리CC', region: '전남', address: '전라남도 화순군 도곡면', lat: 34.9871, lng: 126.9393, holes: 9, type: '대중제' }, // 문체부 2024 + OSM 좌표
  // ·· 광주 (문체부 2024) ··
  { name: '에콜리안광산골프장', region: '광주', address: '광주광역시 광산구 연산동', lat: 35.1080, lng: 126.7419, holes: 9, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '빛고을CC', region: '광주', address: '광주광역시 남구 노대동', lat: 35.0978, lng: 126.8979, holes: 9, type: '대중제' }, // 문체부 2024 + OSM 좌표
  // ·· 경북 (문체부 2024) ··
  { name: '인터불고CC', region: '경북', address: '경상북도 경산시', lat: 35.7945, lng: 128.7603, holes: 27, type: '회원제' }, // 문체부 2024 + OSM 좌표
  { name: '경주CC', region: '경북', address: '경상북도 경주시', lat: 35.8659, lng: 129.2633, holes: 27, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '경주신라CC', region: '경북', address: '경상북도 경주시', lat: 35.8555, lng: 129.2847, holes: 36, type: '회원제' }, // 문체부 2024 + OSM 좌표
  { name: '골프존카운티 감포', region: '경북', address: '경상북도 경주시 감포읍', lat: 35.7755, lng: 129.4839, holes: 18, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '디아너스CC', region: '경북', address: '경상북도 경주시', lat: 35.8233, lng: 129.2962, holes: 27, type: '회원제' }, // 문체부 2024 + OSM 좌표
  { name: '보문GC', region: '경북', address: '경상북도 경주시', lat: 35.8598, lng: 129.2737, holes: 18, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '서라벌GC', region: '경북', address: '경상북도 경주시 외동읍', lat: 35.6890, lng: 129.2781, holes: 45, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '선리치GC', region: '경북', address: '경상북도 경주시 안강읍', lat: 35.9510, lng: 129.2051, holes: 9, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '안강레전드GC', region: '경북', address: '경상북도 경주시 안강읍', lat: 35.9980, lng: 129.1634, holes: 9, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '이스트힐CC', region: '경북', address: '경상북도 경주시 양남면', lat: 35.7233, lng: 129.3787, holes: 18, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '대가야CC', region: '경북', address: '경상북도 고령군 대가야읍', lat: 35.7155, lng: 128.2501, holes: 9, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '마스터피스CC', region: '경북', address: '경상북도 고령군 쌍림면', lat: 35.7047, lng: 128.2182, holes: 18, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '유니밸리CC', region: '경북', address: '경상북도 고령군 고령읍', lat: 35.6806, lng: 128.2918, holes: 9, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '골프존카운티 선산', region: '경북', address: '경상북도 구미시 산동면', lat: 36.1573, lng: 128.4509, holes: 18, type: '회원제' }, // 문체부 2024 + OSM 좌표
  { name: '구미CC', region: '경북', address: '경상북도 구미시 장천면', lat: 36.1684, lng: 128.4842, holes: 27, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '애플밸리CC', region: '경북', address: '경상북도 김천시 어모면', lat: 36.2243, lng: 128.0594, holes: 9, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '포도CC', region: '경북', address: '경상북도 김천시 구성면', lat: 36.0414, lng: 128.0579, holes: 27, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '블루원상주골프리조트', region: '경북', address: '경상북도 상주시 모서면', lat: 36.3355, lng: 127.9455, holes: 18, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '남안동CC', region: '경북', address: '경상북도 안동시 일직면', lat: 36.4738, lng: 128.6106, holes: 18, type: '회원제' }, // 문체부 2024 + OSM 좌표
  { name: '안동레이크GC', region: '경북', address: '경상북도 안동시', lat: 36.5643, lng: 128.7825, holes: 18, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '안동리버힐CC', region: '경북', address: '경상북도 안동시 풍천면', lat: 36.4897, lng: 128.5732, holes: 18, type: '회원제' }, // 문체부 2024 + OSM 좌표
  { name: '오션비치CC', region: '경북', address: '경상북도 영덕군 강구면', lat: 36.3426, lng: 129.3736, holes: 27, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '시엘GC', region: '경북', address: '경상북도 영천시 청통면', lat: 35.9945, lng: 128.8576, holes: 9, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '오펠GC 영천', region: '경북', address: '경상북도 영천시 고경면', lat: 36.0099, lng: 129.0543, holes: 27, type: '회원제' }, // 문체부 2024 + OSM 좌표
  { name: '청통골프장', region: '경북', address: '경상북도 영천시 청통면', lat: 35.9877, lng: 128.8122, holes: 18, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '엠스클럽의성', region: '경북', address: '경상북도 의성군 봉양면', lat: 36.2817, lng: 128.5567, holes: 27, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '파라지오CC', region: '경북', address: '경상북도 의성군 봉양면', lat: 36.2934, lng: 128.5527, holes: 18, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '그레이스CC', region: '경북', address: '경상북도 청도군 이서면', lat: 35.6610, lng: 128.6439, holes: 27, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '오션힐스청도GC', region: '경북', address: '경상북도 청도군 매전면', lat: 35.6753, lng: 128.8127, holes: 18, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '펜타뷰GC', region: '경북', address: '경상북도 청도군 금천면', lat: 35.7405, lng: 128.8597, holes: 9, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '마이다스 구미GC', region: '경북', address: '경상북도 칠곡군 가산면', lat: 36.0823, lng: 128.4710, holes: 9, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '세븐밸리CC', region: '경북', address: '경상북도 칠곡군 왜관읍', lat: 36.0153, lng: 128.4641, holes: 18, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '칠곡아이위시CC', region: '경북', address: '경상북도 칠곡군 기산면', lat: 35.9450, lng: 128.3735, holes: 9, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '파미힐스CC', region: '경북', address: '경상북도 칠곡군 왜관읍', lat: 36.0036, lng: 128.4436, holes: 36, type: '회원제' }, // 문체부 2024 + OSM 좌표
  { name: '청하이스턴CC', region: '경북', address: '경상북도 포항시 청하면', lat: 36.1627, lng: 129.3623, holes: 9, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '포항CC', region: '경북', address: '경상북도 포항시 송라면', lat: 36.2231, lng: 129.3400, holes: 18, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '오션힐스포항CC', region: '경북', address: '경상북도 포항시 북구 송라면', lat: 36.2449, lng: 129.3509, holes: 27, type: '회원제' }, // 문체부 2024 + OSM 좌표
  // ·· 경남 (문체부 2024) ··
  { name: '거제드비치GC', region: '경남', address: '경상남도 거제시 장목면', lat: 35.0120, lng: 128.6737, holes: 18, type: '회원제' }, // 문체부 2024 + OSM 좌표
  { name: '거제뷰CC', region: '경남', address: '경상남도 거제시 거제면', lat: 34.8801, lng: 128.5886, holes: 18, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '클럽디거창', region: '경남', address: '경상남도 거창군 신원면', lat: 35.5930, lng: 127.9051, holes: 27, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '고성CC', region: '경남', address: '경상남도 고성군 고성읍', lat: 34.9453, lng: 128.3584, holes: 9, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '고성노벨CC', region: '경남', address: '경상남도 고성군 회화면', lat: 35.0674, lng: 128.4074, holes: 27, type: '회원제' }, // 문체부 2024 + OSM 좌표
  { name: '가야CC', region: '경남', address: '경상남도 김해시', lat: 35.2732, lng: 128.8969, holes: 54, type: '회원제' }, // 문체부 2024 + OSM 좌표
  { name: '김해상록CC', region: '경남', address: '경상남도 김해시 한림면', lat: 35.2734, lng: 128.7958, holes: 18, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '포웰CC 김해', region: '경남', address: '경상남도 김해시 진례면', lat: 35.2368, lng: 128.7853, holes: 18, type: '회원제' }, // 문체부 2024 + OSM 좌표
  { name: '아난티남해CC', region: '경남', address: '경상남도 남해군 남면', lat: 34.7726, lng: 127.8547, holes: 18, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '리더스CC', region: '경남', address: '경상남도 밀양시', lat: 35.4755, lng: 128.8121, holes: 27, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '밀양노벨CC', region: '경남', address: '경상남도 밀양시 단장면', lat: 35.4765, lng: 128.8638, holes: 18, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '밀양에스파크골프리조트', region: '경남', address: '경상남도 밀양시 단장면', lat: 35.4964, lng: 128.8276, holes: 18, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '골프존카운티 사천', region: '경남', address: '경상남도 사천시 서포면', lat: 35.0098, lng: 127.9507, holes: 27, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '삼삼CC', region: '경남', address: '경상남도 사천시 축동면', lat: 35.1098, lng: 128.0476, holes: 9, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '서경타니CC', region: '경남', address: '경상남도 사천시 곤양면', lat: 35.0988, lng: 128.0195, holes: 36, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '다이아몬드CC', region: '경남', address: '경상남도 양산시 상북면', lat: 35.4234, lng: 129.0315, holes: 18, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '양산CC', region: '경남', address: '경상남도 양산시 상북면', lat: 35.4002, lng: 129.0426, holes: 27, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '양산동원로얄CC', region: '경남', address: '경상남도 양산시', lat: 35.3954, lng: 129.0204, holes: 18, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '에이원CC', region: '경남', address: '경상남도 양산시', lat: 35.3755, lng: 129.1740, holes: 27, type: '회원제' }, // 문체부 2024 + OSM 좌표
  { name: '통도파인이스트CC', region: '경남', address: '경상남도 양산시 하북면', lat: 35.4864, lng: 129.1005, holes: 36, type: '회원제' }, // 문체부 2024 + OSM 좌표
  { name: '의령 리온CC', region: '경남', address: '경상남도 의령군 칠곡면', lat: 35.3560, lng: 128.1837, holes: 27, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '의령친환경골프장', region: '경남', address: '경상남도 의령군 의령읍', lat: 35.2922, lng: 128.2909, holes: 9, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '진주CC', region: '경남', address: '경상남도 진주시 진성면', lat: 35.1753, lng: 128.2399, holes: 18, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '부곡CC', region: '경남', address: '경상남도 창녕군 부곡면', lat: 35.4474, lng: 128.5783, holes: 18, type: '회원제' }, // 문체부 2024 + OSM 좌표
  { name: '힐마루CC 창녕', region: '경남', address: '경상남도 창녕군 장마면', lat: 35.4953, lng: 128.4943, holes: 36, type: '회원제' }, // 문체부 2024 + OSM 좌표
  { name: '창원CC', region: '경남', address: '경상남도 창원시 의창구', lat: 35.2628, lng: 128.6613, holes: 18, type: '회원제' }, // 문체부 2024 + OSM 좌표
  { name: '아라미르 골프&리조트', region: '경남', address: '경상남도 창원시 진해구', lat: 35.0898, lng: 128.7481, holes: 36, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '경남스카이뷰CC', region: '경남', address: '경상남도 함양군 서상면', lat: 35.6880, lng: 127.7164, holes: 18, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '아델스코트CC', region: '경남', address: '경상남도 합천군 가야면', lat: 35.7009, lng: 128.0847, holes: 27, type: '대중제' }, // 문체부 2024 + OSM 좌표
  // ·· 대구 (문체부 2024) ··
  { name: '구니CC', region: '대구', address: '대구광역시 군위군 군위읍', lat: 36.2525, lng: 128.5423, holes: 18, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '이지스카이CC', region: '대구', address: '대구광역시 군위군 군위읍', lat: 36.2890, lng: 128.5403, holes: 18, type: '대중제' }, // 문체부 2024 + OSM 좌표
  // ·· 울산 (문체부 2024) ··
  { name: '베이스타즈CC', region: '울산', address: '울산광역시 북구', lat: 35.5892, lng: 129.4375, holes: 18, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '오르비스GC', region: '울산', address: '울산광역시 울주군 온양읍', lat: 35.4497, lng: 129.2765, holes: 18, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '울산골프장', region: '울산', address: '울산광역시 울주군 웅촌면', lat: 35.4424, lng: 129.1838, holes: 27, type: '회원제' }, // 문체부 2024 + OSM 좌표
  // ·· 부산 (문체부 2024) ··
  { name: '부산CC', region: '부산', address: '부산광역시 금정구', lat: 35.2985, lng: 129.0905, holes: 18, type: '회원제' }, // 문체부 2024 + OSM 좌표
  { name: '기장동원로얄CC', region: '부산', address: '부산광역시 기장군 기장읍', lat: 35.2574, lng: 129.1884, holes: 9, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '스톤게이트CC', region: '부산', address: '부산광역시 기장군 일광읍', lat: 35.2875, lng: 129.2015, holes: 18, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '해운대CC', region: '부산', address: '부산광역시 기장군 정관면', lat: 35.3661, lng: 129.2015, holes: 27, type: '회원제' }, // 문체부 2024 + OSM 좌표
  { name: '해운대비치 골프&리조트', region: '부산', address: '부산광역시 기장군 기장읍', lat: 35.2235, lng: 129.2205, holes: 18, type: '회원제' }, // 문체부 2024 + OSM 좌표
  // ·· 제주 (문체부 2024) ··
  { name: '더클래식CC', region: '제주', address: '제주특별자치도 서귀포시 남원읍', lat: 33.3688, lng: 126.6808, holes: 18, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '부영CC', region: '제주', address: '제주특별자치도 서귀포시 남원읍', lat: 33.3602, lng: 126.7222, holes: 27, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '샤인빌파크CC', region: '제주', address: '제주특별자치도 서귀포시 표선면', lat: 33.3424, lng: 126.7824, holes: 18, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '서귀포팬텀 골프&리조트', region: '제주', address: '제주특별자치도 서귀포시', lat: 33.3104, lng: 126.5890, holes: 18, type: '대중제' }, // 문체부 2024 + Nominatim(주소)
  { name: '스프링데일', region: '제주', address: '제주특별자치도 서귀포시 남원읍', lat: 33.3298, lng: 126.6366, holes: 18, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '중문GC', region: '제주', address: '제주특별자치도 서귀포시', lat: 33.2498, lng: 126.4061, holes: 18, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '캐슬렉스제주', region: '제주', address: '제주특별자치도 서귀포시 안덕면', lat: 33.3401, lng: 126.3487, holes: 27, type: '회원제' }, // 문체부 2024 + OSM 좌표
  { name: '그린필드GC', region: '제주', address: '제주특별자치도 제주시 조천읍', lat: 33.4643, lng: 126.6433, holes: 18, type: '회원제' }, // 문체부 2024 + OSM 좌표
  { name: '라온GC', region: '제주', address: '제주특별자치도 제주시 한경면', lat: 33.3393, lng: 126.2780, holes: 27, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '라헨느CC', region: '제주', address: '제주특별자치도 제주시 봉개동', lat: 33.4575, lng: 126.6069, holes: 18, type: '회원제' }, // 문체부 2024 + OSM 좌표
  { name: '아덴힐', region: '제주', address: '제주특별자치도 제주시', lat: 33.3463, lng: 126.3651, holes: 18, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '에버리스CC', region: '제주', address: '제주특별자치도 제주시', lat: 33.3746, lng: 126.3627, holes: 27, type: '회원제' }, // 문체부 2024 + OSM 좌표
  { name: '에코랜드', region: '제주', address: '제주특별자치도 제주시 조천읍', lat: 33.4608, lng: 126.6721, holes: 27, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '엘리시안제주', region: '제주', address: '제주특별자치도 제주시', lat: 33.3745, lng: 126.3736, holes: 36, type: '회원제' }, // 문체부 2024 + OSM 좌표
  { name: '크라운CC', region: '제주', address: '제주특별자치도 제주시 조천읍', lat: 33.5294, lng: 126.6955, holes: 27, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '타미우스CC', region: '제주', address: '제주특별자치도 제주시 애월읍', lat: 33.3520, lng: 126.3978, holes: 27, type: '회원제' }, // 문체부 2024 + OSM 좌표
  { name: '플라자CC 제주', region: '제주', address: '제주특별자치도 제주시', lat: 33.4491, lng: 126.6299, holes: 9, type: '대중제' }, // 문체부 2024 + OSM 좌표
  { name: '한라산CC', region: '제주', address: '제주특별자치도 제주시', lat: 33.4392, lng: 126.5456, holes: 18, type: '대중제' }, // 문체부 2024 + OSM 좌표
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
