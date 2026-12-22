# 14. 데이터 구조 · 코드 구조

## 폴더 구조 (안)
```
homebound/
├─ index.html                 # 진입점 (Phaser CDN 로드)
├─ src/
│  ├─ main.js                 # Phaser 설정, 씬 등록
│  ├─ core/                   # 엔진 독립 유틸
│  │   ├─ rng.js              # 시드 랜덤 (mulberry32)
│  │   ├─ input.js            # 입력 → 행동 추상화, 플레이어별 장치 매핑
│  │   ├─ events.js           # 이벤트 버스
│  │   └─ save.js             # IndexedDB 저장/불러오기
│  ├─ sim/                    # 순수 게임 로직 (Phaser 미사용)
│  │   ├─ world.js            # 월드 상태, 고정 스텝 업데이트
│  │   ├─ entities/           # player, zombie, companion, projectile, throwable, pickup
│  │   ├─ combat.js           # 피해 계산, 치명타, 상태이상, 넉백
│  │   ├─ weapons.js          # kind별 동작 (gun, shotgun, flame, launcher, melee …)
│  │   ├─ ai/                 # 좀비 AI, 동료 AI, 보스 패턴, 디렉터
│  │   ├─ nav.js              # 플로우 필드 (다중 소스 BFS), 공간 해시
│  │   ├─ gen/                # 거리 생성, 건물 생성(BSP), 방 이벤트, 드롭 굴림
│  │   ├─ inventory.js        # 격자·무게·페널티
│  │   ├─ stats.js            # 능력치·파생 수치
│  │   ├─ quests.js           # 퀘스트·분기 플래그
│  │   └─ time.js             # 시간대·날씨 보정
│  ├─ view/                   # Phaser 표현 계층
│  │   ├─ scenes/             # Boot, Title, CharCreate, Street, Building, Safehouse, HUD, Ending
│  │   ├─ render/             # 타일맵·오토타일, Y정렬, 캐릭터 레이어 합성, 이펙트
│  │   ├─ lighting.js         # 어둠 RenderTexture, 광원, 글로우
│  │   ├─ decals.js           # 바닥 얼룩 굽기
│  │   └─ ui/                 # 인벤토리, 지도, 대화창, 상점, 도감
│  └─ audio/                  # 사운드 매니저, 동적 음악
├─ data/                      # ★ 콘텐츠는 전부 여기 (코드 수정 없이 추가)
│  ├─ weapons.json
│  ├─ armor.json
│  ├─ items.json              # 소모품, 탄약, 퀘스트템
│  ├─ affixes.json            # 랜덤 옵션 풀
│  ├─ enemies.json
│  ├─ elites.json
│  ├─ bosses.json
│  ├─ loot_tables.json        # 방 종류·가구별 드롭
│  ├─ buildings.json          # 건물 종류 규칙
│  ├─ rooms.json              # 방 종류·가구 템플릿
│  ├─ room_events.json
│  ├─ chapters.json           # 챕터 규칙·성장 곡선
│  ├─ timeofday.json
│  ├─ stats.json              # 능력치·훈련 비용
│  ├─ upgrades.json           # 정비소 업그레이드
│  ├─ survivors.json          # 생존자 템플릿·성향·단서
│  ├─ quests.json             # 메인·서브
│  ├─ dialogue/               # 대사 (ko)
│  ├─ endings.json
│  └─ cosmetics.json
└─ assets/                    # sprites(atlas), tiles, sfx, music
```
> 초기(M0~M1)는 단일 HTML 파일 안에 같은 구조를 섹션으로 나눠 작성하고, 커지면 파일로 분리한다.

## JSON 스키마 예시

### weapons.json
```json
{
  "rifle_ak": {
    "name": "돌격소총",
    "kind": "gun",
    "slot": "ranged",
    "damage": 13, "fireRate": 9, "spread": 0.06, "projectileSpeed": 780,
    "magazine": 30, "reloadTime": 1.8, "ammoType": "rifle",
    "pierce": 0, "knockback": 90, "noise": 520,
    "weight": 3.6, "gridSize": [4, 2],
    "price": 350,
    "sprite": "w_rifle_ak", "sfx": { "fire": "sfx_ak", "reload": "sfx_reload_rifle" },
    "upgrades": ["damage", "fireRate", "magazine", "reload"],
    "modSlots": 2
  }
}
```

### enemies.json
```json
{
  "walker": {
    "name": "워커", "hp": 28, "speed": 70, "radius": 11,
    "attack": { "type": "melee", "damage": 10, "cooldown": 0.8, "range": 18 },
    "armor": { "front": 0, "back": 0 },
    "senses": { "sight": 380, "hearingMul": 1.0 },
    "gold": 8, "dropTable": "zombie_common",
    "traits": [], "onDeath": null,
    "sprite": "z_walker", "minChapter": 1
  },
  "shield_zombie": {
    "name": "방패 좀비", "hp": 60, "speed": 60, "radius": 13,
    "attack": { "type": "melee", "damage": 16, "cooldown": 1.2, "range": 22 },
    "armor": { "front": 0.95, "back": 0 },
    "gold": 18, "minChapter": 4, "traits": ["turnSlow"]
  }
}
```

### loot_tables.json
```json
{
  "kitchen_drawer": {
    "rolls": [1, 2],
    "entries": [
      { "item": "canned_food", "w": 30 },
      { "item": "rotten_food", "w": 20 },
      { "item": "knife", "w": 10, "rarityBonus": 0 },
      { "item": "nothing", "w": 25 },
      { "item": "gold", "w": 15, "amount": [5, 20] }
    ],
    "floorBonus": 0.04
  }
}
```

### survivors.json (성향)
```json
{
  "mechanic_jin": {
    "name": "진", "role": "mechanic",
    "hiddenTrait": { "traitor": 0.15, "burden": 0.15, "ally": 0.4, "normal": 0.25, "infected": 0.05 },
    "clues": { "traitor": ["eyes_bag", "lies_about_past"], "infected": ["bandage_arm"] },
    "unlocks": ["workbench_mod"], "laterEvents": ["ch5_open_gate"]
  }
}
```

## 아이템 인스턴스 (등급·옵션)
```json
{ "base": "rifle_ak", "rarity": "rare",
  "affixes": [ { "id": "crit_chance", "v": 0.06 }, { "id": "ignite", "v": 0.15 } ],
  "upg": { "damage": 2, "fireRate": 1 }, "mods": ["silencer"], "durability": null }
```

## 저장 구조 (IndexedDB)
- `run`: 시드, 현재 챕터, 거리/건물 상태(생성된 건물 시드 + 변경 사항 diff), 플레이어 인벤토리·장비·능력치, 동료, 퀘스트 플래그, 선택 기록, 시간대
- `meta`: 엔딩 도감, 도감, 코스튬 해금, 회차 수, 설정
- 자동 저장: 안전 가옥 진입 시, 건물 출입 시(가벼운 체크포인트)
- 하드코어: 사망 시 run 삭제
- 버전 필드 포함 (구버전 세이브 변환)

## 디버그 도구
- `~` 콘솔: 시드 지정, 적 소환, 아이템 지급, 무적, 챕터 이동, 시간대 변경
- 오버레이: FPS, 엔티티 수, 플로우 필드 시각화, 소음 반경, 광원 수
- 밸런스 로그: 챕터별 사망 위치·사용 무기·획득 금액 (로컬 기록)
