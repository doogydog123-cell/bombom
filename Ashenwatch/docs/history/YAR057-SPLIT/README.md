# ASHEN WATCH — YAR057 분리 배포본 (SPLIT)

## 실행
ZIP을 폴더에 전부 풀고 Windows에서 `START_LOCAL.bat` 실행(Python 3 필요). 브라우저 주소 http://127.0.0.1:8765/index.html. GitHub Pages 등 정적 HTTP(S) 호스팅에서도 동작하도록 상대 경로 사용. 서버는 루프백 주소에만 바인딩하며 기존 8765 포트가 사용 중이면 먼저 기존 서버 종료. 파일을 직접 더블클릭할 경우 이미지는 외부 경로, WAV 대신 합성 효과음 폴백 사용. HTTP(S)에서 전체 사운드 지원.

## 구성
- index.html / game.js / style.css: 코드, 별도 유지. HTML에 이미지/음원 내장 금지.
- assets/characters, buildings, terrain, resources, vfx: 기존 런타임 PNG 211개, 원본 바이트 동일.
- assets/audio: 기존 22050Hz 16-bit mono PCM에서 손실 없이 복원한 WAV 37개. 교체할 경우 같은 규격 유지(다른 규격은 합성음 폴백).
- assets/licenses: LPC/OpenVFX 출처 및 라이선스, 소스 매니페스트.
- asset-manifest.json: 경로와 SHA256. 원본 아트 및 전체 원본 사운드는 기존 YAR057 소스 ZIP에 보존. 이 ZIP은 런타임 배포용으로 원본 연구/미사용 에셋의 중복은 제외.
- verify_audio.js / verify_runtime.py / QA-*.json: 분리 구조 검증 자료. 검증 스크립트는 실행에 불필요.

## 저장 및 QA
게임 버전과 저장 스키마 57 유지. 동일한 HTTP 출처와 포트의 57차 슬롯을 공유하며 기존 슬롯을 변경하지 않는다. file://에서 HTTP 또는 다른 호스트로 이동하기 전에 메뉴 JSON 백업 후 복원 권장. QA와 일반 슬롯 분리 유지.
- SHA256, 기존 PCM 샘플과 WAV 일치, JS 문법, 세 종족 충원/저장 이전, 공성 18개 결과 원본 일치, 모의 WebAudio 37개/28종 이벤트 및 동시 재생 제한 통과.
- 브라우저 HTTP 접속은 관리자 정책으로 차단됨. 실제 Chromium 외부 파일 로딩 및 저장 재접속, Windows BAT 실행/청감은 미검증. HTTP 파일 제공 결과는 QA-runtime.json 참조.
- YAR058~060은 마감 범위 제한: 명백한 회귀와 진행 차단/저장 손상 우선; YAR060 출시 후보 목표, 실제 검증 결과에 따라 승인. 신규 기능 동결.
