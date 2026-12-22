# YAR57 적용 및 복원
01_FULL_SPLIT PART01~09 독립 ZIP을 동일한 빈 폴더에 각각 압축 해제, START_GAME.bat 또는 index.html 실행. 단일 FULL 미제공.
02 PATCH는 YAR56 v0.0.56-beta1 복사본에만 동일 상대 경로로 덮어쓴다. PATCH_MANIFEST.json은 검사용이며 게임 내부 파일이 아님. 삭제 파일 없음.
v57은 별도 저장 키. YAR56 및 이전 세이브는 내보내기/가져오기 권장. 롤백은 보관한 YAR56 폴더와 YAR56 당시 저장을 사용. v57 저장의 역호환 보장 없음.
`python build.py`, `node tests/yar57_portraits.cjs`, 기존 tests/*.cjs. 실플레이 QA는 코드 수정/Codex/Work 금지. Blender 추가 실행 불필요.
