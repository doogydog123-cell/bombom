# YAR33 v0.0.33-beta1 · 구조 개편
- 기준: HOMEBOUND_YAR32_v0.0.32-beta1_01_FULL.zip. 사용자 요청에 따라 신규 전투 기획보다 파일 분리 우선.
- index.html 38,981,699 → 9,191 bytes; CSS styles/game.css, 기존 src 실행 파일, data/의 에셋별 메타데이터, assets/의 실제 이미지, audio/sfx.js 분리. 33개 외부 스크립트 순서 유지. 129개 이미지 참조 검증; 기존 전투/이동 에셋 및 디코딩한 UI 이미지 바이트 동일. 이미지 base64 미내장. 원본 JSON과 생성된 JS는 편집/실행 용도로 구분. Python build.py 재생성 가능.
- file://에서는 기존 Canvas 경로로 실행(Phaser CDN 불필요); HTTP에서는 기존 CDN 및 Canvas fallback 정책 유지. 로딩 이미지 개수/누락 파일 표시. 사운드 합성기 분리, 신규 BGM/음원 없음.
- v4 저장 키 유지. v0.0.31/32 저장 데이터 마이그레이션 허용. 동일 브라우저/저장소 필요; 다른 폴더/파일 URL의 저장은 자동 이전 보장 불가. 원본 폴더와 저장 데이터 백업 권장.
- 전투/밸런스/스토리/맵/AS2.3/성장 규칙 유지. 신규 전투 콘텐츠 및 정식 챕터 미구현.
- QA: 신규 구조 11/11 + YAR32 27/27 + YAR31 29/29, 런타임 오류 0. Chromium 환경 정책으로 file:// 및 localhost/HTTP 접근 차단. 실제 분리 파일 직접 로딩은 미검증; 테스트 fixture에서 실제 디스크 파일의 동일 내용 및 이미지 바이트를 인라인하여 실행, 경로/바이트 별도 검증. 실물 Windows, WebGL, 게임패드, 장시간 QA 미실시. audio mock 검증만, 실제 청취 미실시.
