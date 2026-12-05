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
  // ── 수도권 Phase B (2026-12-01~02 수집, docs/data/metro-fee-collection.md) ──
  'gyeonggi-060': 'https://www.ansungcc.co.kr/Guide/Fees.aspx', // 안성CC
  'gyeonggi-070': 'https://www.kccgolf.co.kr/common/operation/operation03.php', // 금강CC
  'gyeonggi-089': 'https://www.jayurocc.com/View?ID=guide02', // 자유로CC (실시간·변동 요금 안내)
  'gyeonggi-059': 'https://www.shinangolf.com/guide/fee', // 신안CC
  'gyeonggi-041': 'https://www.shinangolf.com/guide/fee', // 그린힐CC
  'gyeonggi-115': 'https://www.npcc.co.kr/guide/fee.asp', // 노스팜CC
  'gyeonggi-128': 'https://www.philosgc.com/Guide/Fees.aspx', // 필로스CC
  'gyeonggi-094': 'http://www.sehyeoncc.com/guide/guide.asp', // 세현CC (실시간·변동 요금 안내)
  'gyeonggi-079': 'https://www.skyvalley.co.kr/skyvalley/swp/charge', // 스카이밸리CC
  'gyeonggi-096': 'https://www.sunningpoint.com/guide/guide.asp', // 써닝포인트CC
  'gyeonggi-047': 'https://www.visionhillscc.co.kr/guide/guide02.asp', // 비전힐스CC
  'gyeonggi-063': 'https://www.winchestgc.co.kr/swp/guide/fee', // 윈체스트GC (실시간·변동 요금 안내)
  'gyeonggi-098': 'https://www.yongincc.com/Guide/Fees.aspx', // 용인CC (실시간·변동 요금 안내)
  'gyeonggi-068': 'https://www.thestarhue.com/sginfo.asp', // 더스타휴 골프앤리조트
  'gyeonggi-069': 'https://www.yeojoocc.co.kr/swp/charge', // 여주CC
  'gyeonggi-053': 'http://www.jaeil-cc.co.kr/jaeil/guide/fee.asp', // 제일CC
  'gyeonggi-083': 'https://www.sunvalley.co.kr/yeoju/golf/golf_use02', // 여주썬밸리CC
  'gyeonggi-040': 'https://www.konjiamgolfclub.co.kr/intro/charge.dev', // 곤지암GC
  'gyeonggi-125': 'https://www.adoniscc.co.kr/intro/guide', // 아도니스CC
  'gyeonggi-031': 'https://www.sunhillgolf.co.kr/HomePage/views/guide/price', // 썬힐GC (실시간·변동 요금 안내)
  'gyeonggi-077': 'http://sophiagreen.co.kr/swp/charge', // 소피아그린CC (실시간·변동 요금 안내)
  'gyeonggi-044': 'https://www.gimpocc.co.kr/guide/fee', // 김포씨사이드CC
  'gyeonggi-124': 'https://www.teecloud.co.kr/new/guide/cost.asp', // 티클라우드CC
  'gyeonggi-034': 'https://www.goyangcc.com/guide/fee-info', // 고양CC (실시간·변동 요금 안내)
  'gyeonggi-086': 'https://www.castlepine.co.kr/pagesite/use/charge.asp', // 캐슬파인GC (실시간·변동 요금 안내)
  'gyeonggi-114': 'https://www.silkvalleygc.co.kr/use/charge.asp', // 이천실크밸리GC (실시간·변동 요금 안내)
  'gyeonggi-032': 'https://ananti.kr/ko/chord/golfclub/information', // 아난티클럽 서울
  'gyeonggi-052': 'https://www.theheavenresort.com/ISLANDRESORT/course_greenfee.asp', // 더헤븐CC (실시간·변동 요금 안내)
  'gyeonggi-054': 'https://www.golfzoncounty.com/golfclub/resvGuide?golfclubSeq=53', // 골프존카운티 안성H (실시간·변동 요금 안내)
  'gyeonggi-055': 'https://www.golfzoncounty.com/golfclub/resvGuide?golfclubSeq=2', // 골프존카운티 안성W (실시간·변동 요금 안내)
  'gyeonggi-064': 'https://www.golfzoncounty.com/golfclub/resvGuide?golfclubSeq=64', // 이글몬트CC (실시간·변동 요금 안내)
  'gyeonggi-080': 'https://www.onetheclub.com/shilla/charge', // 신라CC (실시간·변동 요금 안내)
  'gyeonggi-116': 'https://www.bestvalleygc.com/Info/Fees', // 베스트밸리GC
  'gyeonggi-117': 'https://www.seowongolf.co.kr/hills/reservation/fee', // 서원힐스CC (2026-11-27 수집분, Phase A 추가로 id 매칭됨)
  // ── 수도권 Phase B 2차 (2026-12-04 수집, 다른 호스트·SPA 8곳) ──
  'seoul-001': 'https://inseoul27.co.kr/m52.php', // 인서울27골프클럽 (실시간·변동 요금 안내)
  'gyeonggi-082': 'https://www.clublonge.com/Club/yangpyeong/GreenFee', // TPC 양평 (클럽론게 통합 사이트, 주차별 변동 그린피표)
  'gyeonggi-085': 'https://www.jayucc.co.kr/guide/reserve-fee-information', // 자유CC
  'gyeonggi-036': 'https://www.olympicsports.co.kr/use-information/fee-information', // 올림픽CC (실시간 조인 예약, 변동)
  'gyeonggi-067': 'https://www.songchoo.co.kr/use-information/fee-info', // 송추CC
  'gyeonggi-093': 'https://yi.blueone.com/reservation/reservation?type=3&subType=0', // 블루원 용인CC (회원 요금제 탭, 변동 범위)
  'gyeonggi-084': 'https://ipocc.com/custom-menu/242', // 이포CC
  'gyeonggi-119': 'https://www.jpublic.co.kr/info/price', // 제이퍼블릭GC (12홀 요금)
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
  // ── 수도권 Phase B 확인 (2026-12-01~02, docs/data/metro-fee-collection.md). 사이트 제목·주소로 공식 사이트임을 확인 ──
  'gyeonggi-060': 'https://www.ansungcc.co.kr', // 안성CC
  'gyeonggi-070': 'https://www.kccgolf.co.kr', // 금강CC
  'gyeonggi-089': 'https://www.jayurocc.com', // 자유로CC
  'gyeonggi-088': 'https://www.ferrumclub.com', // 페럼클럽 (요금표는 이미지, 그린피 미게시)
  'gyeonggi-056': 'https://www.golfclubq.com', // 골프클럽Q 안성 (월별 그린피 공지)
  'gyeonggi-041': 'https://www.shinangolf.com/club/greenhillcc', // 그린힐CC (신안그룹 통합 사이트)
  'gyeonggi-059': 'https://www.shinangolf.com', // 신안CC (신안그룹 통합 사이트)
  'gyeonggi-115': 'https://www.npcc.co.kr', // 노스팜CC
  'gyeonggi-128': 'https://www.philosgc.com', // 필로스CC
  'gyeonggi-094': 'http://www.sehyeoncc.com', // 세현CC (https는 프록시 경유 오류, http 확인)
  'gyeonggi-079': 'https://www.skyvalley.co.kr', // 스카이밸리CC
  'gyeonggi-096': 'https://www.sunningpoint.com', // 써닝포인트CC
  'gyeonggi-058': 'https://www.maestrocc.co.kr', // 마에스트로CC (그린피 미게시)
  'gyeonggi-071': 'https://www.namyeoju.co.kr', // 남여주GC (그린피 미게시)
  'gyeonggi-047': 'https://www.visionhillscc.co.kr', // 비전힐스CC
  'gyeonggi-063': 'https://www.winchestgc.co.kr', // 윈체스트GC
  'gyeonggi-098': 'https://www.yongincc.com', // 용인CC
  'gyeonggi-068': 'https://www.thestarhue.com', // 더스타휴 골프앤리조트
  'gyeonggi-069': 'https://www.yeojoocc.co.kr', // 여주CC
  'gyeonggi-053': 'http://www.jaeil-cc.co.kr', // 제일CC
  'gyeonggi-083': 'https://www.sunvalley.co.kr/yeoju/golf/intro', // 여주썬밸리CC (썬밸리 통합 사이트)
  'gyeonggi-040': 'https://www.konjiamgolfclub.co.kr', // 곤지암GC
  'gyeonggi-125': 'https://www.adoniscc.co.kr', // 아도니스CC
  'gyeonggi-031': 'https://www.sunhillgolf.co.kr', // 썬힐GC
  'gyeonggi-077': 'http://sophiagreen.co.kr', // 소피아그린CC (https는 프록시 경유 오류, http 확인)
  'gyeonggi-044': 'https://www.gimpocc.co.kr', // 김포씨사이드CC
  'gyeonggi-124': 'https://www.teecloud.co.kr', // 티클라우드CC
  'gyeonggi-034': 'https://www.goyangcc.com', // 고양CC
  'gyeonggi-086': 'https://www.castlepine.co.kr', // 캐슬파인GC
  'gyeonggi-114': 'https://www.silkvalleygc.co.kr', // 이천실크밸리GC
  'gyeonggi-120': 'https://www.tigercc.co.kr', // 타이거CC (요금 페이지 없음)
  'gyeonggi-062': 'https://www.edenblue.co.kr', // 에덴블루CC (그린피 미게시)
  'gyeonggi-032': 'https://ananti.kr/ko/chord', // 아난티클럽 서울 (현 아난티 코드)
  'gyeonggi-052': 'https://www.theheavenresort.com', // 더헤븐CC
  'gyeonggi-033': 'https://www.midasgolf.co.kr', // 마이다스밸리 청평 (robots로 요금 페이지 미수집)
  'gyeonggi-110': 'https://www.midasgolf.co.kr', // 마이다스레이크 이천 (robots로 요금 페이지 미수집)
  'gyeonggi-075': 'https://route52cc.com', // 루트52CC (robots로 요금 페이지 미수집)
  'gyeonggi-080': 'https://www.onetheclub.com/shilla/', // 신라CC (원더클럽 통합 사이트)
  'gyeonggi-116': 'https://www.bestvalleygc.com', // 베스트밸리GC
  'gyeonggi-039': 'https://www.kn300.com', // 강남300CC (그린피 미게시)
  'gyeonggi-085': 'https://www.jayucc.co.kr', // 자유CC (SPA, 2차에서 앱 번들로 요금 수집)
  'gyeonggi-067': 'https://www.songchoo.co.kr', // 송추CC (SPA, 2차에서 요금 청크로 수집)
  'gyeonggi-093': 'https://yi.blueone.com', // 블루원 용인CC (SPA, 2차에서 예약 청크로 요금 확인)
  'gyeonggi-036': 'https://www.olympicsports.co.kr', // 올림픽CC (SPA, 2차에서 주소 확인)
  'gyeonggi-084': 'https://ipocc.com', // 이포CC (holeinonecloud SaaS, 2차에서 API로 주소 확인)
  'gyeonggi-119': 'https://www.jpublic.co.kr', // 제이퍼블릭GC (holeinonecloud SaaS, 2차에서 API로 주소 확인)
  'seoul-001': 'https://inseoul27.co.kr', // 인서울27골프클럽 (www의 https는 인증서 불일치라 apex)
  'gyeonggi-082': 'https://www.clublonge.com/Club/yangpyeong/About', // TPC 양평 (tpcgolf.co.kr → 클럽론게 통합 사이트 301)
};
