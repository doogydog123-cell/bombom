# ASHEN WATCH — YAR060 / 1.0.0 RC 내부 QA
2026-12-30. 기준: YAR059 전체 분리 배포 ZIP. 본개발 기능 동결. 외부 독립 QA 개시 가능, 정식 출시 승인 보류.

- 변경: 표시 버전 및 캐시 키 60, 별도 v60 저장 슬롯/스키마 및 v59 이전 지원. 전투·경제·지도·AI·에셋 변경 없음. 배포는 외부 assets/ 구조 유지.

| 항목 | 판정 | 이번 시험 근거 |
|---|---|---|
| JS 문법 | PASS | node --check |
| 초기 시작 9건, 손상 저장 12종, 정상 투사체 | PASS | final60, 통제/함수 |
| Stage9→10, 패배 재시작 3종족 | PASS | final60, 모의 저장소/통제 |
| 과거 최종 승리 JSON 3종족 | PASS | final60, v41/42 실제 자동 완주 데이터 복원; 최신 완주 아님 |
| 저장 v33~60, 군단별 충원, 범위 차단 | PASS | regression60, 생성 스냅샷 및 기능 시험 |
| 실제 v57 백업 이전/일꾼 4명/원본 보존 | PASS | migration60, 모의 저장소 |
| 공성 18건, 복수 군단, 상성, 집결 | PASS | siege45/front54/combat37/muster52 결과가 v59와 바이트 동일 |
| 에셋 해시 269개, HTTP 제공 251개 | PASS | http60, PNG 211/WAV 37, 실제 HTTP 응답과 파일 바이트 비교 |
| 시작 이미지 153개/초상화 3개, 음원 37개/이벤트 28종 | PASS | assets60/verify_audio, 모의 Image/WebAudio |
| 실제 Chromium 파일/HTTP 접속 | 차단 | 두 경로 모두 ERR_BLOCKED_BY_ADMINISTRATOR, pageerror 0은 실행 성공 근거 아님 |
| 최신 전체 캠페인/실제 수동 전술/FPS/청감/분리 에셋 브라우저 로딩/네이티브 재접속 | 미검증 | 외부 독립 QA 요청 |

시험 원자료 tests/results/yar060/. 이전 차수 원자료 별도 보존. 이번에는 새 캠페인 공략을 실행하지 않았으며 기존 결과를 재실행 PASS로 표시하지 않는다. 후반 손실 증가 원인은 미분석, 밸런스 동결. 실행된 범위에서 새 P0 미발견이며 전수 무결함을 보장하지 않는다.

재현: node --check game.js; node tests/final60.js game.js; node tests/regression60.js game.js; node tests/migration60.js; node tests/assets60.js; node verify_audio.js game.js; python tests/http60.py; node tests/siege45.js game.js; node tests/front54.js game.js; node tests/combat37.js game.js; node tests/muster52.js game.js; python tests/http_browser60.py; python tests/browser60.py. 외부 QA 지문 docs/EXTERNAL-QA.md.
