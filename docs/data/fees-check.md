# 공식 요금 변경 감지 (월간 점검)

[`fee-samples.json`](./fee-samples.json)에 모은 공식 요금이 골프장 홈페이지에서 바뀌었는지 한 달에 한 번 확인합니다. **가격을 자동으로 고치지 않습니다.** 바뀐 것 같은 곳을 알려 주면 사람이 다시 수집합니다.

- 스크립트: [`scripts/fees-check.mjs`](../../scripts/fees-check.mjs) (Node 22, 외부 패키지 없음)
- 워크플로: [`.github/workflows/fees-check.yml`](../../.github/workflows/fees-check.yml) (Actions 화면 이름: **요금 점검**)
- 기준 지문: [`fee-fingerprints.json`](./fee-fingerprints.json) — `{ 골프장명: { url, hash, checkedAt } }`

## 1. 하는 일

`fee-samples.json`에서 `sourceUrl`이 있는 항목마다 다음을 합니다.

1. 호스트의 `robots.txt`를 받아 요금 페이지 경로가 허용되는지 봅니다(호스트당 한 번, `User-agent: *` 그룹 기준).
2. 허용되면 요금 페이지를 1건 가져옵니다. 일반 브라우저 User-Agent, 호스트당 1초 이상 간격, 타임아웃 20초입니다. 같은 URL을 쓰는 골프장(신안CC·그린힐CC)은 한 번만 요청합니다.
3. 스크립트·스타일을 뺀 보이는 텍스트를 뽑고, 공백·전각 숫자·천 단위 쉼표를 정규화합니다. EUC-KR 페이지도 처리합니다.
4. `그린피·이용요금·입장요금·요금` 키워드 주변 구간 중 금액 숫자가 가장 많은 구간(키워드가 없으면 본문 전체)의 SHA-256 해시를 지문으로 씁니다.
5. 기준 지문과 비교해 아래처럼 분류합니다.

| 분류 | 뜻 | 기준 지문 처리 |
|---|---|---|
| changed (변경 의심) | 지문이 기준과 다름 | **그대로 둠**. 사람이 재수집한 뒤 `--accept`로 바꿈 |
| unchanged (변경 없음) | 지문이 같음 | `checkedAt`만 갱신 |
| new (기준 생성) | 기준이 없거나 `sourceUrl`이 바뀜 | 새로 만듦. 변경으로 보고하지 않음 |
| unreachable (접속 불가) | 타임아웃, HTTP 4xx·5xx, robots.txt 5xx, 해외 접속 차단 안내 | 그대로 둠. 변경으로 보지 않음 |
| robots-blocked | robots.txt가 요금 경로를 막음 | 그대로 둠 |
| needs-browser | JS 렌더링(SPA)이 필요한 페이지(예: 엘리시안 강촌). note의 `SPA`·`Playwright`로 감지하거나 본문이 거의 비어 있으면 | 요청하지 않고 건너뜀 |

이와 별도로 **오래됨(stale)** 규칙을 봅니다.

- `fetchedAt`이 180일보다 오래됨
- 주 단위 게시(`"refresh": "weekly"`, 예: 노스팜CC)인데 `effectiveFrom`이 14일보다 오래됨(또는 없음). 월 1회 점검에서는 주 단위 항목이 거의 항상 걸립니다. 의도한 동작입니다.

보고서(Markdown)는 표준 출력과 파일(기본 `fees-check-report.md`, 커밋하지 않음)에 씁니다. 스크립트는 항상 exit 0입니다.

## 2. 일정

- **매월 3일 01:17 UTC (10:17 KST)** 자동 실행
- 변경 의심 또는 오래됨이 1건 이상이면 이슈 **`[요금 점검] YYYY-MM 공식 요금 변경 감지`**를 엽니다(`fees` 라벨, 없으면 생성). 같은 달에 다시 돌리면 같은 이슈 본문을 갱신합니다.
- 변경 없음·기준 생성 항목의 지문을 `docs/data/fee-fingerprints.json`에 커밋합니다(`[skip ci]`). 이 파일만 바뀐 push는 `deploy.yml`의 `paths-ignore`로 재배포하지 않습니다.
- 실행 기록의 Summary 탭에도 보고서 전문이 붙습니다.

## 3. 수동 실행

- GitHub: **Actions → 요금 점검 → Run workflow**
- 로컬:

```bash
node scripts/fees-check.mjs                    # 전체 점검 + 지문 갱신
node scripts/fees-check.mjs --no-write         # 지문 파일을 건드리지 않고 보고서만
node scripts/fees-check.mjs --only "노스팜CC"   # 일부만(여러 번 지정 가능)
node scripts/fees-check.mjs --dump tmp/fees    # 비교한 텍스트 구간을 골프장별 .txt로 저장(원인 확인용)
```

`HTTPS_PROXY`가 설정된 환경에서는 스크립트가 `NODE_USE_ENV_PROXY=1`로 자기 자신을 다시 실행해 프록시를 씁니다.

## 4. 이슈가 열렸을 때

1. 보고서의 **변경 의심** 링크를 열어 요금표가 실제로 바뀌었는지 봅니다. 공지 문구·날짜만 바뀐 경우도 있습니다. 원인이 애매하면 `--dump`로 비교 구간을 저장해 봅니다.
2. 바뀌었으면 기존 수집 방식대로 다시 수집합니다(robots 확인, 요청 간격 준수). [`fee-source-feasibility.md`](./fee-source-feasibility.md), [`metro-fee-collection.md`](./metro-fee-collection.md) 참고.
3. `fee-samples.json`의 해당 항목을 고칩니다: `items`, `cartFee`·`caddieFee`, `effectiveFrom`, `fetchedAt`(수집 시각), `rawExcerpt`, `note`.
4. 앱 데이터를 다시 만듭니다.
   ```bash
   node scripts/gen-official-fees.mjs
   ```
5. 기준 지문을 현재 페이지로 바꿉니다.
   ```bash
   node scripts/fees-check.mjs --accept "<courseName>"   # 여러 곳이면 --accept 를 반복
   ```
   요금은 그대로인데 문구만 바뀐 경우에도 이 명령으로 기준만 바꾸면 됩니다.
6. `fee-samples.json`, `src/data/officialFees.ts`, `fee-fingerprints.json`을 함께 커밋하고 이슈를 닫습니다.

**오래됨**: 주 단위 게시(노스팜CC)는 그 주 요금을 다시 수집해 `effectiveFrom`·`fetchedAt`을 갱신합니다. 180일 초과 항목은 페이지가 그대로여도 한 번 확인한 뒤 `fetchedAt`을 갱신합니다.

## 5. 한계

- **해시는 "무언가 바뀜"만 알려 줍니다.** 요금표 주변의 공지 문구·메뉴·날짜가 바뀌어도 변경 의심이 뜹니다(오탐). 반대로 요금표가 키워드에서 먼 곳에 있으면 놓칠 수 있습니다(미탐).
- **GitHub 러너는 해외(미국) IP입니다.** 해외 접속을 막는 사이트는 매번 접속 불가로 나옵니다. 변경으로 보지 않으므로 이런 곳은 국내 환경에서 따로 확인해야 합니다.
- 2026-12-04 로컬 시드 기준 접속 불가: 금강CC(robots.txt HTTP 500), 세현CC(robots.txt HTTP 503). robots.txt 5xx는 규약(RFC 9309)상 전체 차단으로 보고 페이지를 요청하지 않습니다.
- SPA(엘리시안 강촌)는 브라우저가 필요해 건너뜁니다. 해당 사이트는 수동으로 확인합니다.
- 실시간·월별 공지형(동적 가격) 구장은 그린피 표가 없어 카트비·캐디피 표나 안내 문구 변경만 잡힙니다. 월별 공지 게시물 자체는 보지 않습니다.
- 첫 CI 실행에서 로컬과 다른 응답(해외 IP 전용 페이지 등)이 오면 그 항목은 변경 의심으로 뜰 수 있습니다. 확인 후 `--accept`로 기준을 맞춥니다.
