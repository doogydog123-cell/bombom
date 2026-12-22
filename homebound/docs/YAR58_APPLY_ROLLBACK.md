# YAR58 적용 및 복원
01_FULL_SPLIT의 독립 ZIP 9개를 동일한 빈 폴더에 모두 압축 해제 후 START_GAME.bat 또는 index.html 실행. 결합 프로그램 불필요. 기존 폴더/저장 백업. 02 PATCH는 YAR57 v0.0.57-beta1 복사본에 같은 상대 경로로 덮어쓰기. PATCH_MANIFEST.json은 검사용. 삭제 파일 없음.
v58 별도 저장 키, 이전 저장은 내보내기/가져오기 권장. 롤백은 YAR57 원본 폴더와 당시 저장. v58→v57 역호환 미보장.
`python build.py`, `node tests/yar58_storyart.cjs`, 기존 tests/*.cjs. 실플레이 QA는 코드 수정/Codex/Work 금지. 추가 Blender 없음.
