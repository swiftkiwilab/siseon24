# 수도권 신규 골프장 공식 그린피 수집 (Phase B)

- 수집일: 2026-12-01 23:47 ~ 2026-12-02 00:10 (UTC)
- 대상: [`metro-hosts.json`](./metro-hosts.json)의 62개 골프장(57개 호스트)
- 결과: [`fee-samples.json`](./fee-samples.json)에 33건 추가(기존 10건은 그대로) → `node scripts/gen-official-fees.mjs`로 [`src/data/officialFees.ts`](../../src/data/officialFees.ts) 재생성(43곳 매칭, UNMATCHED 없음)
- 방법은 [`fee-source-feasibility.md`](./fee-source-feasibility.md)와 같습니다. robots.txt를 먼저 받고, 일반 브라우저 UA로 호스트당 1.2초 이상 간격, 호스트당 15건 이하로 요청했습니다. SPA는 Playwright로 열고 이미지·폰트·미디어·스타일시트와 다른 호스트 요청을 막았으며, 같은 호스트 요청도 1.1초 간격으로 줄 세웠습니다. 로그인이 필요한 경로와 예약 캘린더는 열지 않았습니다.

## 1. 요약

| 구분 | 골프장 수 | 비고 |
|---|---:|---|
| 공식 사이트 확인 | **49** | 주소·상호·코스명으로 확인 43, 앱 번들 문자열로 확인 2(송추·블루원 용인), 사이트 제목만 확인 3(올림픽·이포·제이퍼블릭), 운영사 구장 목록으로 확인 1(이글몬트) |
| 고정 요금표 판독 | **19** | 비회원(또는 일반) 18홀 주중·주말 값이 있어 지도 대표가가 공식값으로 바뀜 |
| 실시간·변동 요금 | **14** | 고정 그린피 없음(실시간 예약·월별 공지·범위 게시). 카트비·캐디피만 기록 |
| 그린피 미게시 | **7** | 공식 사이트는 맞지만 요금 페이지에 그린피 금액이나 변동 안내가 없음. fee-samples에 넣지 않음 |
| robots 차단 | **4** | 마이다스 2곳(같은 호스트), 루트52, 베어크리크 |
| redirect-blocked | **2** | 아래 3절 허용 목록 후보 |
| API·자산 호스트 차단(SPA) | **6** | 본문을 다른 호스트에서 받아 와 렌더링 불가. 아래 3절 |
| 접근 불가 | **8** | WAF 403(Incapsula·CloudFront 등), 502·503 |
| 로그인 필요 | **1** | 트리니티클럽 |
| 잘못된 host | **1** | 골프존카운티 한림안성 |

합계 19 + 14 + 7 + 4 + 2 + 6 + 8 + 1 + 1 = 62.
이글몬트CC는 metro-hosts의 `www.eaglemontcc.co.kr`가 502로 응답하지 않았습니다. 그래서 골프존카운티 구장 목록(`golfclubSeq=64`)을 공식 운영 사이트로 보고 '실시간 변동'에 넣었습니다.

**공식 요금표(대표가)를 얻은 19곳**: 안성CC, 금강CC, 신안CC, 그린힐CC, 노스팜CC, 필로스CC, 스카이밸리CC, 써닝포인트CC, 비전힐스CC, 더스타휴 골프앤리조트, 여주CC, 제일CC, 여주썬밸리CC, 곤지암GC, 아도니스CC, 김포씨사이드CC, 티클라우드CC, 아난티클럽 서울, 베스트밸리GC

**실시간 변동으로 등록한 14곳**(앱에서 '변동' 배지와 카트비·캐디피 표시): 자유로CC, 세현CC, 윈체스트GC, 용인CC, 썬힐GC, 소피아그린CC, 고양CC, 캐슬파인GC, 이천실크밸리GC, 더헤븐CC, 골프존카운티 안성H, 골프존카운티 안성W, 이글몬트CC, 신라CC

부수 효과: 2026-11-27에 수집한 서원힐스CC는 그동안 UNMATCHED였습니다. Phase A에서 `gyeonggi-117`로 SEEDS에 추가되어 이번 재생성 때 함께 매칭됐습니다(실시간 변동). `BOOKING_URLS`에도 넣었습니다.

## 2. 골프장별 결과

'대표가'는 `headlineFromSheet` 규칙에 따른 비회원(없으면 일반) 18홀 주중/주말 값입니다. 카트·캐디는 팀당 금액(원)입니다.

| id | 골프장 | host | 공식 사이트 확인 | 결과 | 대표가 | 카트·캐디 | 요금 출처 URL | 비고 |
|---|---|---|---|---|---|---|---|---|
| seoul-001 | 인서울27골프클럽 | www.inseoul27.co.kr | 미확인 | redirect-blocked: inseoul27.co.kr |  |  |  | https는 인증서 불일치(CN=kiturami.co.kr), http는 apex로 301 |
| gyeonggi-028 | 가평베네스트GC | www.benestgolf.com | 미확인 | 접근 불가 |  |  |  | Incapsula WAF 403(robots.txt 포함) |
| gyeonggi-029 | 리앤리CC | www.leenleecc.co.kr | 미확인 | 접근 불가 |  |  |  | robots.txt만 200(Allow: /), 페이지는 403 Forbidden |
| gyeonggi-030 | 베뉴지CC | www.venuegcc.com | 미확인 | 접근 불가 |  |  |  | https 프로토콜 오류, http 502(upstream) |
| gyeonggi-031 | 썬힐GC | www.sunhillgolf.co.kr | 확인(가평 조종면 운악청계로 809, 정규 36홀) | 실시간 변동 |  | 카트 100,000 · 캐디 150,000 | https://www.sunhillgolf.co.kr/HomePage/views/guide/price | 시간대별 차등 범위만 게시(주중 14~18.8만, 주말 19~24.7만) |
| gyeonggi-032 | 아난티클럽 서울 | ananti.kr | 확인(아난티 코드 골프클럽, 가평 설악면 유명로 961-34) | 고정 요금표 | 주중 260,000 / 주말 290,000 | 카트 110,000 · 캐디 150,000 | https://ananti.kr/ko/chord/golfclub/information | 현 명칭 아난티 코드. 시행일 2024-01-01 |
| gyeonggi-033 | 마이다스밸리 청평 | www.midasgolf.co.kr | 확인(루트 페이지 메뉴에 마이다스밸리 청평) | robots 차단 |  |  |  | Disallow: / , Allow: /$ — 요금 /Reservation/ReservPrice 미수집 |
| gyeonggi-034 | 고양CC | www.goyangcc.com | 확인(고양 덕양구 흥도로 304-23) | 실시간 변동 |  | 캐디 150,000 | https://www.goyangcc.com/guide/fee-info | 월별 그린피 게시판 안내. 카트 1인당 25,000원 |
| gyeonggi-036 | 올림픽CC | www.olympicsports.co.kr | 제목만(올림픽CC) | API 차단: api.olympicsports.co.kr |  |  |  | Vue SPA, 본문 API가 별도 호스트 |
| gyeonggi-039 | 강남300CC | www.kn300.com | 확인(광주시 목동 497-6, 18홀) | 그린피 미게시 |  |  |  | 요금 메뉴 없음. 모바일 이용안내에 "비회원 대비 60~70% 할인" 문구만 |
| gyeonggi-040 | 곤지암GC | www.konjiamgolfclub.co.kr | 확인(광주 도척면 도척윗로 280) | 고정 요금표 | 주중 310,000 / 주말 330,000 | 카트 120,000 · 캐디 180,000 | https://www.konjiamgolfclub.co.kr/intro/charge.dev | robots가 /operate/ 차단 → 허용 경로 /intro/charge.dev 사용 |
| gyeonggi-041 | 그린힐CC | www.shinangolf.com | 확인(신안그룹 사이트 그린힐CC 소개: 곤지암읍 내선길 176, 18홀) | 고정 요금표 | 주중 195,000 / 주말 290,000 | 카트 100,000 · 캐디 150,000 | https://www.shinangolf.com/guide/fee | 신안그룹 통합 요금 페이지(천원 단위) |
| gyeonggi-044 | 김포씨사이드CC | www.gimpocc.co.kr | 확인(김포 월곶면 김포대로 2801번길 219) | 고정 요금표 | 주중 220,000 / 주말 270,000 | 카트 100,000 · 캐디 150,000 | https://www.gimpocc.co.kr/guide/fee | 형태 수정(대중제→회원제) |
| gyeonggi-047 | 비전힐스CC | www.visionhillscc.co.kr | 확인(남양주 화도읍 마치로 226-220, 푸터 "회원제 골프장") | 고정 요금표 | 주중 220,000 / 주말 290,000 | 카트 100,000 · 캐디 150,000 | https://www.visionhillscc.co.kr/guide/guide02.asp | 적용일 2024-02-03 |
| gyeonggi-050 | 솔트베이GC | www.saltbay.co.kr | 미확인 | 접근 불가 |  |  |  | http 503, https recv failure |
| gyeonggi-052 | 더헤븐CC | www.theheavenresort.com | 확인(안산 단원구 대선로 466) | 실시간 변동 |  | 카트 100,000 · 캐디 170,000 | https://www.theheavenresort.com/ISLANDRESORT/course_greenfee.asp | 월별 이미지 "150,000원부터~" 판독 |
| gyeonggi-053 | 제일CC | www.jaeil-cc.co.kr | 확인(안산 상록구 태마당로 28) | 고정 요금표 | 주중 230,000 / 주말 290,000 | 카트 100,000 · 캐디 150,000 | http://www.jaeil-cc.co.kr/jaeil/guide/fee.asp | https 불안정 → http |
| gyeonggi-054 | 골프존카운티 안성H | www.golfzoncounty.com | 확인(골프존카운티 구장 목록 seq 53) | 실시간 변동 |  | 카트 100,000 · 캐디 150,000 | https://www.golfzoncounty.com/golfclub/resvGuide?golfclubSeq=53 | metro-hosts의 /gcounty/info/main?cc_code=4 는 404. resvGuide?golfclubSeq=53 |
| gyeonggi-055 | 골프존카운티 안성W | www.golfzoncounty.com | 확인(구장 목록 seq 2) | 실시간 변동 |  | 카트 100,000 · 캐디 150,000 | https://www.golfzoncounty.com/golfclub/resvGuide?golfclubSeq=2 | resvGuide?golfclubSeq=2 |
| gyeonggi-056 | 골프클럽Q 안성 | www.golfclubq.com | 확인(안성 죽산면 장계길 20-229) | 그린피 미게시 |  |  |  | 이용안내에 금액 없음. 월별 그린피는 팝업 이미지 공지 |
| gyeonggi-057 | 포웰CC 안성 (구 루나힐스안성) | as.4wellcc.com | 미확인 | 접근 불가 |  |  |  | robots.txt만 200(Allow: /), 페이지 403 Forbidden |
| gyeonggi-058 | 마에스트로CC | www.maestrocc.co.kr | 확인(안성 양성면 안성맞춤대로 2134-36, 부영) | 그린피 미게시 |  |  |  | 캐디 150,000·카트 90,000원만 게시 |
| gyeonggi-059 | 신안CC | www.shinangolf.com | 확인(신안그룹 푸터: 안성 고삼면 개울말길 149) | 고정 요금표 | 주중 190,000 / 주말 280,000 | 카트 100,000 · 캐디 150,000 | https://www.shinangolf.com/guide/fee | 신안그룹 통합 요금 페이지 |
| gyeonggi-060 | 안성CC | www.ansungcc.co.kr | 확인(안성 죽산면 걸미로 487) | 고정 요금표 | 주중 220,000 / 주말 280,000 | 카트 100,000 · 캐디 150,000 | https://www.ansungcc.co.kr/Guide/Fees.aspx |  |
| gyeonggi-061 | 안성베네스트GC | www.benestgolf.com | 미확인 | 접근 불가 |  |  |  | Incapsula WAF 403 (가평베네스트와 같은 호스트) |
| gyeonggi-062 | 에덴블루CC | www.edenblue.co.kr | 확인(안성 죽산면 녹배길 175) | 그린피 미게시 |  |  |  | "그린피외 이용요금"만(캐디 150,000·카트 100,000). 월별 이용요금은 이벤트 게시판 |
| gyeonggi-063 | 윈체스트GC | www.winchestgc.co.kr | 확인(안성 서운면 오촌길 97-31) | 실시간 변동 |  | 카트 90,000 · 캐디 150,000 | https://www.winchestgc.co.kr/swp/guide/fee |  |
| gyeonggi-064 | 이글몬트CC | www.eaglemontcc.co.kr | host 무응답(502) → 골프존카운티 구장 목록 seq 64 "이글몬트"로 확인 | 실시간 변동 |  | 카트 100,000 · 캐디 150,000 | https://www.golfzoncounty.com/golfclub/resvGuide?golfclubSeq=64 | 홀 수 수정(18→27) |
| gyeonggi-066 | 골프존카운티 한림안성 | www.golfzoncounty.com | wrong | 잘못된 host |  |  |  | 골프존카운티 구장 목록(21곳)에 없음, cc_code=29 404 |
| gyeonggi-067 | 송추CC | www.songchoo.co.kr | 확인(앱 번들 "송추CC/송추컨트리클럽") | API 차단: api.songchoo.co.kr |  |  |  | 올림픽CC와 같은 Vue SPA 템플릿 |
| gyeonggi-068 | 더스타휴 골프앤리조트 | www.thestarhue.com | 확인(양평 양동면 양동로 756) | 고정 요금표 | 주중 250,000 / 주말 320,000 | 카트 120,000 · 캐디 170,000 | https://www.thestarhue.com/sginfo.asp | 형태 수정(대중제→회원제) |
| gyeonggi-069 | 여주CC | www.yeojoocc.co.kr | 확인(여주 월평로 78, YJC) | 고정 요금표 | 주중 210,000 / 주말 270,000 | 카트 120,000 · 캐디 150,000 | https://www.yeojoocc.co.kr/swp/charge | 요금표는 /static/SWP_FILE/charge.html 조각 |
| gyeonggi-070 | 금강CC | www.kccgolf.co.kr | 확인(KCC 금강, 여주 가남읍 여주남로 541) | 고정 요금표 | 주중 200,000 / 주말 270,000 | 카트 120,000 · 캐디 150,000 | https://www.kccgolf.co.kr/common/operation/operation03.php | 홀 수 수정(18→27) |
| gyeonggi-071 | 남여주GC | www.namyeoju.co.kr | 확인(여주 가여로 532) | 그린피 미게시 |  |  |  | 그린피는 프로모션 이미지(2026-12-14~2027-01-14)뿐. 캐디 150,000·카트 100,000 |
| gyeonggi-075 | 루트52CC | route52cc.com | 확인(루트: ROUTE 52, 여주 북내면 중암1길 36) | robots 차단 |  |  |  | Disallow: / , Allow: /$ |
| gyeonggi-077 | 소피아그린CC | sophiagreen.co.kr | 확인(여주 점동면 소피아그린길 84, "27홀 정규 대중형") | 실시간 변동 |  | 카트 100,000 · 캐디 150,000 | http://sophiagreen.co.kr/swp/charge | "이번달 요금" 공지로 연결. https 불안정 → http |
| gyeonggi-079 | 스카이밸리CC | www.skyvalley.co.kr | 확인(여주 북내면 운촌길 254) | 고정 요금표 | 주중 210,000 / 주말 270,000 | 카트 100,000 · 캐디 150,000 | https://www.skyvalley.co.kr/skyvalley/swp/charge | 회원제 코스 요금. 대중제 코스는 월별 이벤트 요금 |
| gyeonggi-080 | 신라CC | www.onetheclub.com | 확인(원더클럽 /shilla, 상호 신라레저) | 실시간 변동 |  |  | https://www.onetheclub.com/shilla/charge | 카트·캐디 금액은 HTML에 없음 |
| gyeonggi-082 | TPC 양평 | www.tpcgolf.co.kr | 미확인 | redirect-blocked: www.clublonge.com |  |  |  | https 연결 실패, http → https://www.clublonge.com/ 301 |
| gyeonggi-083 | 여주썬밸리CC | www.sunvalley.co.kr | 확인(여주 강천면 강문로 872, "9홀 Par37") | 고정 요금표 | 주중 170,000 / 주말 220,000 | 카트 100,000 · 캐디 150,000 | https://www.sunvalley.co.kr/yeoju/golf/golf_use02 | 홀 수 수정(27→9) |
| gyeonggi-084 | 이포CC | ipocc.com | 제목만(IPO Country Club) | 자산·API 차단: ipocc-hp-static/ipocc-hp-api.holeinonecloud.com |  |  |  | Next.js(holeinonecloud) 렌더링 결과 빈 화면 |
| gyeonggi-085 | 자유CC | www.jayucc.co.kr | 확인(제목 자유 컨트리클럽, 신세계 계열) | API 차단: api.jayucc.co.kr |  |  |  | 요금 경로 /guide/reserve-fee-information. 인트로 슬라이드 XHR로 요청 14건 소진 |
| gyeonggi-086 | 캐슬파인GC | www.castlepine.co.kr | 확인(여주 강천면 부평로 580) | 실시간 변동 |  | 카트 100,000 · 캐디 150,000 | https://www.castlepine.co.kr/pagesite/use/charge.asp | 기간·요일·티오프 시간대별 그린피 게시 |
| gyeonggi-087 | 트리니티클럽 | www.trinityclub.co.kr | 미확인 | 로그인 필요 |  |  |  | 모든 경로가 /member/login 으로 302 |
| gyeonggi-088 | 페럼클럽 | www.ferrumclub.com | 확인(제목 FERRUM CLUB, 동국제강 계열) | 그린피 미게시 |  |  |  | 요금은 이미지: 카트 100,000·캐디 150,000만 |
| gyeonggi-089 | 자유로CC | www.jayurocc.com | 확인(연천 백학면 노아로297번길 179-55) | 실시간 변동 |  | 카트 100,000 · 캐디 150,000 | https://www.jayurocc.com/View?ID=guide02 | 월별 이용요금 공지, 탄력 운영 |
| gyeonggi-093 | 블루원 용인CC | yi.blueone.com | 확인(앱 번들 "용인시 처인구 원삼면") | API 차단: api-yi.blueone.com |  |  |  | Vue SPA |
| gyeonggi-094 | 세현CC | www.sehyeoncc.com | 확인(용인 처인구 이동읍 백자로 450) | 실시간 변동 |  | 카트 120,000 · 캐디 150,000 | http://www.sehyeoncc.com/guide/guide.asp | https HTTP/2 오류 → http |
| gyeonggi-096 | 써닝포인트CC | www.sunningpoint.com | 확인(용인 처인구 백암면 고안로) | 고정 요금표 | 주중 85,000 / 주말 125,000 | 카트 100,000 · 캐디 150,000 | https://www.sunningpoint.com/guide/guide.asp | 9~12시대만 게시(part1), 실시간 변동 문구 있음 |
| gyeonggi-098 | 용인CC | www.yongincc.com | 확인(용인 처인구 백암면 황새울로 255) | 실시간 변동 |  | 카트 100,000 · 캐디 150,000 | https://www.yongincc.com/Guide/Fees.aspx | 그린피가 범위로만 게시(주중 7~8만 등) |
| gyeonggi-108 | 뉴스프링빌CC | icheon.newspring.co.kr | 미확인 | 접근 불가 |  |  |  | WAF 403(robots.txt 포함) |
| gyeonggi-110 | 마이다스레이크 이천 | www.midasgolf.co.kr | 확인(같은 호스트 마이다스레이크 이천 메뉴) | robots 차단 |  |  |  | 마이다스밸리 청평과 같은 호스트 |
| gyeonggi-112 | H1클럽 | www.h1club.co.kr | 미확인 | 접근 불가 |  |  |  | CloudFront 403 |
| gyeonggi-114 | 이천실크밸리GC | www.silkvalleygc.co.kr | 확인(이천 율면 임오산로 296) | 실시간 변동 |  | 카트 100,000 · 캐디 150,000 | https://www.silkvalleygc.co.kr/use/charge.asp | 요금표 이미지 판독: 그린피 "이달의 이용요금" 링크 |
| gyeonggi-115 | 노스팜CC | www.npcc.co.kr | 확인(파주 광탄면 쇠장이길 265) | 고정 요금표 | 주중 170,000 / 주말 220,000 | 카트 100,000 · 캐디 150,000 | https://www.npcc.co.kr/guide/fee.asp | 주 단위 게시(2026-11-30~12-06분) |
| gyeonggi-116 | 베스트밸리GC | www.bestvalleygc.com | 확인(파주 광탄면 장지산로200번길 32-41) | 고정 요금표 | 주중 170,000 / 주말 210,000 | 카트 90,000 · 캐디 150,000 | https://www.bestvalleygc.com/Info/Fees | 9홀 코스 |
| gyeonggi-119 | 제이퍼블릭GC | www.jpublic.co.kr | 제목만(제이퍼블릭 컨트리클럽) | 자산·API 차단: jpublicgc-hp-static/jpublicgc-hp-api.holeinonecloud.com |  |  |  | 이포CC와 같은 SaaS |
| gyeonggi-120 | 타이거CC | www.tigercc.co.kr | 확인(파주 법원읍 술이홀로 1803) | 그린피 미게시 |  |  |  | 요금 페이지 없음 |
| gyeonggi-122 | 베어크리크 포천 | bearcreek.co.kr | 미확인 | robots 차단 |  |  |  | Disallow: / (루트도 차단) |
| gyeonggi-124 | 티클라우드CC | www.teecloud.co.kr | 확인(동두천 평화로 3202) | 고정 요금표 | 주중 240,000 / 주말 290,000 | 카트 100,000 · 캐디 150,000 | https://www.teecloud.co.kr/new/guide/cost.asp |  |
| gyeonggi-125 | 아도니스CC | www.adoniscc.co.kr | 확인(포천 신북면 포천로 2499, "27홀 회원제+9홀 퍼블릭") | 고정 요금표 | 주중 220,000 / 주말 280,000 | 카트 100,000 · 캐디 160,000 | https://www.adoniscc.co.kr/intro/guide |  |
| gyeonggi-128 | 필로스CC | www.philosgc.com | 확인(포천 일동면 운악청계로 1507) | 고정 요금표 | 주중 210,000 / 주말 280,000 | 카트 100,000 · 캐디 150,000 | https://www.philosgc.com/Guide/Fees.aspx |  |
### 판독·정규화 규칙(이번 배치에서 정한 것)

- **요일**: "주말·공휴일" 통합 열은 기존처럼 `weekend`와 `holiday` 두 항목으로 펼쳤습니다. 공휴일 언급이 없는 표(제일·곤지암·아도니스·김포씨사이드·티클라우드·아난티·베스트밸리)는 `weekend`만 넣었습니다. 토요일과 일요일 요금이 다르면 토요일을 `weekend`로 넣었습니다. 일요일·공휴일 값은 `holiday`로 넣거나(신안·그린힐·써닝포인트), 일요일만 따로 있으면 `season: '일요일'`로 넣었습니다(노스팜, 대표가 계산에서 빠짐).
- **시간대 차등(신안그룹)**: 1부·2부 안에서도 시각과 요일(월/화~목/금)마다 값이 다릅니다. 주중 2부는 화~목 값, 토요일은 높은 값으로 넣고 나머지는 `note`에 남겼습니다.
- **범위·"부터~" 게시**: 용인CC(7~8만 등), 썬힐GC(14~18.8만 등), 더헤븐CC("15만원부터~")는 숫자 하나로 줄일 수 없어 변동 요금으로 처리했습니다. 원문 범위는 `rawExcerpt`와 `note`에 있습니다.
- **기간 한정 게시**: 노스팜CC는 주 단위(2026-11-30~12-06) 게시값이라 `effectiveFrom: 2026-11-30`과 note로 기간을 남겼습니다. 곧 바뀌므로 갱신 주기를 주 1회로 잡아야 합니다. 여주CC 동계 회원 그린피(2026-11-23~2027-03-31)는 `season`으로 넣었습니다.
- **회원 요금**: `member`에는 정회원(또는 대표 회원 등급) 1개 값만 넣고, 가족·주중·지정·무기명 등은 `note`에 적었습니다. 비전힐스(21,120원)와 더스타휴(23,000원)의 정회원 값은 세금 상당액입니다.
- **이미지 요금표**: 페럼클럽(카트·캐디만), 남여주GC(프로모션), 이천실크밸리GC, 더헤븐CC는 요금표가 이미지라 이미지 1장씩을 받아 눈으로 판독했습니다. 숫자 자동 검증(원문 문자열 대조)이 불가능하므로 `rawExcerpt` 앞에 `[이미지 판독]`을 붙였습니다.
- **JS 조각 로딩**: 스카이밸리·여주CC는 `/static/.../SWP_FILE/charge.html` 조각을 jQuery `.load()`로 넣습니다. 조각을 직접 받아 판독했고, `sourceUrl`은 사용자가 여는 요금 페이지로 적었습니다.
- **http 출처**: 세현CC·제일CC·소피아그린CC는 https 연결이 프록시 경유로 계속 실패해 http로 받았습니다. `sourceUrl`도 http입니다.

## 3. 허용 목록 추가 후보 호스트

다른 호스트로 리다이렉트되거나 본문을 다른 호스트에서 받는 곳입니다. 아래 호스트는 이번에 요청하지 않았습니다.

| 호스트 | 골프장 | 사유 |
|---|---|---|
| `inseoul27.co.kr` | 인서울27골프클럽 | http://www → apex 301. www의 https는 인증서 불일치(CN=kiturami.co.kr) |
| `www.clublonge.com` | TPC 양평 | http://www.tpcgolf.co.kr → https://www.clublonge.com/ 301(개명 추정, 확인 필요) |
| `api.jayucc.co.kr` | 자유CC | Vue SPA 본문 API |
| `api.olympicsports.co.kr` | 올림픽CC | Vue SPA 본문 API |
| `api.songchoo.co.kr` | 송추CC | Vue SPA 본문 API(올림픽CC와 같은 템플릿) |
| `api-yi.blueone.com` | 블루원 용인CC | Vue SPA 본문 API |
| `ipocc-hp-static.holeinonecloud.com`, `ipocc-hp-api.holeinonecloud.com` | 이포CC | Next.js(holeinonecloud SaaS) 정적 자원·API |
| `jpublicgc-hp-static.holeinonecloud.com`, `jpublicgc-hp-api.holeinonecloud.com` | 제이퍼블릭GC | 같은 SaaS |

참고로 SPA 6곳은 API 호스트를 허용해도 JS 청크가 많습니다. 올림픽CC는 홈 화면만으로 15건 한도에 닿았습니다. 다음 배치에서는 Playwright 대신 요금 API를 직접 호출하는 편이 낫습니다.

## 4. 홀 수·운영 형태(SEEDS) 수정

`src/data/courses.ts` SEEDS 해당 줄의 `holes`/`type` 값만 바꿨습니다. 줄 순서와 다른 필드는 그대로라 id는 바뀌지 않습니다.

| id | 골프장 | 변경 | 근거(공식 사이트) |
|---|---|---|---|
| gyeonggi-070 | 금강CC | holes 18 → **27** | 요금 페이지 제목이 "회원제18홀 이용요금"과 "대중제(동코스 9홀) 이용요금"이고, 코스 메뉴가 서·남·동코스입니다. |
| gyeonggi-083 | 여주썬밸리CC | holes 27 → **9** | 소개 문구 "3개의 Par5홀 등으로 구성돼 9홀 Par37(18홀시 Par74)", 요금 "위 요금은 18홀 기준"(2회전) |
| gyeonggi-064 | 이글몬트CC | holes 18 → **27** | 골프존카운티 구장 목록 JSON(`/golfclub/golfclubs/getList`)의 이글몬트 keywordNameList "27홀 골프장" |
| gyeonggi-068 | 더스타휴 골프앤리조트 | type 대중제 → **회원제** | 요금표가 "회원 그린피(정회원 23,000원 / 주중·지정 회원) · 비회원"으로 나뉘고, 정회원 그린피가 세금 상당액(23,000원)입니다. 예약 규정도 정회원·SC회원·지명회원 기준입니다. "회원제"라는 말이 직접 쓰여 있지는 않아 **요금 구조로 판단**했습니다. |
| gyeonggi-044 | 김포씨사이드CC | type 대중제 → **회원제** | 그린피가 "정회원 95,000 / 주중회원 / 가족회원 / 비회원 220,000"(18홀)으로 나뉘고, "회원님의 공평하고 공정한 예약관리" 문구가 있습니다. 이것도 **요금 구조로 판단**했습니다(Phase A 메모에도 GolfPass 'semi-private'로 적혀 있음). |

공식 사이트 내용이 SEEDS와 맞아 그대로 둔 곳: 아도니스CC(“27홀 회원제 골프장 + 9홀 퍼블릭”=36), 썬힐GC(정규 36홀), 소피아그린CC(27홀 정규 대중형), 자유로CC(27홀), 강남300CC(18홀), 비전힐스CC(회원제), 그린힐CC(18홀), 골프존카운티 안성H·W(목록 golfclubType PUBLIC=대중제).

## 5. 앱 반영

- `src/data/bookingLinks.ts`
  - `BOOKING_URLS`: 이번에 수집한 33곳의 요금 출처 URL과 서원힐스CC(gyeonggi-117)
  - `OFFICIAL_HOMEPAGES`: 공식 사이트로 확인한 46곳의 홈페이지(요금표가 있는 곳은 상세 화면에서 요금 출처의 origin이 먼저 쓰입니다). 기존 항목은 지우지 않았습니다.
  - 넣지 않은 곳: 미확인 13곳, 골프존카운티 3곳(구장별 홈페이지 URL을 확인하지 못함. 요금 출처의 origin이 대신 쓰입니다)
- 확인: `npm run build`와 `npx oxlint` 모두 경고 없이 통과했습니다. `vite preview` 390×844 화면에서 안성CC·노스팜CC·그린힐CC는 '공식' 요금표 카드와 출처 링크가, 세현CC는 '변동' 카드가 보이는 것을 확인했습니다(스크린샷은 작업 스크래치에만 있음).

## 6. 요청 수(호스트별)

모든 호스트가 15건 이하이고, 같은 호스트 요청 사이 간격은 1초 이상입니다(로그 기준 최소 간격 위반 0건). 합계 267건이며 robots.txt 요청을 포함합니다. 'PW'는 그중 Playwright 렌더링 때 나간 요청 수입니다.

| 호스트 | 요청 | PW |
|---|---:|---:|
| ananti.kr | 3 |  |
| as.4wellcc.com | 2 |  |
| bearcreek.co.kr | 1 |  |
| icheon.newspring.co.kr | 2 |  |
| ipocc.com | 9 | 7 |
| route52cc.com | 2 |  |
| sophiagreen.co.kr | 5 |  |
| www.adoniscc.co.kr | 7 |  |
| www.ansungcc.co.kr | 6 |  |
| www.benestgolf.com | 2 |  |
| www.bestvalleygc.com | 8 |  |
| www.castlepine.co.kr | 5 |  |
| www.eaglemontcc.co.kr | 3 |  |
| www.edenblue.co.kr | 7 |  |
| www.ferrumclub.com | 4 |  |
| www.gimpocc.co.kr | 7 |  |
| www.golfclubq.com | 3 |  |
| www.golfzoncounty.com | 6 |  |
| www.goyangcc.com | 8 |  |
| www.h1club.co.kr | 4 |  |
| www.inseoul27.co.kr | 3 |  |
| www.jaeil-cc.co.kr | 5 |  |
| www.jayucc.co.kr | 14 | 12 |
| www.jayurocc.com | 3 |  |
| www.jpublic.co.kr | 2 |  |
| www.kccgolf.co.kr | 3 |  |
| www.kn300.com | 4 |  |
| www.konjiamgolfclub.co.kr | 4 |  |
| www.leenleecc.co.kr | 3 |  |
| www.maestrocc.co.kr | 6 |  |
| www.midasgolf.co.kr | 2 |  |
| www.namyeoju.co.kr | 9 |  |
| www.npcc.co.kr | 3 |  |
| www.olympicsports.co.kr | 15 | 3 |
| www.onetheclub.com | 3 |  |
| www.philosgc.com | 3 |  |
| www.saltbay.co.kr | 4 |  |
| www.sehyeoncc.com | 4 |  |
| www.shinangolf.com | 3 |  |
| www.silkvalleygc.co.kr | 5 |  |
| www.skyvalley.co.kr | 6 |  |
| www.songchoo.co.kr | 7 |  |
| www.sunhillgolf.co.kr | 6 |  |
| www.sunningpoint.com | 3 |  |
| www.sunvalley.co.kr | 4 |  |
| www.teecloud.co.kr | 5 |  |
| www.theheavenresort.com | 4 |  |
| www.thestarhue.com | 4 |  |
| www.tigercc.co.kr | 7 |  |
| www.tpcgolf.co.kr | 5 |  |
| www.trinityclub.co.kr | 2 |  |
| www.venuegcc.com | 5 |  |
| www.visionhillscc.co.kr | 3 |  |
| www.winchestgc.co.kr | 3 |  |
| www.yeojoocc.co.kr | 4 |  |
| www.yongincc.com | 3 |  |
| yi.blueone.com | 4 |  |
- 15건 한도에 닿은 호스트: `www.olympicsports.co.kr`(15). Playwright로 홈을 열자 JS 청크와 Cloudflare 스크립트가 한꺼번에 요청되어 한도에서 중단했습니다. `www.jayucc.co.kr`(14)는 인트로 슬라이드 XHR 때문에 요청이 늘었습니다.
- TLS: 여러 호스트(고양·김포·타이거·캐슬파인·베스트밸리·에덴블루·마에스트로·남여주·티클라우드·실크밸리 등)에서 프록시 경유 TLS 핸드셰이크가 간헐적으로 리셋됐습니다(curl rc=35). 재시도하면 대부분 열렸습니다. 재시도 요청도 위 집계에 들어 있습니다.

## 7. 다음 단계

1. 3절 호스트를 허용 목록에 넣은 뒤 인서울27·TPC 양평(개명 여부)과 SPA 6곳을 재조사합니다. SPA는 요금 API를 직접 호출합니다.
2. 접근 불가 8곳(베네스트 2곳의 Incapsula, 리앤리·포웰의 403, 뉴스프링빌 WAF, H1클럽 CloudFront)은 국내 IP 수집기나 수동 입력으로 처리합니다.
3. 월별·주별 공지형(노스팜 주 단위, 소피아그린 반월, 실크밸리·고양·자유로·용인·골프클럽Q 월별)은 공지 게시물을 파싱하는 수집기를 따로 둘지 검토합니다. 노스팜의 고정값은 2026-12-06 이후 낡은 값이 됩니다.
4. robots 차단 4곳(마이다스 2곳, 루트52, 베어크리크)은 운영사에 요금 게시 허락이나 피드를 요청합니다.
