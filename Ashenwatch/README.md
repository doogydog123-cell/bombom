# ASHEN WATCH — 1.0.0 RC / YAR060
본개발 종료, 외부 독립 QA 개시. 정식 출시 승인 보류.

## 실행 / 업데이트
- 전체 ZIP을 새 폴더에 풀고 START_LOCAL.bat 실행(Python 3). http://127.0.0.1:8765/index.html 접속. 외부 QA는 주소 끝에 ?qa=1을 추가. 기존 일반 슬롯에는 손대지 않는다.
- 기존 58/59 분리 배포 폴더: CODE ZIP을 덮어쓰기. assets/는 그대로 유지. 내장 HTML만 가진 경우 전체 ZIP 필요. 배포 전 JSON 백업 권장.
- GitHub Pages 등 정적 서버: index.html/game.js/style.css/assets/를 같은 상대 구조로 올린다. 런타임은 인터넷 외부 에셋 의존 없음. file://에서는 브라우저 정책에 따라 WAV가 합성음으로 대체될 수 있어 HTTP 권장.
- 이전 버전 이어하기 또는 JSON 복원. 새 v60 슬롯 사용, 이전 슬롯 보존. QA/일반 범위 분리.

## 패키지
HTML/JS/CSS 및 assets/{characters,buildings,terrain,resources,vfx,audio,licenses} 분리. 211 PNG, 37 WAV, 라이선스 및 매니페스트. 미사용 원본 에셋 및 전체 연구 기록은 과거 YAR057 원본 ZIP에 보존. 코드 ZIP만으로는 처음 실행할 수 없다.

## QA
QA.md는 이번 내부 시험의 범위와 한계, docs/EXTERNAL-QA.md는 외부 AI에게 그대로 전달하는 독립 실플레이 지문. docs/USER-PC-QA.md는 사용자 환경 점검. 실제 브라우저 접속 정책 차단 및 최신 연속 캠페인 등 미검증 항목은 외부 QA에서 확인. 외부 결과 이후 P0/P1 버그 수정 및 재검증으로 정식 승인 판단; 신규 기능/미세 튜닝 반복 금지.
