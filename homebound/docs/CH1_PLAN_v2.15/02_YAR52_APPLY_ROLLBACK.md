# YAR52 적용 및 복원
01_FULL_SPLIT 내 모든 PART ZIP을 같은 **새 빈 폴더**에 풀고 START_GAME.bat 또는 index.html 실행. PART마다 독립 ZIP이므로 합치기 프로그램 불필요. 설치안내의 SHA256/파일 수 확인. 다운로드 경로의 중첩 폴더를 만들지 않도록 주의.
PATCH는 YAR51 v0.0.51-beta1 복제 폴더에 동일 상대경로 덮어쓰기(PATCH_MANIFEST.json은 확인용). 삭제 파일 없음. 이전 폴더와 세이브 JSON 원본 보존. 저장 키 v52 분리, v51 읽기 지원. 새 경로에서 저장이 안 보이면 v51 쉼터에서 JSON 내보내기 후 v52 가져오기. 역호환 보장 없음. 복원은 기존 v51 폴더와 원래 저장으로 실행.
Node tests/*.cjs 개별 실행. `python build.py`로 index 재생성. `python tools/generate_materials52.py`는 Pillow/numpy 필요(게임 실행에는 불필요).
