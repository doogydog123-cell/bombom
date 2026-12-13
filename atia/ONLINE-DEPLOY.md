# AtiaWorld online engine 0.2.1

서버 소스는 같은 저장소의 `atia-server/`에 있습니다. Render Web Service의 Git repository를 bombom, branch를 main, root directory를 atia-server, runtime을 Docker로 지정합니다. 단일 인스턴스만 지원합니다. 요금제 및 비용은 호스팅 계정에서 확인 후 결정합니다. 실제 호스팅은 아직 개설하지 않았습니다.

환경 변수: ATIA_MODE=firebase, FIREBASE_PROJECT_ID=bombom-games, FIREBASE_WEB_CONFIG(기존 웹 앱 공개 설정), ATIA_PUBLIC_ORIGIN(실제 HTTPS origin, 끝 슬래시 없음), ATIA_ALLOWED_ORIGIN=https://doogydog123-cell.github.io, HOST=0.0.0.0. PORT는 호스트 제공 값. Firebase Admin 자격증명은 안전한 호스트 비밀 저장소 또는 ADC를 사용하고 키를 GitHub에 올리지 않습니다. Firebase Authentication 승인 도메인에 실제 호스트를 추가합니다.

/healthz는 프로세스 생존 검사, /readyz는 Firestore 읽기 준비 상태 검사, /config는 모드와 버전 확인용입니다. 10개 기존 및 12개 신규 실제 로컬 WebSocket 검사 통과(모의 인증 및 메모리/SQLite 저장). 실계정 인증, 실제 Firestore, Docker 빌드, 인터넷 접속, 호스팅 부하 테스트 미완료. 실제 계정 2개로 동시 접속, 저장, 재접속을 검증한 뒤에만 server.json을 활성화합니다. 기존 싱글 체험판은 그대로 유지합니다. 원본 SCX 리소스 미포함.
