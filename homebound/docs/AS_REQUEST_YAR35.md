# HOMEBOUND Asset Studio — YAR35 총기 동작 보완 요청
기준: AS2.3 YAR34 전투 확장팩. 기존 모델, 아틀라스, JSON 계약을 그대로 유지하고 필요한 동작만 추가. 그래픽 전체 리메이크는 이번 범위에서 제외.
## 목표
샷건의 단발 발사 후 펌프 작동과 한 발씩 장전, 저격총의 발사 후 볼트 작동을 실제 게임 타임라인과 연결할 수 있도록 한다. 현재 Fire/Reload 및 CrouchFire/CrouchReload에는 일반 발사, 탄창 제거·삽입 이벤트만 있으며 전용 동작은 없다.
## 필요한 에셋
- courier_shotgun: Pump, ShellInsert, ReloadStart, ReloadEnd 및 CrouchPump, CrouchShellInsert 등 대응 저자세 동작. 펌프 후 탄피 배출, 산탄 삽입의 실제 접촉 위치를 이벤트와 소켓으로 제공. 기존 Reload는 호환을 위해 유지.
- courier_sniper: Bolt, CrouchBolt. 발사 후 볼트 후퇴·탄피 배출·전진·조준 복귀 동작을 분리.
- 각 총기 Fire/CrouchFire의 발사 프레임에서 총구와 breech, eject, gripR/L 좌표가 실제 그림과 일치해야 한다. 서 있는 동작과 이동 중 상하체 분리, 앉은 자세의 8방향 모두 확인.
- event: fire, pump/bolt, eject, shellInsert, magOut, magazine, ready. 프레임 번호와 FPS, 소켓 좌표 명시. 게임은 피해·재고를 자체 관리하므로 에셋이 직접 발사/장전을 실행하지 않음.
## 게임 타이밍(베타, 조정 가능)
샷건 발사→펌프 배출 약 0.35초→다음 발사 약 0.85초, 산탄 한 발 약 0.72초. 저격총 발사→볼트 배출 약 0.48초→다음 발사 약 1.20초. 재장전은 실제 삽입 이벤트에 맞춰 동기화할 수 있게 클립 이벤트 제공.
## 결과물
기존 AS2.3 YAR34 기준 추가/변경 파일 전용 ZIP, game용 WebP 아틀라스와 metadata/manifest, 원본 작업 파일, QA 결과, 연동 가이드. ZIP의 모든 파일 SHA-256과 중앙 디렉터리 무결성 검증. FULL이 너무 크면 게임용 runtime ZIP 별도 제공. 프레임 누락·8방향·파지·총구·피벗·이벤트 검증. 이번에 추가하지 못한 동작은 완료 표시하지 말 것.
