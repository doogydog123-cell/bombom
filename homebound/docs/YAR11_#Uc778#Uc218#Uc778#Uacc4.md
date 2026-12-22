# YAR11 v0.0.11 인수인계 — 2026-12-20

## 확정 기준
- 그래픽: Blender 프리렌더 2.5D. 사용자 승인 Courier 샘플 유지.
- 싱글 + 로컬 2인 우선. 전투 60 / 생존·탐색 40. 봄봄 게임즈 연동 고려. 캐릭터 중심 카메라(마우스 선행 이동 금지).
- 이번 변경은 전투 표현/그래픽 리빌드 통합 패치. 이전 계획의 건물 탐색은 이번 단계 범위에 포함되지 않음.
- Asset Studio는 별도 제작 도구. 본체는 PNG/WebP+JSON 런타임 로딩. 출력 좌표는 `has.sprite/1.0` 원본 소켓 유지, atlas `art` 레코드만 런타임용 변경. `displayFramePx:158`, `pivotPx:[128,171.52]`, 타일 48px, 충돌 반경 12px. 회전 방향 E부터 시계방향.

## 구현 체크
- `HB.pose(p)`는 렌더 및 발사 위치/조준 예측의 공통 좌표 계산. 소총 upper/lower가 있는 클립은 독립 방향 및 허리 기준 정렬. `HB.Art.draw`는 같은 pose를 사용. 임시 무기는 bare 프레임과 손 소켓.
- `HB.trace`와 `HB.muzzleBlock`: 시각 조준 예상과 발사 차단. 탄환 이동 시 wall/enemy 연속 선분 충돌. 적 히트 원 중심은 화면 상단 9px 보정. 실제 탄퍼짐은 무기별 난수 유지.
- `HB.throwPlan`: 최대거리 제한과 목표 첫 착지점. `HB.grenadeStep`: 높이, 포물선, 반사, 마찰. `HB.throwPreview`: 동일 물리 함수 사용. 1.15초 충전과 2.35초 퓨즈는 초기 밸런스 제안.
- 애니메이션 이벤트: Fire 0, GrenadeThrow 5, Melee 4. 재장전 시간은 무기 데이터 유지. 새 상태는 `p.animClock`, `fireTime`, `grenadeHeld`, `chargeTime`, `throwPending`, `meleeTime`, `hitTime`, `deathAge` 등. 디버그 `__HB.snapshot()`에 atlasReady, poses, grenadeStates, lastShot 추가.
- 구형 `src/view/character.js`는 비교용으로만 보존, 빌드 제외.

## QA
- 60/60: 실제 Chromium Canvas 주입 자동 QA. 조준 72방향 × 총 3개 슬롯, 벽 차단, 소켓 일치, 충전/릴리스/취소, 첫 착지 목표 근접, 벽 반사, 기존 카메라·협동·AI 회귀.
- `file://` 직접 열기는 환경 정책으로 차단. Phaser CDN 실패 대체 경로는 시험함. Phaser 실제 WebGL, 실제 하드웨어, 사용자 PC 장시간 QA는 미실시. 성능은 보장하지 않음.

## 다음 통합 작업 제안
1. 승인 캐릭터 실제 플레이 피드백 반영. 무기 애니메이션과 파지(권총·샷건·배트) 확장, 총기 파지/조준/수류탄 세부 시각 검수.
2. Asset Studio에 일반 좀비 3종·러너 1종 및 독립 무기별 파지/소켓 데이터 제작 요청. 동작·피벗·카메라 규격 통일. 무기별 팔 자세와 탄창/수류탄 별도 모델 필요.
3. 건물 출입·실내 전환·랜덤 방·계단·탐색·드롭·인벤토리 통합 작업. 전투 중 파밍 및 위험/보상 선택 구현. 다음 단계에서 안전 가옥·저장·챕터로 확장.
