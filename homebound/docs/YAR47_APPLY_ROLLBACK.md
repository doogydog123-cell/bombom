# 적용·복원
- FULL을 새 폴더에 전부 압축 해제 → START_GAME.bat 또는 index.html. 처음 로딩 시 RC3 메타데이터/이미지 준비가 필요. 기존 시점 선택 가능. 실제 환경에서 실행 확인 권장.
- PATCH 기준은 **YAR46 v0.0.46-beta1 PLANv2.9 FULL**. 해당 원본 복사 폴더에 같은 상대 경로로 덮어쓰기. 삭제 대상 없음. YAR45 또는 기획 갱신 전 YAR46에 적용하지 말 것(기획 문서 차이). PATCH_MANIFEST.json은 기록용이며 게임 실행에 불필요.
- 롤백: YAR46 원본 폴더/ZIP으로 복원. v47은 새 저장 키 `homebound-story-v47`/`homebound-system-v47`, 이전 키 유지. 역호환 보장 없음. file:// 경로별 저장소 격리로 새 폴더에서 이전 저장이 안 보일 수 있음. 새 챕터 1 시작 권장.
- Node QA: `node tests/yar47_episode.cjs`; 전체 `tests/*.cjs`. `python build.py` 재생성. 실브라우저 QA는 별도.
