# 아티아월드 EP1 — 온라인 엔진 0.2.1 (시험)

기존 0.1.8 멀티 엔진에서 파생된 독립 배포 빌드. 512×512 공유 월드, 채널당 6명, 서버 권위형 전투, 개인 퀘스트, 중간 입장과 재접속, 시험 장비/상점/물약을 유지한다. 원본 SCX 추출 맵, 사운드, 스토리 및 장비 데이터는 미포함. 자체 임시 장비 수치와 지형 사용. 0.1.9 싱글 웹 체험판 저장과 별개.

## 호스팅 (Docker 지원 서버; 단일 인스턴스)
1. 이 디렉터리를 별도 서버 저장소 또는 호스트 빌드 컨텍스트에 넣고 Dockerfile을 사용한다. Render 예시 render.yaml은 선택 사항이며 유료 플랜이 발생할 수 있다. 실제 호스트 및 요금은 사용자가 선택한다.
2. Firebase 콘솔의 bombom-games 프로젝트에서 Firestore 및 Google 로그인 활성화를 확인한다. 기존 웹 앱 공개 설정을 JSON 한 줄로 FIREBASE_WEB_CONFIG에 등록한다. Firebase Admin 자격증명은 호스트 비밀 파일 또는 안전한 ADC 방식으로 설정한다. GitHub, 브라우저, ZIP에 키를 넣지 않는다. 키 파일 사용 시 GOOGLE_APPLICATION_CREDENTIALS를 호스트 내부 파일 경로로 설정한다. Render 예시 경로는 /etc/secrets/firebase-admin.json.
3. ATIA_MODE=firebase, FIREBASE_PROJECT_ID=bombom-games, ATIA_PUBLIC_ORIGIN=https://실제서버호스트, ATIA_ALLOWED_ORIGIN=https://doogydog123-cell.github.io, HOST=0.0.0.0 설정. PORT는 호스트 지정 포트(기본 8765). PUBLIC_ORIGIN 끝 슬래시 금지. HTTPS 및 WSS 필요.
4. Firebase Authentication 승인 도메인에 실제 서버 호스트명 및 필요한 Pages 호스트명을 등록한다. Admin SDK로 토큰 검증/Firestore 저장. 기존 Firestore 규칙과 게임 저장 컬렉션 변경 불필요. 별도 atiaEngineUsers/{uid}:world-test/characters/{slot} 문서에 저장(기존 훈련 채널은 UID 문서). 실계정 저장 미검증. 단일 인스턴스만 운영한다.
5. /healthz와 /config에서 version 0.2.1, firebase 모드, publicFixtures=true, worldEnabled/worldTest=true 확인. healthz는 프로세스 생존만 확인하며 Firebase 연결 상태를 보장하지 않는다.
6. 서버의 /에서 두 Google 계정으로 world-1 채널 접속, 이동/전투, 개인 퀘스트, 중간 JOIN, 재접속, 서버 재시작 후 저장 확인. 완료 후에만 bombom/atia/server.json을 enabled:true 및 실제 HTTPS origin으로 수정한다. 검증 전 기존 싱글 웹 체험판 사용.

## 검증
python tests/public_protocol.py: 실제 localhost HTTP/WebSocket 프로토콜 10개 테스트 성공. 인증/저장 백엔드는 모의 구현이며 실제 Firebase SDK, 호스팅, 인터넷, 브라우저 인증 테스트가 아니다. 원본 파일/guest 차단, Origin 검사, 모의 토큰 인증, 2인 확장 월드, 중복 UID, 개인 퀘스트 분리, 이동 동기화, 재접속 확인. 45분마다 소켓 종료 및 재접속 시 최신 ID 토큰 검증을 수행한다(실시간 45분 경과 테스트 미실시). Docker 빌드와 Render 실배포 미실시.

## 제한
공유 월드는 메모리 기반, 단일 프로세스/인스턴스 전제. Firestore 연산 지연이 시뮬레이션에 영향을 줄 수 있으며 운영 부하 및 비용 검증 필요. 실계정 로그인/저장, 실제 호스트 주소, TLS, 실기기 테스트는 배포 이후 확인 필요. 원본 데이터와 그래픽 공개 재사용 권리 미확인. 정식 게임 아님.

## 0.2.1
- `/readyz`: Firestore 읽기 권한 및 연결을 확인하는 캐시된 준비 상태 검사. `/healthz`는 프로세스 생존 검사로 유지. 실제 Firebase는 아직 검증하지 않음.
- 정상 종료 시 진행 중인 시뮬레이션 틱을 기다린 뒤 저장.
- tests/deployment_protocol.py: 6인 및 7번째 차단, 채널 분리, 중간 재접속, 저장 후 서버 재시작, readiness 성공/실패 검사. 모의 인증과 로컬 SQLite 기반 저장으로 검증.
