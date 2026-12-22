# YAR48 적용 / 복원
- 기준 YAR47 v0.0.47-beta1 FULL → YAR48 v0.0.48-beta1. FULL ZIP을 새 폴더에 모두 해제하고 START_GAME.bat 또는 index.html 실행. 사용자 PC 최신 Chrome/Edge 권장. 로딩 실패 시 허용된 기존 로컬 서버/배포 방식 및 기존 시점 선택. 이전 전체판 보존.
- PATCH는 YAR47 FULL 복사본에 상대 경로 그대로 덮어쓴다. 파일 삭제 대상 없음. PATCH_MANIFEST.json은 적용 기록이며 실행에 필요 없음. YAR46 이하에 바로 적용 금지. 롤백은 YAR47 원본 폴더 사용. 게임 소스와 RC3 에셋 원본 별도 보존.
- 저장: homebound-story-v48 / homebound-system-v48. 이전 v47/v46 저장 불러오기 경로 유지, v47 원본 저장 키 덮어쓰기 없음. file://에서 새 폴더로 이동 시 브라우저 저장소 분리 가능. 역호환 보장 없음. 신규 그래픽 및 전체 1챕터 QA는 새 스토리 시작 권장.
- 테스트: `node tests/yar48_environment.cjs`, 전체 `tests/*.cjs`; `python build.py` 실행 HTML 재생성. 소품 재생성 `python tools/generate_props48.py` (Pillow 필요). 신규 이미지 이미 포함, 일반 플레이에는 Python/Blender 불필요.
