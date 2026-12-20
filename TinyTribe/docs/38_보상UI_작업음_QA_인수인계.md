# YAR38 v0.0.38 — 퀘스트 보상 UI·작업음 동기화

## 기준 및 변경
- 기준: YAR37 v0.0.37 전체 개발판. 기존 1,982개 파일과 작업 폴더 대조(누락 0), 원본 데이터/저장 형식/경제 규칙 변경 없음.
- `index.html`, `src/quest-lab.js`: 원작 영상(제공된 sheet01 보상창 장면)의 금색 제목판, 좌측 목표 그림, 우측 아이템 보상 칸과 하단 노란 확인 버튼 구성 참고. 실제 퀘스트 상태 2 및 정상 저장 상태에서만 보상 전용 UI. 수량은 원본 reward 행, 건물 해금/업적은 별도 표시, 컬렉션 확률 설정은 보유 재화가 아니므로 보상 카드에서 제외. 음수 재화는 소모로 표시. 실제 수령은 기존 claim 트랜잭션/F키/보상 버튼 경로 유지. 실패 시 기존 퀘스트 관리 화면으로 돌아가 오류 및 복구 도구를 확인 가능.
- 개발 검증 메뉴는 설정 내부 접이식 구역에 유지, 일반 화면의 일부 검수 문구 제거. 기존 개발 기능 삭제 없음.
- `src/animation-engine.js`, `src/resident-landscape.js`: 애니메이션 프레임 시작점 교차 판정. 반복 타이머 850ms 제거, 실제 작업 단계의 2번째 프레임 시작 시 한 번 호출. 벌목 800ms, 굴착/채석 및 현재 사냥 클립 600ms, 기타 작업 400ms 주기. 타격 프레임 선택은 복원용이며 원작 호출 시점 미확정. 숨긴 탭에서 소리 호출 없음, 실제 작업/보상 시간 및 비용은 변경 없음.

## 이번 차수 QA
- `node tools/test_animation_cue.cjs`: 173/173 PASS (작업 클립 4종, 다양한 프레임 시간 간격, 반복 경계, 정지, 속도 배율).
- `node tools/test_animation.cjs`: 1,167/1,167 PASS. `node tools/test_audio.cjs`: 58/58 PASS.
- 기존 단위 테스트 quest, work, residents, guide_checkpoint, recovery, path, sprite_hit 7종 실행, 오류 없이 종료. 전체 회귀 미실행.
- `python tools/browser_yar38_qa.py`: 22/22 PASS. 실제 신규 계정 첫 대화 F 진행, PC 우클릭으로 왕게 3마리 사냥 완료(가속/재화 주입 없음), 3개 해상도(640×360,844×390,1650×927) 보상 UI, 이미지 로딩, 수량, F 1회 수령/중복 방지/후속 대화, 개발 메뉴 접기. 모의 Audio 호출 2회 간격 약 583ms, 작업 완료 후 추가 호출 없음. 첫 시도에서는 QA 직접 작업 이벤트가 실제 주민 배정 저장 검증에 의해 거부되어 일반 클릭 경로로 재시험했음.
- `python tools/browser_touch_hit_qa.py`: 7/7 PASS (모바일 두 번 탭, 비용, 경로, 작업 복원, 완료). `python tools/browser_yar37_qa.py`: 36/36 PASS (PC 단축키, 포커스, 우클릭, 가림, 저장 비용). JS 페이지 오류 0. 모두 about:blank 인라인/모의 localStorage 환경, 사운드 호출은 모의 Audio. 실제 청취/영구 저장/장시간 플레이 미검증.
- 마지막 음수 보상 소모 표기 변경은 구문/정적 검사만 재실행. 해당 후반 퀘스트와 해금·업적·무보상 UI의 실제 브라우저 조작은 미검증.
- `python tools/verify_release.py`: 정적 참조 1,566개, JavaScript 44개 PASS.
- 증거: `evidence/yar38_browser.json`, `yar38_touch_browser.json`, `yar38_pc_regression.json`, `yar38_reward_*.png`, `release_static_qa.json`.

## 판정 및 다음 작업
- 비공개 프로토타입 조건부 GO. v0.0.37에만 덮어쓰기 패치 적용, 같은 URL/브라우저로 실행. 이전 버전이면 누적판 권장. 외부 JSON 백업 권장. 저장 스키마 변경 없음.
- 신규 기능 확대 금지. 다음 사용자 플레이 전에는 원작 영상 대비 실제 플레이 흐름/퀘스트 UI 및 진행 차단 위주로 점검. 동굴 재입장 시간, 정확한 지역 경계/Z순서 등 원작 미확정 규칙 유지. 공개 배포 HOLD.
