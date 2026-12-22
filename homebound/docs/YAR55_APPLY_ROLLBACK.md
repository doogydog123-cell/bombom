# YAR55 적용 및 복원
01_FULL_SPLIT PART 01~09 독립 ZIP을 같은 빈 게임 폴더에 모두 풀고 START_GAME.bat 또는 index.html 실행. 결합 프로그램 불필요. 분할 설치 안내 SHA256 확인.
02 PATCH는 YAR54 v0.0.54-beta1 복제본에만 동일 상대경로로 덮어쓰기. PATCH_MANIFEST.json은 검사용. 삭제 없음. 기존 폴더/세이브 원본 보존.
v55 별도 저장 키, v54 데이터 읽기 지원. 새 폴더에서는 기존 세이브 JSON 내보내기/가져오기. 롤백은 보관한 YAR54 원본과 당시 저장 사용, v55→v54 역호환 보장하지 않음.
상단 게임 연출 보통/약하게/끄기, 효과음 체크. CH1 싱글 쿼터뷰. 기존 시점/2인/후속 챕터는 신규 연출 제외. `python build.py`, `node tests/yar55_environment_juice.cjs` 및 모든 tests/*.cjs.
