# AtiaWorld online engine 0.2.0
현재 상태: 공개 서버용 엔진 패키지 준비, 호스팅 미실시. 기존 웹 체험판 0.1.9는 그대로 운영한다.

- 서버는 Python aiohttp/WebSocket, 단일 인스턴스, Firebase Admin 인증 및 Firestore 저장을 사용한다.
- 배포용 ZIP(별도 전달)의 Dockerfile을 사용한다. 이 저장소에는 아직 서버 소스 및 ZIP 자체가 없다.
- 원본 SCX 추출 리소스는 공개 배포 패키지에 포함하지 않는다. 시험 데이터와 자체 그래픽을 사용한다.
- 호스트에 ATIA_MODE=firebase, FIREBASE_PROJECT_ID=bombom-games, FIREBASE_WEB_CONFIG, ATIA_PUBLIC_ORIGIN(실제 HTTPS origin, 끝 슬래시 없음), ATIA_ALLOWED_ORIGIN=https://doogydog123-cell.github.io, HOST=0.0.0.0을 지정한다.
- Firebase Admin 자격증명은 호스팅 서비스의 비밀 저장소 또는 ADC로 설정한다. 키 파일을 GitHub에 올리지 않는다.
- Firebase Authentication 승인 도메인에 실제 호스트를 추가한다.
- /healthz 및 /config를 검사하고 실제 Google 계정 2개로 동시 접속, 저장, 재접속을 검증한다.
- 검증 이후에만 server.json의 enabled를 true로 바꾸고 실제 HTTPS origin을 설정한다. 현재 false를 유지한다.
- 10개 로컬 HTTP/WebSocket 검사 통과(모의 인증/저장). 실 Firebase, 실제 호스팅, 인터넷 및 브라우저 검증 미완료. Docker 실제 빌드 미실시.
