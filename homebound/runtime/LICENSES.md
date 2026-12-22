# HOMEBOUND AS3 RC2 출처

- 프로젝트명, 게임·스토리·기획 및 사용자 제공 모델은 기존 권리자에게 귀속됩니다. 외부 배포 권한을 별도로 부여하지 않습니다. 기존 AS2.3 예제와 자체 제작 CC0 표기는 FULL의 docs/06_라이선스.md, 각 asset.json이 기준입니다. AS3 전체가 CC0라는 의미는 없습니다.
- 새 Courier의 얼굴 베이스와 눈·눈썹·피부는 로컬 MPFB 2.0.18과 MakeHuman Community 시스템 자산 CC0 자료를 사용했습니다. 기본 메시 중 머리 추출, 연령·체형 혼합, 표면 재질 재구성, 의상·손·신발·장비 등은 작업용 Blender 소스에서 생성했습니다. 시스템 팩의 young_asian_male, low-poly eyes, eyebrow003 자료에 2020년 9월 CC0 공개 표기를 확인했습니다. 원본 표기에 Data Collection AB, Joel Palmius, Jonas Hauquier 등 MakeHuman 기여자가 포함됩니다. [시스템 팩](https://static.makehumancommunity.org/assets/assetpacks/makehuman_system_assets.html)과 [MPFB](https://extensions.blender.org/add-ons/mpfb/) 및 [CC0](https://creativecommons.org/publicdomain/zero/1.0/)를 참고하세요.
- C19 형상은 이전 Courier 작업 스크립트에서, 배트·권총·샷건·SMG·저격총·수류탄은 AS2.3 YAR34 examples 원본에서 가져와 새 부품 행렬에 연결했습니다. FX 39종은 YAR45 assets/combat/fx와 expansion34/fx입니다. 인벤토리 이미지는 기존 assets/items22_ui.json, inventory_icons.json, expansion34를 우선하며, 추가 도식 아이콘은 이번 프로젝트의 임시 그림입니다. UI 글꼴은 시스템 설치 글꼴을 참조합니다.
- Blender 5.3.1와 Windows .NET, Python, Pillow, NumPy, Node.js, Playwright, Chrome을 사용했습니다. 설치 파일, 외부 유료 자산, 외부 모션, Mixamo, Poly Haven, ambientCG, 생성 API, 참고 게임 스크린샷을 런타임에 포함하지 않았습니다. Blender는 별도 설치입니다. 자체 소스와 게임 파생 자산의 사용 범위는 HOMEBOUND 내부 제작 및 인수인계입니다.

- Interior.blend, 가구 23종과 재질, 바닥 무늬 및 벽 마감과 산성 장판 표시는 이번 HOMEBOUND용 절차적 작업물입니다. 외부 모델이나 유료 텍스처를 사용하지 않았습니다. 기존 YAR45의 Legacy.html 파생 진입점과 원본 스크립트는 게임의 권리와 배포 조건을 따릅니다.

- RC3의 District.blend와 환경 12종, 감염체 장식 메시, 렌더·가림 코드는 프로젝트 전용 신규 작업입니다. quarter-combat.js는 사용자가 제공한 YAR45 src/sim/combat.js의 파생본입니다. 원본과 동일한 내부 사용 및 인수인계 범위로 취급하세요.
