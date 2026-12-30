# ASHEN WATCH — YAR059 QA
2026-12-30 / YAR058 분리 배포 기준. 출시 후보 준비. 신규 콘텐츠 동결.

## 변경
- 저장 슬롯 및 스키마 v59, v58 이전 지원(원본 슬롯 유지), 코드 캐시 v59.
- 손상된 저장 데이터의 전투 결과/캠페인 기록, 수입 기록, 투사체 필드 검증 강화. 복원 전 거부. 정상 수치·전투 AI 변경 없음.
- 에셋/라이선스 269개 바이트 불변. HTML/JS/CSS 분리 유지.

## 신규 실행 검증
| 항목 | 결과 | 근거 |
|---|---|---|
| JS 문법 | PASS | node --check |
| 손상 저장 차단 | PASS | 12종 변형, 유효 투사체 허용, 검증 함수 시험 |
| 초기 시작 3종족×Stage 1/5/10 | PASS | 9건, 일꾼 3, 전투병 0, 본부 1, 회계 검사 |
| Stage 9→10 전환 및 즉시 저장 | PASS | 3종족, 통제 승리 상태/실제 전환 함수, 모의 저장소 |
| 패배 복원 및 재시작 | PASS | 3종족, 통제 상태 |
| 실제 과거 최종 승리 JSON 복원 | PASS | 인간 v41, 오크/엘프 v42, 10/10 기록·엔딩 렌더링 문자열 및 저장 검사; 수동 UI 아님 |
| v33~59 저장 호환/충원 | PASS | regression59, 생성한 버전별 스냅샷 |
| 실제 v57 백업 이전 | PASS | 이전 다운로드 파일 4일꾼 유지, 기존 슬롯 바이트 불변, 모의 저장소 |
| 공성 18건/두 전선 6군단/치유·상성·광역/교전 중 집결 | PASS | 58차와 각 결과 JSON 바이트 동일 |
| 에셋 무결성/HTTP 파일 제공 | PASS | 269 해시/251 HTTP 파일, PNG 211/WAV 37 |
| 이미지 요청/음원 | PASS | 모의 Image/WebAudio, 153 시작 이미지 및 초상화 3개, 37 음원/28 이벤트 |
| 인간 Stage 1 독립 자동 공략 | PASS | 58/59 동일 정책·동일 게임 결과(런타임 측정치 제외), 10:28, 회계 오류 0 |
| 실제 파일/HTTP 브라우저 접속 | 차단 | Chromium ERR_BLOCKED_BY_ADMINISTRATOR 양쪽 직접 시도 |
| 최신 전체 연속 공략/후반 재실행 | 미검증 | 이번에는 Stage 1만 실행, v57 후반 승리 및 v41/42 전수 기록은 과거 결과 |
| 사용자 PC FPS·청감·네이티브 저장·수동 플레이 | 미검증 | 사용자 PC 체크리스트 필요 |

## 한계와 RC 판정
실행된 범위에서 새 P0 진행 차단은 관찰되지 않음. 손상된 모든 가능 데이터의 차단을 보증하지 않음. 기존 v57 실제 JSON 다운로드/복원 기록은 유지하되 분리 배포 이후 실제 화면 로딩의 성공으로 간주하지 않는다. 후반 손실 증가 원인은 미분석이며 밸런스 변경 없이 동결. 60차는 기능 추가가 아닌 RC 패키지 및 최종 판정. 환경 차단과 사용자 PC 검증 미완료를 승인으로 바꾸지 않는다.

## 재현
`node --check game.js`; `node tests/final59.js game.js`; `node tests/regression59.js game.js`; `node tests/migration59.js`; `node tests/assets59.js`; `node verify_audio.js game.js`; `python tests/http59.py`; `python tests/browser59.py`; `python tests/http_browser59.py`; `node tests/campaign36.js game.js 0 1 900 verify`; `node tests/siege45.js game.js`; `node tests/front54.js game.js`; `node tests/combat37.js game.js`; `node tests/muster52.js game.js`. 자료: tests/results/yar059/. 역사 QA 원본 별도 보존.
