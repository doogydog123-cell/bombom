# P0-01
실배포 index SHA256 70783e6f360989cc9fdd2ed30d87d8f8437e212209e7ca765a4da1eeb1c7de92, 복원한 YAR66 index와 일치. 실제 src/main.js:75:2114 오류는 catch에서도 이미 삭제된 loadStatus66에 접근한 결과. 최초 삭제는 sprites.js의 progress=loading 및 progress.textContent. 수정: progress=loadStatus66, 실패 플래그, build.py 전역 오류 문구 대상 변경, 단계별 catch null guard. 재검증은 배포 후 필수.
