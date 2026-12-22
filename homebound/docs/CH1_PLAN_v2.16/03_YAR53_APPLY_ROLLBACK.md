# YAR53 적용 및 롤백
01_FULL_SPLIT 내 모든 독립 PART ZIP을 같은 새 빈 폴더에 해제한 뒤 START_GAME.bat 또는 index.html 실행. 설치 안내와 SHA256 확인. 단일 FULL 제공 없음.
PATCH는 YAR52 v0.0.52-beta1 복사본에 상대 경로 그대로 덮어쓰기. PATCH_MANIFEST.json은 확인용; 삭제 파일 없음. 원본 폴더/세이브 보존. v53 저장 키 분리, v52 읽기 지원. 폴더 경로가 바뀌면 기존 쉼터에서 JSON 내보내기 후 새 버전 가져오기. 롤백 시 이전 v52 폴더/원본 세이브 사용.
상단 '타격 연출' 보통/약하게/끄기, '효과음' 체크. CH1 싱글 쿼터뷰만 지원. 기존 시점/2P는 기존 표현 유지.
Node tests/*.cjs 개별 실행. python build.py로 index 재생성.
