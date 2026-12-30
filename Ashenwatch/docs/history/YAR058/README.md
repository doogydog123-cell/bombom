# ASHEN WATCH — YAR058 (분리 배포)

## 실행 및 업데이트
- 전체 ZIP을 새 폴더에 압축 해제 후 `START_LOCAL.bat` 실행. Python 3 필요. http://127.0.0.1:8765/index.html 에서 실행.
- 기존 YAR057-SPLIT 사용자: 코드 ZIP을 그 폴더에 덮어쓰기. `assets/`는 수정하지 않는다. 단, 기존 내장 HTML만 있는 사용자는 전체 ZIP 필요.
- GitHub Pages 등 정적 서버에는 index.html, game.js, style.css, assets/를 같은 상대 구조로 배포. 코드 ZIP만으로는 실행할 수 없다.
- 직접 file:// 실행 시 브라우저 정책에 따라 WAV가 합성음으로 대체될 수 있으므로 HTTP 실행 권장.
- 업데이트 전에 게임 메뉴의 JSON 백업 권장. 동일 호스트/포트에서 이전 버전 이어하기를 이용하거나 JSON 복원. 기존 v57 슬롯은 보존하며 58차는 새 슬롯에 저장. QA와 일반 슬롯 분리.

## 구성
index.html, game.js, style.css, START_LOCAL.bat, launch.py, asset-manifest.json, assets/{characters,buildings,terrain,resources,vfx,audio,licenses}, docs/, tests/. HTML 및 JS에 PNG/WAV 본문 내장 없음. 원본 아트·연구·전체 원본 사운드와 이전 시험은 YAR057 원본 ZIP에 보존한다. 이번 패키지는 런타임 배포용이며 미사용 원본의 중복은 생략.

## 현재 상태
58차는 배포 구조 및 저장 이전 정리, 전투 회귀. 자세한 시험 및 한계 QA.md. 59차는 최종 P0/P1 검증 및 사용자 PC 체크리스트, 60차는 출시 후보 통합본. 치명적 문제 발견 시 승인 보류. 미세한 튜닝을 이유로 신규 차수 추가하지 않음.
