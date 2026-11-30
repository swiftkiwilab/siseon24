/**
 * 골프장별 예약 링크 (course id → URL).
 *
 * courses.ts 의 SEEDS 줄은 scripts/gen-official-fees.mjs 가 정규식으로 읽으므로 건드리지 않고,
 * 링크는 이 파일에 따로 둔다. courses.ts 가 id 로 찾아 Course.bookingUrl / Course.website 에 붙인다.
 *
 * 원칙: 직접 확인한 URL만 넣는다. 추측한 경로(예: /reservation)를 만들어 넣지 않는다.
 * 확인된 게 없으면 비워 두면 된다. 예약 버튼은 자동으로 네이버 검색으로 넘어간다.
 */

/**
 * 공식 예약 / 예약 안내 페이지.
 * 출처: docs/data/fee-samples.json · src/data/officialFees.ts 의 sourceUrl (2026-11-27 수집).
 * 실시간 요금 골프장(클럽72·오라)은 이 페이지에서 '실시간 예약'으로 이어진다.
 */
export const BOOKING_URLS: Readonly<Record<string, string>> = {
  'gyeonggi-003': 'https://www.88countryclub.co.kr/Guide/Fees.aspx', // 88CC
  'gyeonggi-011': 'https://www.newseoulgolf.co.kr/guide/fee.asp', // 뉴서울CC
  'gyeonggi-020': 'https://www.seowongolf.co.kr/valley/reservation/fee', // 서원밸리CC (예약 메뉴 하위)
  'gyeonggi-023': 'https://www.crystalvalley.co.kr/html/guide/guide03.asp', // 크리스탈밸리CC
  'gyeonggi-027': 'https://www.montvertcc.com/public/swp/charge', // 몽베르CC (실시간 예약 안내 포함)
  'gangwon-003': 'https://www.elysian.co.kr/about-gangchon/golf', // 엘리시안강촌CC
  'chungnam-001': 'https://whcc.kolon.co.kr/pagesite/use/charge.asp', // 우정힐스CC
  'incheon-001': 'https://onetheclub.com/club72/charge', // 클럽72 (실시간 예약가)
  'jeju-006': 'https://www.golfzoncounty.com/golfclub/resvGuide?golfclubSeq=3', // 오라CC (골프존카운티 예약 안내)
};

/**
 * 요금표는 못 읽었지만 공식 홈페이지 호스트는 확인된 골프장.
 * 출처: docs/data/fee-source-feasibility.md 3절 표. 호스트가 '추정'·'미확인'인 곳(남서울CC, yscc)은 넣지 않았다.
 * Course.website 로 들어가 상세 화면의 홈페이지 줄과 예약 버튼(공식 홈페이지)에 쓰인다.
 */
export const OFFICIAL_HOMEPAGES: Readonly<Record<string, string>> = {
  'gyeonggi-001': 'https://www.lakesidecc.co.kr', // 레이크사이드CC (해외 IP 차단, 국내에서는 열림)
  'gyeonggi-007': 'https://www.hwasancc.com', // 화산CC
  'gyeonggi-014': 'https://www.blueheron.co.kr', // 블루헤런GC
  'gangwon-001': 'https://www.oakvalley.co.kr', // 오크밸리CC
  'jeonbuk-001': 'https://www.gunsancc.net', // 군산CC
  'busan-001': 'https://www.asiadcc.co.kr', // 아시아드CC
};
