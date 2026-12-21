# 구조 및 코드 위치
## v0.14.4
account.js의 boot → launch에서 프로필별 Web Lock을 획득하고 게임 스크립트를 실행한다. 로컬 스냅샷과 각 3개씩의 이전·계승·클리어 기록을 단일 키에 쓴다. cloud.js는 저장 버전을 확인하고 최고 기록 갱신 및 초기화를 저장과 같은 트랜잭션에서 처리한다. 아래 줄 번호는 이전 버전 기준이다.

기준 커밋 7117bf431ca5657c3ba84d09410d6c2ce3ad8948; index.html 총 1,361행. 한 줄에 여러 함수가 들어 있으므로 행 번호는 참고용이며 최신 버전에서 이름을 재검색한다.

| 범위(index.html) | 기능/검색 앵커 |
|---|---|
| 1~105 | HTML/CSS 및 초기 데이터 |
| 106~182 | 과녁/장비/퀘스트 및 컬렉션 데이터 |
| 183~225 | fresh, 초기 저장 복원, power, maxHand, restore, equipBow, startFever, save |
| 238~295 | 황금 보상, farmEstimate, growthPlan, batchCost, upgrade |
| 296~369 | hit, 메뉴/강화 UI, renderPanel, renderLoot |
| 370~378, 380~424 | 과녁 SVG/썸네일 및 과녁 관리 |
| **379 (조회 제외)** | PAINTED_ART 내장 WebP Base64, 약 3,708,263자 |
| 425~524 | 전장 그리기 및 타격/활/과녁 연출 |
| 525~556 | advance, frame, resumeGame, canAutoShoot, simulate |
| 557~595 | 교환, 버프, 황금상자, 황금 과녁 |
| 596~670 | 2월드 데이터, 공명, 아트 |
| 671~744 | 3~5월드 EXTRA_WORLD_SPEC, lateWorldData |
| 745~1218 | 과녁 강화 단계 오버레이 및 그래픽 |
| 1219~1296 | worldRegistry, SHARED_FIELDS, 레거시 변환 및 계승 |
| 1297~1361 | 월드 기록 검증, packWorldSave, switchWorld, renderWorlds 및 account.js 연결 |

account.js: 1~4행 공통 닉네임/Firebase import; 12~24행 저장 검증·랭킹 지표; 26~35행 대기 저장/동기화; 36~63행 resetProgress; 64~84행 닉네임/랭킹/인증 연결.
firestore-rules.txt는 규칙 파일이며 실제 서버 배포 여부 별도 확인. ../shared-nickname.js 의존성은 공용이므로 신궁키우기 작업으로 임의 수정 금지.
전체 파일 다운로드가 필요한 경우 실행 환경 안에서 처리하고 코드 내용/자산 문자열은 대화로 보내지 않는다. 기존 줄 위치가 바뀌면 함수 앵커를 우선한다.
