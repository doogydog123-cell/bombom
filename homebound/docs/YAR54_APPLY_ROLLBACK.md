# YAR54 적용 및 복원
01_FULL_SPLIT의 PART 01~09 독립 ZIP을 새 빈 폴더 한 곳에 모두 압축 해제(결합 도구 불필요). START_GAME.bat 또는 index.html. 분할 설치안내의 SHA256 확인.
02 PATCH는 YAR53 v0.0.53-beta1 복제본에 상대 경로 그대로 덮어쓰기. PATCH_MANIFEST.json은 확인용. 삭제 파일 없음. 이전 폴더/세이브 보존. YAR54 별도 저장 키, v53 읽기 지원. 새 경로에서는 기존 쉼터 세이브 JSON 내보내기 후 가져오기.
상단 게임 연출 보통/약하게/끄기 + 효과음 체크. CH1 싱글 쿼터뷰. 기존 시점/2인/다른 챕터는 새 효과 미적용. Node tests/*.cjs 개별 실행. python build.py.
