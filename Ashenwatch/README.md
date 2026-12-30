# ASHEN WATCH — 1.0.0 RC2 / YAR061
RC1 external QA: 3 races × 10 stages completed with retries; B-01 P0 found. RC2 fixes B-01 and four P2 issues plus objective guidance. No new feature or balance change; awaiting external targeted re-QA, not final release.

## 실행 / 업데이트
- 기존 YAR060 배포 폴더: CODE ZIP을 같은 위치에 덮어쓰기. assets/ 유지. GitHub Pages는 기존 index.html, game.js, style.css만 교체해도 런타임 업데이트 가능(문서와 테스트는 선택). 캐시 갱신 v=61. 배포 전 QA/일반 저장 JSON 별도 백업 권장.
- 새 설치: 전체 ZIP을 풀고 START_LOCAL.bat 실행(Python 3). http://127.0.0.1:8765/index.html. QA는 ?qa=1. 외부 WAV는 HTTP 실행 권장. 단일 내장 HTML 제공하지 않음.
- v61 별도 슬롯; 이전 v60 및 v59 이하를 이전 버전 이어하기 또는 JSON 복원으로 가져옴. QA와 일반 슬롯 구분.
- docs/EXTERNAL-QA.md: 이번에는 B-01 / Q04 / P2 / Q05 안내만 집중 재검수. 이전 버전 확인용 QA fixture와 B-01 실제 오류 JSON은 재검수 ZIP에 별도 제공.
- QA.md: 내부 시험과 제한. 최종 정식 승인은 외부 재검수 결과로 결정.
