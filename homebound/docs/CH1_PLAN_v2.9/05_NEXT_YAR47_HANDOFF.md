# 다음 개발 시작 — YAR47 인수인계

기준 실행 버전: HOMEBOUND v0.0.46-beta1. 최신 기획 v2.9(2026-12-21). Asset Studio 3.0 RC3. 이번에는 기획서/인수인계/패키지 문서만 갱신. 신규 기능, 버그 수정, 원화 제작, 스튜디오 수정은 수행하지 않음. YAR46 기존 실행 자산과 저장 키를 유지.

## 새 대화에서 사용할 통합 시작 프롬프트
첨부된 HOMEBOUND 최신 4종 ZIP의 FULL과 PATCH 기준, 전체 기획, 인수인계를 직접 확인하고 개발을 이어간다. 실행 기준은 YAR46 v0.0.46-beta1, 최신 기획은 v2.9, Asset Studio 3.0 RC3다. `00_READ_FIRST_CH1_MASTER_v2.9.md`부터 읽고 나머지 v2.9 문서를 우선 적용한다. CH1에서 공통 시스템을 완성하고 실제 플레이로 재미를 검증한 뒤 CH2에 재사용한다. 후속 챕터 확대와 등급 평가 개발은 보류한다. CH1 필수 루트 30~40분을 목표로 7개 메인 에피소드 및 각 완료 후 안전 쉼터, 정식 저장/재도전 분리, 선택 탐색, 개조/회복/동료 잡담/회의, 쉼터 진입·출발 원화와 독백/대화, 얼굴과 표정 UI를 구현한다. 기존 호텔→주차장→도심→침수→검문소 콘텐츠와 선택 분기를 보존하고 서브를 필수로 만들지 않는다. 다음 YAR47은 04_SHARED_SYSTEMS_QA_ROADMAP의 첫 대왕 묶음부터 실제 개발한다. A/B/C·F 진행 표시·노인 중복·동료/적 끼임·초반 재도전 결함을 함께 해결한다. 정식 원화/표정은 최종 필수이며 임시 자산은 미완으로 기록한다. 결과물은 FULL/PATCH/전체 기획/인수인계 4종. 실제 실행·모의·미검증을 구분하고 테스트하지 않은 것을 PASS로 표기하지 않는다. QA에는 Codex/Work 사용 금지. 스튜디오 작업 필요 시 보유 RC3 원본을 추가 첨부 받고 별도 버전·패치·인수인계 제공. 관련 기능을 큰 단위로 통합하며 불필요한 작은 야르 반복 금지. 구현과 기존 원본을 보존하고 적용/복원 방법·실제 변경/남은 기획을 기록한다.

## 우선 읽을 파일
- 최신 master 및 01~04 상세 기획(03 디자인 ZIP 또는 본편 docs/CH1_PLAN_v2.9/).
- 04 인수인계의 기존 YAR46_QA.md, APPLY_ROLLBACK.md, CH1 추가검수 기록, QA 로그.
- 기존 `src/main.js`, `src/sim/story36.js`, `party37.js`, `vertical42~45.js`, `yar46.js`, `runtime/bridge.js`, `src/view/quarter46.js`, `template.html`, `build.py`, `tests/yar46_integration.cjs`와 기존 회귀 테스트. 현재 구현은 직접 확인하고 계획 파일명을 코드로 오인하지 않는다.

## 스튜디오 파일 관리
보유 RC3 9종: 01 FULL Windows, 02 GAME_RUNTIME_CH1, 03 SOURCE_MASTERS, 04 PATCH_FROM_AS2.3, 05 YAR45_QUARTER_SANDBOX, 06 QA_AND_HANDOFF, GAME_INTEGRATION.md, DELIVERY.json, SHA256SUMS.txt. 스튜디오 원본/소스 수정 때 필요 파일을 직접 확인. 01 FULL은 이전 검수에서 직접 열지 못했으므로 소스 구조·정상 압축 해제 검증 필요. 이번 패키지는 RC3 제작 원본을 새로 배포하지 않는다. 게임 런타임은 FULL 안에 포함. 스튜디오 파일은 최신본으로 유지.
