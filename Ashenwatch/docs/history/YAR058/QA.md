# ASHEN WATCH — YAR058 QA
2026-12-30 / YAR057-SPLIT 기준 / RC 준비, 출시 승인 아님.

## 변경 사항
- HTML/JS/CSS와 assets 폴더의 분리 배포를 정식 기준으로 적용. 기존 211 PNG, 37 WAV 및 라이선스 파일 바이트 변경 없음. 단독 내장 HTML은 새로 제공하지 않는다.
- v58 저장 슬롯 추가, v57 이전 슬롯 우선 읽기, 이전 슬롯 보존. JS/CSS URL 버전 갱신. 필수 로딩 이미지가 누락되면 타이틀 경고를 표시한다.
- 전투·경제·이동·AI·지도 수치는 변경하지 않음. 58~60 기능 동결.

## 이번 차수 검증
| 항목 | 결과 | 근거 |
|---|---|---|
| JS 문법 | PASS | node --check |
| 에셋 SHA256 | PASS | 269개 파일, 기존 매니페스트 일치 |
| HTTP 파일 제공 | PASS | PNG 211 + WAV 37 + HTML/JS/CSS 3 = 251개, 원본 바이트 일치 |
| 런타임 이미지 경로 | PASS (모의 Image) | 시작 이미지 153개, 누락 0; 타이틀 초상화 3개 경로 |
| 오디오 PCM·28종 이벤트 | PASS (모의 WebAudio) | 37개 파일, 재생 제한과 음소거 |
| 세 종족 충원 및 저장 검증 | PASS | v33~58, 잘못된 데이터 및 범위 거부 |
| 실제 v57 JSON 이전 | PASS (모의 저장소) | 기존 다운로드 JSON 사용, 일꾼 4명 유지, v57 원본 슬롯 바이트 불변 |
| 공성 18건 | PASS | v57와 v58 결과 완전 일치 |
| 두 전선 교전 6군단 | PASS | v57와 v58 결과 완전 일치 |
| 치유·상성·광역 | PASS | v57와 v58 결과 완전 일치 |
| 세 종족 60명 교전 중 집결 | PASS | v57와 v58 결과 완전 일치 |
| 실제 Chromium 파일 접속 | 차단 | ERR_BLOCKED_BY_ADMINISTRATOR |
| 실제 HTTP 브라우저 접속 및 저장 재접속 | 미검증 | 기존 분리본에서 관리자 정책 차단, 이번 차수 파일 출처도 차단 |
| 오크 Stage 9 자동 공략 | 미완료 | 실행 제한, 결과 파일 미생성. v57의 승리 결과는 이전 기록 |
| 사용자 PC FPS·청감·수동 전술 | 미검증 | 사용자 환경 필요 |

기존 저장 호환 시험은 함수 단위 검증이며 실제 브라우저 저장 검증으로 간주하지 않는다. 57차의 실제 JSON 백업/복원 PASS 및 후반 공략 PASS는 역사 기록이다. 58차에서 전투 손실 원인 분석은 완료하지 못했다. 신규 기능 동결 및 60차 마감 목표에 따라 명백한 진행 차단/저장 손상/전투 회귀 중심으로 남은 검증을 수행한다.

## 재현
`node --check game.js`; `node tests/regression58.js game.js`; `node tests/migration58.js`; `node tests/assets58.js`; `node verify_audio.js game.js`; `python tests/http58.py`; `python tests/browser58.py`; `node tests/siege45.js game.js`; `node tests/front54.js game.js`; `node tests/combat37.js game.js`; `node tests/muster52.js game.js`. 비교 원자료 `tests/results/yar058/`.
