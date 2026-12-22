# YAR49 적용 및 복원
- 기준: HOMEBOUND_YAR48_v0.0.48-beta1_01_FULL.zip. 전체판을 새 폴더에 전체 압축 해제한 뒤 START_GAME.bat 또는 index.html을 Chrome/Edge에서 실행. 이전 폴더는 그대로 보관. Python/Blender는 일반 플레이에 필요 없음.
- PATCH는 YAR48 FULL 복사본에 상대 경로 그대로 덮어쓴다. 삭제 파일 없음. PATCH_MANIFEST.json은 기록용. 다른 기준판에 직접 적용 금지. 원복은 YAR48 원본 폴더로 실행. 저장 키 v49 분리; v48 원본 보존, 역호환 보장 없음. 새 file:// 폴더는 브라우저 저장소 분리 가능.
- 재생성 `python tools/generate_story49.py` (Pillow 필요, 설치된 에셋 재료 사용); `python build.py`. 회귀 `node tests/yar49_story.cjs`, 기존 `tests/*.cjs`. 스튜디오 원본 변경 및 Blender 작업 없음.
