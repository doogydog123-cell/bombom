# YAR50 적용·복원
기준 HOMEBOUND_YAR49_v0.0.49-beta1_01_FULL.zip. FULL은 새 폴더 전체 압축 해제 후 START_GAME.bat 또는 index.html을 Chrome/Edge에서 실행. 기존 폴더/세이브 백업. PATCH는 YAR49 FULL 복사본에 상대 경로 그대로 덮어쓰기; 삭제 파일 없음. PATCH_MANIFEST.json은 검증용 기록. 원복은 기존 YAR49 원본 실행. v50 세이브 역호환 미보장. file:// 폴더 이동으로 저장소가 달라질 수 있다. YAR50부터 안전 쉼터에서 `세이브 내보내기`로 JSON 별도 보관, 새 폴더 `세이브 가져오기`로 검증 후 복원. 가져오기만으로 기존 브라우저 저장은 바뀌지 않음. 이전 v49 저장은 동일 저장소에서 정상 데이터일 경우 읽을 수 있으나 다른 폴더 저장소를 자동 탐색할 수는 없음. 백업 복원 또는 구버전 복원 후 정상 쉼터에서 수동 저장 권장. 오류 발생 시 저장 원본 삭제 금지.

개발 재생성: `python build.py`; QA: `node tests/yar50_quality.cjs` 및 전체 tests/*.cjs. 사용자 Blender 실행 없음. 기존 스튜디오 9개 보존. 정식 원화와 전체 실플레이 승인 전 챕터 2 신규 콘텐츠 개발 보류.
