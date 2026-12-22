# YAR57 QA
실행 결과: Node CJS 회귀 31/31, 신규 테스트 6/6, JS/CJS node --check 151/151.
신규 검사: 9개 WebP 및 원본 해시; 감정별 동일 얼굴 유지; 같은 화자에서 중복 로딩 방지; 파일 누락 폴백과 알 수 없는 화자 숨김; 실제 UI 코드 연결; v56 저장 읽기 및 키 분리. 기존 테스트 중 현재 버전/키 기대값만 v57로 갱신.
사용자 반환 YAR56_BLENDER_PORTRAITS_RETURN.zip: ZIP CRC 정상, manifest SHA256 9/9, 640×720 PNG 9장. 동일 얼굴 및 안전모 겹침 등으로 최종 초상화 미채택. Blender 5.3.1 정상 렌더(로그). 
원화 원본 3×3의 캐릭터 9장 시각 확인. 생성 도구 두 차례 형식 오류(홍보판)로 표정 시트 미채택. 9/45 신규 기본 초상화만 적용, 나머지 36장은 미제작.
실제 Chromium 실행 시도: file:// net::ERR_BLOCKED_BY_ADMINISTRATOR. 실화면, CH1 완주, 플레이타임, FPS, 청음 미검증. Node 테스트 및 코드 연결 검사이지 실제 플레이 PASS 아님. 기존 맵/전투/VFX/AS3 원본 수정 없음.
