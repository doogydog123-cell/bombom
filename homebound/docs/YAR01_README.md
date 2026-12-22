# HOMEBOUND — YAR 01 / v0.0.1
2026-12-20 · PRIVATE PROTOTYPE · M0 기술 기반

## 실행
1. ZIP 전체를 압축 해제합니다.
2. `index.html`을 Chrome/Edge에서 엽니다. 별도 설치·빌드 불필요.
3. 게임 화면을 클릭한 뒤 WASD와 마우스로 이동/조준합니다.
4. CDN 연결 가능 시 Phaser 3.90.0을 로드합니다. 실패하면 자동으로 Canvas 경로로 전환합니다. `?renderer=canvas` 옵션으로 강제 선택할 수도 있습니다.
5. 웹 서버 배포 시에도 index.html만으로 실행됩니다. 봄봄 게임즈 실제 등록, 랭킹, 클라우드 저장 연동은 하지 않았습니다.

## 조작
- 1P WASD 이동, 마우스 조준. L 조명, ESC 일시정지, ` 디버그.
- 상단의 로컬 2인 테스트 선택: 2P 화살표 이동, 숫자패드 1/2/3/4/6/7/8/9 조준(미입력 시 이동 방향). 게임패드 입력도 추상화 코드에 포함.
- 2인 모드의 첫 패드는 2P, 두 번째 패드는 1P. 싱글 모드는 첫 패드가 1P. 실제 패드 테스트 미실시.
- 시드 값 변경 후 맵 재시작: 차량 위치와 바닥 디테일이 바뀝니다. 전체 건물 구조는 고정 테스트 맵입니다.
- 사격/투척/질주/대쉬/상호작용은 아직 구현하지 않았습니다(일부 입력 액션만 정의).

## 파일
- `index.html`: 단일 실행 빌드 (빌드 도구 불필요)
- `src/`: 편집 가능한 모듈별 소스. Phaser와 독립된 시뮬레이션 및 렌더 표현 분리.
- `template.html`, `build.py`: Python 3로 index.html 재생성 (`python build.py`).
- `design/`: 제공된 원본 기획서 및 목업/이전 프로토타입 원본 유지.
- `docs/`: 확정 방향, 개발 인수인계, QA 결과, 실제 캡처.
- `tests/browser_qa.py`: Chromium + Python Playwright 필요. 이 환경의 Chromium 경로 사용(다른 PC에서는 조정 필요).

## 현재 한계
Phaser CDN은 개발 환경에서 DNS 실패로 실제 구동 미검증. Phaser Scene/CanvasTexture 브리지 작성 완료, Canvas 대체 모드만 실제 브라우저 QA 진행. 브리지는 M0 임시 표현 방식이며 Phaser 고유 Tilemap/Sprite/RenderTexture 가속 전환은 후속 작업. 벽 차광, 오토타일, 실제 전투 및 저장 없음. 개발 환경의 브라우저 정책이 file:// 및 외부 URL 이동을 차단하여 HTML 내용을 브라우저에 주입해 검증했으며 실제 사용자 PC 파일 실행 여부는 별도 확인 필요.
