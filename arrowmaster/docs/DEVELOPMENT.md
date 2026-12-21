# 개발 현황
## v0.14.4
index.html은 기존 월드 패킹과 게임 실행을 유지한다. account.js는 저장과 화면을 관리하며 Google 계정 모드에서만 cloud.js를 불러온다. 로그인 시 통합 랭킹만 조회한다. 이전 버전 기록은 아래에 보존한다.

- 기준일: 2026-12-16. 확인된 게임 버전 v0.14.2 (HTML title 및 account.js 쿼리 버전 일치).
- 게임 기준 커밋: 7117bf431ca5657c3ba84d09410d6c2ce3ad8948, 메시지: Expose confirmed account reset in Arrow Master v0.14.2 settings.
- 공개 저장소 main 기준 정적 분석. 실제 공개 페이지 반영 및 실기기 실행은 이번 문서 작업에서 확인하지 않았다.
- 엔트리: arrowmaster/index.html (3,996,789 bytes), account.js (14,380 bytes), firestore-rules.txt, assets/.
- 코드에서 확인: 1~5월드, 각 13과녁; 월드별 진행/장비/공명 및 공통 성장/재화; 자동 사격·피버·황금; 계정 초기화용 resetProgress; 랭킹.
- 집중 사격은 FOCUS_ENABLED=false. 레거시 필드가 남아 있으므로 무단 삭제 금지.
- 게임 코드와 저장 데이터는 이번 문서 작업에서 변경하지 않는다.
- 다음 작업: TODO의 검증/성능 후보 및 사용자의 신규 요청. 완료 시 기준 버전과 검증 상태 갱신.

## v0.14.3 로컬 패치
사용자가 제공한 v0.14.2 ZIP과 현재 운영 Firestore 규칙을 기준으로 변경. GitHub 및 Firebase 미배포. 초기화 트랜잭션/설정 UI/랭킹 규칙을 수정했으며 버전 표기 및 account.js 캐시 쿼리 갱신. 공통 모듈 ../shared-nickname.js 및 Firebase 연결은 원래 배포 환경에 의존. QA 및 TODO 참조.
