# 방문 통계 설정 가이드

잔디수다는 서버가 없는 정적 사이트(GitHub Pages)라서 통계는 외부 무료 서비스에 맡깁니다.
기본값은 **외부 전송 없음**입니다. 아래 설정을 하기 전까지는 각자 기기의 브라우저에만 숫자가 쌓입니다.

- 코드: `src/lib/analytics.ts`(`track()`), `src/config/analytics.ts`(제공자 선택)
- 권장: **GoatCounter**. 무료이고 쿠키를 쓰지 않으며 개인을 식별하지 않습니다.
- 선택: **Google Analytics 4(GA4)**. 기능은 많지만 쿠키를 쓰므로 개인정보 고지 부담이 커집니다.
  둘 다 설정하면 둘 다로 보냅니다.

## 1. 무엇을 세나요

| 이벤트 | 언제 | 같이 보내는 값 |
|---|---|---|
| `booking_click` | '예약하러 가기' 버튼(상세 시트) 또는 목록의 '예약' 링크를 눌렀을 때 | `destination`(`partner`/`official`/`search`), `courseId`(예: `gyeonggi-011`), `from`(`sheet`/`list`), 제휴 링크면 `partner` |
| `course_open` | 골프장 상세를 열었을 때 | `courseId` |
| `review_submit` | 후기를 등록했을 때 | `courseId` |
| `fee_mode_toggle` | 주중/주말 기준을 바꿨을 때 | `mode`(`weekday`/`weekend`) |

GoatCounter에서는 이벤트가 경로 하나로 보입니다. 예: `booking_click/official/gyeonggi-011/sheet`.
GoatCounter 대시보드 아래쪽 이벤트 목록에서 볼 수 있습니다. 골프장 id와 이름의 대응은 앱의 `#stats` 화면이나
`src/data/courses.ts` 순서로 확인합니다.

## 2. GoatCounter 설정 (권장, 약 5분)

1. https://www.goatcounter.com 에서 **Sign up**을 누릅니다.
   - Code에 사이트 이름을 정합니다. 예: `jandisuda` → 대시보드 주소가 `https://jandisuda.goatcounter.com` 이 됩니다.
   - 이메일과 비밀번호를 넣고 가입합니다. 비상업·소규모 사용은 무료입니다(월 10만 페이지뷰 안팎까지, 최신 한도는 사이트에서 확인).
2. 가입 후 **Settings → Sites**에서 사이트 도메인(`swiftkiwilab.github.io`)을 적어 둡니다. 필수는 아닙니다.
3. 수집 주소는 `https://<내 code>.goatcounter.com/count` 입니다. 예: `https://jandisuda.goatcounter.com/count`
4. GitHub 저장소에 **Repository variable**을 만듭니다(Secret이 아니라 Variable입니다. 이 값은 어차피 페이지 HTML에 공개됩니다).
   - 저장소 → **Settings → Secrets and variables → Actions → Variables 탭 → New repository variable**
   - Name: `VITE_GOATCOUNTER_URL`
   - Value: `https://jandisuda.goatcounter.com/count`
5. 다시 배포합니다.
   - **Actions → Deploy to GitHub Pages → Run workflow**를 누르거나, 아무 커밋이나 `main`에 푸시합니다.
   - 워크플로(`.github/workflows/deploy.yml`)가 이 변수를 빌드 단계에 넘겨 줍니다.
6. 확인
   - 배포된 사이트를 열고 골프장 하나를 눌러 상세 화면 맨 아래에 "익명 이용 통계(GoatCounter)를 모아요" 문구가 보이면 켜진 것입니다.
   - 몇 분 뒤 GoatCounter 대시보드에 방문 1건과 `course_open/...` 이벤트가 보입니다.
   - 본인 방문을 빼고 싶으면 GoatCounter **Settings → Ignore IPs**에 본인 IP를 넣거나, 대시보드 안내에 따라 이 브라우저를 제외합니다.

값 형식이 틀리면(`https://…/count` 형태가 아니면) 앱은 조용히 통계를 끈 채로 동작합니다. 문구가 안 보이면 변수 값을 다시 확인하세요.

## 3. GA4 설정 (선택)

1. https://analytics.google.com 에서 속성(Property)을 만들고 **웹 데이터 스트림**을 추가합니다. URL은 배포 주소를 넣습니다.
2. 스트림 화면의 **측정 ID**(`G-XXXXXXXXXX`)를 복사합니다.
3. 저장소 Variables에 `VITE_GA4_ID` = `G-XXXXXXXXXX` 를 추가하고 다시 배포합니다.
4. GA4 **보고서 → 실시간**에서 이벤트가 들어오는지 봅니다. 이벤트 이름은 위 표와 같습니다.

앱은 GA4에 `allow_google_signals: false`, `allow_ad_personalization_signals: false` 로 설정해 광고 개인화와 Google 신호 수집을 끕니다.
그래도 GA4는 쿠키(`_ga`)를 씁니다. 켜기 전에 아래 개인정보 고지를 보강하세요.

## 4. 끄는 법

Variables에서 해당 변수를 지우거나 값을 비우고 다시 배포하면 됩니다. 코드 수정은 필요 없습니다.

## 5. 이 기기 로컬 통계 (`#stats`)

외부 통계 설정과 상관없이, 앱은 **각 브라우저의 localStorage에만** 이벤트 수를 셉니다(키: `fieldmap.analytics.v1`).
주소 끝에 `#stats`를 붙이면(예: `https://swiftkiwilab.github.io/siseon24/#stats`) 숨은 점검 화면이 열립니다.

- 이벤트별 합계, 예약 클릭 목적지(제휴/공식/네이버 검색), 골프장별 예약 클릭, 최근 40건
- 내 기기에서 버튼이 제대로 기록되는지 확인하는 용도입니다. 다른 사람의 숫자는 여기 보이지 않습니다.
- '로컬 카운트 초기화' 버튼으로 지울 수 있습니다.

## 6. 개인정보: 무엇을 모으고 무엇을 안 모으나요

**모으는 것**
- 위 표의 이벤트 이름과 값(골프장 id, 버튼 목적지 종류, 주중/주말 선택)
- GoatCounter가 페이지뷰마다 자체로 받는 정보: 방문 페이지 경로, 리퍼러, 브라우저·OS 종류, 화면 크기, 국가(IP로 추정).
  GoatCounter는 IP를 저장하지 않고 쿠키를 쓰지 않습니다. 같은 사람의 재방문은 하루 단위 해시로만 구분합니다.
- GA4를 켠 경우: 위 정보에 더해 GA4 쿠키 기반의 기기 식별자(익명 client id)

**모으지 않는 것**
- 닉네임, 후기 본문, 별점, 실제 낸 그린피, 검색어, 관심 골프장 목록
- 이름·이메일·전화번호 같은 연락처 (앱에 입력란 자체가 없습니다)

코드에서도 막아 두었습니다. `track()`은 이벤트마다 허용된 속성 이름만 통과시키고, 값은 영문·숫자·`-`·`_` 40자 이내의
짧은 식별자만 받습니다(`src/lib/analytics.ts`의 `EVENT_PROPS`, `SAFE_VALUE`). 새 이벤트를 추가할 때도 이 규칙을 지켜 주세요.

**앱 안 고지**: 외부 통계가 켜져 있으면 골프장 상세 화면 맨 아래에 한 줄 안내가 자동으로 나옵니다.
GA4를 켜거나 광고(AdSense)를 붙일 때는 별도의 개인정보처리방침 페이지를 만들고 그 링크를 이 안내 옆에 두는 것을 권합니다.

## 7. 관련 설정 (참고)

- 예약 버튼 목적지: `src/lib/booking.ts` `resolveBooking()`. 우선순위는 제휴 딥링크(`src/config/partners.ts`, 지금은 비어 있음)
  → 공식 예약·요금 안내 페이지(`src/data/bookingLinks.ts` `BOOKING_URLS`) → 공식 홈페이지 → 네이버 검색입니다.
  제휴 링크에는 '제휴 링크' 고지가 자동으로 붙습니다.
- 광고 자리: `src/config/ads.ts` (`enabled: false` 기본). 상세 시트 맨 아래 한 곳에만 나오고, 지도 위에는 두지 않습니다.
