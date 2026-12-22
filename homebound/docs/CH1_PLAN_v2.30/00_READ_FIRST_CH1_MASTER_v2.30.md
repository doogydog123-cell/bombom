# HOMEBOUND YAR67 · 0.0.67-beta1 — P0 부팅 수정
기준 YAR66 v0.0.66-beta1. Dot 실배포 QA에서 확인된 126/126 이후 타이틀 진입 실패의 원인은 src/view/sprites.js가 #loading의 textContent를 변경해 내부 #loadStatus66을 제거한 것이다. build.py의 전역 오류 처리도 같은 위험을 갖고 있었다. 두 경로 모두 상태 문구 요소만 갱신하도록 수정, 이미지 실패 후 뒤늦은 진행 업데이트 차단, main.js의 단계별 오류 및 null 안전 처리. 기존 아트·게임 로직은 유지. v66 세이브 읽기 호환 및 v67 별도 키.
자동 검증: Node 회귀 41/41, 신규 7/7, JS/CJS 문법 163/163. 실제 브라우저 실행은 로컬 HTTP ERR_BLOCKED_BY_ADMINISTRATOR로 실패: 실제 부팅 및 CH1 플레이는 재검증 필요. 공개 경로는 소문자 /bombom/homebound/. Dot QA는 신규 프로필에서 부팅부터 재검증, P0 발생 즉시 중단. CH1 승인 및 CH2 확장 보류. 사용자 Blender 작업 없음.
