# 원랜디 R 3D v0.9.25 — GitHub Pages 배포용

기존 v0.9.25에서 게임 코드와 내장 리소스를 분리했습니다. 게임 규칙과 버전은 동일합니다.

## GitHub Pages
1. 이 ZIP을 압축 해제합니다.
2. index.html, game.js, assets/ 폴더, .nojekyll을 저장소 루트에 올립니다. ZIP 자체는 올리지 않습니다.
3. Settings → Pages → Build and deployment → Source: Deploy from a branch → main / (root) → Save.
4. Pages에 표시되는 배포 주소를 엽니다.

assets 폴더의 구조와 파일명은 변경하지 마세요. 다음 게임 패치에서 동일 리소스라면 game.js 및 index.html 또는 data.js만 교체하면 됩니다.

로컬 테스트: 이 폴더에서 `python -m http.server 8000` 실행 후 http://localhost:8000/ 접속. 기존 로컬 HTML의 브라우저 저장 데이터는 웹 주소에 자동 이전되지 않으므로 게임 내 저장 파일 내보내기/불러오기를 사용하세요.

공개 게시 전 원본 캐릭터, 모델, 이미지 및 음악의 사용·배포 권한을 확인하세요.
