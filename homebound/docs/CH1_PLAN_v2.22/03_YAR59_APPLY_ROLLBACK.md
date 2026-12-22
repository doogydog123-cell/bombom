# YAR59 적용·복원
01_FULL_SPLIT의 독립 ZIP 9개를 동일한 빈 폴더에 모두 해제 후 START_GAME.bat 또는 index.html 실행. 결합 프로그램 불필요. 02 PATCH는 YAR58 v0.0.58-beta1 복제 폴더에 덮어쓰기. 원본 및 기존 저장 별도 백업. PATCH_MANIFEST.json은 검사용, 삭제 파일 없음. v59 별도 저장키 및 v58 가져오기 지원. 롤백은 원본 YAR58과 당시 저장. v59→v58 역호환 미보장. `python build.py`, `node tests/yar59_itemart.cjs`, 기존 tests/*.cjs. 실제 독립 QA는 코드 수정/Codex/Work 금지. 추가 Blender 없음.
