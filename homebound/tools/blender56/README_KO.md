# YAR56 Blender 사용자 작업팩 — 9인 얼굴 근접 렌더
1. 기존 `HOMEBOUND_AS3_03_SOURCE_MASTERS.zip` (RC3, 이전에 `(1)`로 제공한 버전)을 새 폴더에 압축 해제. `AS3/rig/Field.blend`, `AS3/source/pose.py`가 존재해야 합니다. 이미 해제했다면 재해제 불필요.
2. 이 작업팩을 별도 폴더에 압축 해제하고 `RUN_YAR56_PORTRAITS.bat` 더블클릭.
3. AS3 폴더의 전체 경로 입력(예: `D:\HOMEBOUND\SOURCE\AS3`). Blender가 PATH에 없으면 설치된 `blender.exe` 전체 경로 입력. 원본 .blend를 저장하지 않습니다.
4. 성공 후 작업팩 내부 `OUTPUT/YAR56_BLENDER_PORTRAITS_RETURN.zip`만 보내주세요. 실패 시 `OUTPUT/render.log`만 보내주세요. CPU Cycles 사용, 기존 9인 중립 렌더; 실 렌더 시간은 PC에 따라 다름.
5. 정면/준정면 근접 렌더의 얼굴, 색상, 눈/의상/프레이밍 일치 확인이 목적. 현재 RC3는 독립적인 5표정 리그가 검증되지 않았으므로 중립 외 표정을 만들어냈다고 하지 않습니다. 45표정 최종화는 이 반환본 확인 후 작업합니다.
검증: Python 문법 검사만 완료. 이 환경에 Blender가 없어 실제 렌더는 미검증. 기존 Studio 파일의 변경 및 게임 파일 덮어쓰기 불필요. 원본 Field.blend의 외부 텍스처 참조 누락 시 로그/렌더 확인 필요.
