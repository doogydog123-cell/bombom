# HOMEBOUND Google Drive 고정 관리 규칙
- HOMEBOUND/[source]: AS3 원본 9개 보관. FULL Windows, GAME_RUNTIME_CH1, SOURCE_MASTERS, PATCH_FROM_AS2.3, YAR45_QUARTER_SANDBOX, QA_AND_HANDOFF, GAME_INTEGRATION.md, DELIVERY.json, SHA256SUMS.txt.
- HOMEBOUND/[YAR{차수}차_YYYYMMDD_HHmm]: 매 업로드 새 폴더 생성, KST. 01 FULL, 02 직전 PATCH, 03 누적 기획, 04 인수인계, 필요한 05+ 추가본. 비공개, 폴더/개별 링크, 성공/누락/가능한 해시 검증, 기존 원본 삭제·덮어쓰기 금지.
- 새 대화: 최신 실제 YAR 차수 및 수정판, 버전/파일 존재 확인. source 필요 시 참조, 대용량 파일 접근 불가 시 필요한 파일만 요청. source 변경 시 이전본 보존.
- Blender가 필요하면 사용자에게 반드시 사전 고지하고 모델/버전/스크립트/실행 절차/출력/반환 파일/검수 기준을 제공. 스튜디오 자체 수정 및 에셋 제작 병행 가능. 이번 YAR53 Blender/Studio 변경 없음.
- 신규 폴더 생성과 파일 업로드 성공은 별도 검증한다. 업로드 실패 시 실제 상태를 명시한다.

## YAR52 추가 확정
- 단일 FULL ZIP 제공 생략. 01_FULL_SPLIT 하위 폴더의 독립 ZIP 전부를 동일한 빈 게임 폴더에 압축 해제. 각 파일 링크와 설치/해시 안내를 제공. 결합 프로그램 불필요.
- YAR53 신규 폴더 [YAR53차_20261221_2102] 생성. 후속 차수는 새 KST 폴더.
- Drive 실제 폴더명 source 또는 [source] 확인 후 사용. 기존 폴더 이름 및 원본은 임의 변경 금지.

## YAR54
- [YAR54차_20261221_2114] 생성. 결과물은 이 폴더에 저장. 기존 source 폴더와 AS3 원본 유지. 단일 FULL 미제공.

## YAR55
- [YAR55차_20261221_2135] 생성. 해당 폴더에 저장. 분할판만 제공, 기존 원본 유지.

## YAR56
- [YAR56차_20261221_2152] 신규 폴더. 독립 분할 ZIP + 패치 + 전체 기획 + 인수인계 + 05 Blender 작업팩. 원본 source 보존. 단일 FULL 미제공.

## YAR57
- [YAR57차_20261221_2229] 신규 폴더. 분할판, 패치, 누적 기획, 인수인계, 외부 AI 프롬프트 별도 파일. 기존 source/AS3 원본 변경 없음.
- 대화/스토리/아이템/UI는 생성 2D 일러스트, 월드 및 VFX는 2.5D/실시간 사실적 방식. 추가 Blender 사용자 작업 없음.

## YAR58
- [YAR58차_20261221_2250] 신규 폴더. 9개 독립 분할 ZIP, 직전 패치, 누적 기획, 인수인계, 외부 AI 프롬프트. AS3 원본 보존. 추가 Blender 사용자 작업 없음.
