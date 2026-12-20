# YAR37 v0.0.37 — PC 조작 안정화 QA 및 인수인계

## 범위 및 기준
- YAR36 v0.0.36의 누적 소스를 기준으로 진행. 콘텐츠, 밸런스, 저장 형식 변경 없음.
- `src/resident-landscape.js`: 연속 팝업 전환 시 최초 포커스 보존, 팝업 닫기 후 포커스 복원, 포커스를 잃었을 때 Tab 순환 재진입. F 키는 기존 확인/보상 버튼이 사용 가능한 경우만 작동하며, 퀘스트 목록 또는 저장 관리 조작 중에는 차단. 동굴 종료 확인창에서 Esc는 확인 취소 우선. 전체 지도에서 Space 사용 시 선택 주민 위치와 기본 배율로 복귀. 팝업 전환/주민 재선택/작업 실행 시 이전 두 번 탭 기록 초기화.
- `index.html`: 버전 및 조작 안내 갱신, 포커스 복귀용 stage tabindex 설정. 기존 대화 UI 유지.

## 이번 차수 실측 QA
- `python tools/browser_yar37_qa.py`: 36/36 PASS. 원작 스타일 대화창 3개 해상도, F 반복 입력, Tab 정/역순, 팝업 전환·복원, 동굴 확인 취소(확인창을 직접 띄운 통제된 UI 상태), 전체 지도에서 Space 복귀, 미완료 퀘스트의 F 무효, 임무 목록에서 F 무효, 실제 우클릭 작업 배정 및 비용 1회 차감, 가림 표시 검사. JS 오류 0.
- `python tools/browser_touch_hit_qa.py`: 7/7 PASS. 모바일 에뮬레이션 두 번 탭, 비용, 경로, 중복 차감 방지, 작업 저장 복원 및 완료. 두 브라우저 검사는 about:blank 인라인 및 모의 localStorage 기준.
- 기존 단위 스위트 7종 PASS: feedback, path, residents, guide_checkpoint, recovery, work, sprite_hit. 전체 회귀 미실행.
- `python tools/verify_release.py`: 정적 참조 1,566개, JS 구문 44개 PASS.
- 증거: evidence/yar37_browser.json, yar37_touch_browser.json, yar37_dialog_*.png, yar37_occlusion_844.png, release_static_qa.json.

## 판정 / 다음 작업
- 비공개 사용자 재테스트 조건부 GO. v0.0.36 폴더의 동일 URL에서 덮어쓰기. 적용 전 JSON 백업 권장. v0.0.35 이전 버전 사용자는 누적판을 사용.
- 실제 동굴 탐험 중 종료 확인, 모든 보상 유형의 F 입력, 모든 팝업 포커스 예외, 실제 영구 저장, 장시간 실플레이/실기기/FPS, 원작 완전 복원은 미검증. 정식 공개 배포 HOLD. 신규 콘텐츠 추가하지 않고 사용자 피드백 및 통합 QA 우선.
