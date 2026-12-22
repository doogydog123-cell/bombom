# CH1 통합 개발 기준 v2.14
기획 v2.13 및 이전 확정 사항 보존. 이번 변경은 YAR51 복원·저장·UI 안정화와 Drive 운영 규칙. 신규 콘텐츠나 기존 맵 동선 변경 없음.

# HOMEBOUND Google Drive 고정 관리 규칙
- HOMEBOUND/[source]: AS3 원본 9개 보관. FULL Windows, GAME_RUNTIME_CH1, SOURCE_MASTERS, PATCH_FROM_AS2.3, YAR45_QUARTER_SANDBOX, QA_AND_HANDOFF, GAME_INTEGRATION.md, DELIVERY.json, SHA256SUMS.txt.
- HOMEBOUND/[YAR{차수}차_YYYYMMDD_HHmm]: 매 업로드 새 폴더 생성, KST. 01 FULL, 02 직전 PATCH, 03 누적 기획, 04 인수인계, 필요한 05+ 추가본. 비공개, 폴더/개별 링크, 성공/누락/가능한 해시 검증, 기존 원본 삭제·덮어쓰기 금지.
- 새 대화: 최신 실제 YAR 차수 및 수정판, 버전/파일 존재 확인. source 필요 시 참조, 대용량 파일 접근 불가 시 필요한 파일만 요청. source 변경 시 이전본 보존.
- Blender가 필요하면 사용자에게 반드시 사전 고지하고 모델/버전/스크립트/실행 절차/출력/반환 파일/검수 기준을 제공. 스튜디오 자체 수정 및 에셋 제작 병행 가능. 이번 작업 Blender/Studio 변경 없음.
- 신규 폴더 생성과 파일 업로드 성공은 별도 검증한다. 업로드 실패 시 실제 상태를 명시한다.

# 다음 대왕 YAR52 인수인계
기준 YAR51 v0.0.51-beta1, 기획 v2.14, AS3 RC3. CH1 공통 시스템 완성 후 CH2 재사용. 필수 루트 30~40분, 7개 메인 에피소드 및 휴식/선택 탐색/대화/원화/저장, 평가 보류. YAR51은 저장·복구·UI 코드 안정화. 외부 QA 보고서 미수신, 실제 브라우저 완주 미검증. 실제 사용자의 QA 보고서/세이브/스크린샷/QA JSON을 받아 진행 차단과 재미/그래픽/조작/밸런스를 재현 후 일괄 수정. 고품질 반실사 원화와 맵 소품/조명/웅덩이/FX/실청음 보강은 미완. 실측 없이 밸런스 무작정 변경 금지. 새 챕터 개발/등급은 승인 이후. 코덱스/Work QA 금지. Blender 사용자 협조 사전 요청, 스튜디오 원본 보존. 매 차수 4종 배포, 필요 시 05 외부 AI 요청 MD 및 Studio 06/07. Drive 규칙 준수. 전체 플레이 검증하지 않은 항목 PASS 금지.
