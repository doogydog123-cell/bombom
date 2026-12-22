# HOMEBOUND 3.0 RC3 · YAR45 쿼터뷰 연동

## 실행과 적용 위치

05를 빈 폴더에 풀고 Quarter.html을 로컬 Chrome으로 여세요. AS3 쿼터뷰는 회전 45°, 하향 35°입니다. 시험 장비 지급 후 1~6으로 무기를 바꿉니다. WASD로 이동하고 우클릭으로 조준하고 좌클릭으로 발사합니다. G를 누른 뒤 놓으면 투척합니다. R은 장전, Ctrl은 앉기, 휠은 확대입니다. 소켓 · 충돌에서 발과 총구를 확인합니다. 감염체 시험과 장면 직행은 검수 세션을 새로 만듭니다. 캠프는 정적 장면입니다. 단독 실행은 05, 스튜디오 포함 실행은 01의 AS3/test/Quarter.html입니다.

RC3는 0.0.45-beta1 입력에 고정했습니다. 05 안의 원본 index.html과 src 트리는 변경하지 않았습니다. 화면 상단 모드 버튼으로 같은 월드에서 구판을 대조할 수 있습니다. 이미 발사된 탄환은 생성 당시의 판정을 유지하므로 모드를 바꾸고 초기화한 뒤 비교하세요. 별도 Legacy.html은 mapCanvas43 제거 문제를 우회합니다. 검수용 Quarter는 본편 저장을 호출하지 않습니다. 기존 저장을 사용하는 Legacy는 별도 브라우저 프로필에서 시험하세요.

## 복제본에 넣기

1. 02의 runtime 폴더를 복제 게임 루트로 복사합니다. 05에 있는 Quarter.html을 함께 두면 같은 테스트를 재현할 수 있습니다. 02 단독에는 게임 엔진이 없습니다.
2. 직접 조립할 경우 YAR45 원래 로드 순서에서 src/sim/combat.js 위치에 runtime/quarter-combat.js를 한 번만 로드합니다. 두 구현을 함께 등록하면 안 됩니다. 다른 시뮬레이션과 원본 에셋 로더는 유지합니다. 원래 main.js 위치에 runtime 아래 catalog.js → space.js → modules.js → furniture.js → dress.js → motion.js → bridge.js → ballistics.js → visibility.js → lab.js 순서로 연결합니다. lab.js는 검수용 입력과 루프이며 본편 루프로 교체할 때는 아래 계약을 사용합니다. 루트가 다르면 catalog.js 로드 전에 window.HB3_PATH에 끝 슬래시까지 지정하세요.
3. 01의 AS3를 별도로 복제하고 그 폴더에서 python source/link_yar45.py test 를 실행하면 분리된 전투 스크립트가 runtime에 재생성됩니다. 원본의 변경 지점 개수가 다르면 중단합니다. 생성본 첫 줄의 SHA-256을 확인하세요. 다른 게임 버전은 별도 회귀가 필요합니다.
4. HB.Art.load 이후 필수 소켓과 페이지가 준비된 월드만 HBQ.bindWorld(world,true)로 등록합니다. 플레이어 객체 교체 시 재등록합니다. 프리로드 실패 시 등록을 해제하고 기존 입력과 렌더러를 함께 사용합니다. 구판 복귀는 새로 시작하는 index 또는 Legacy로 가능합니다. has.sprite/1.0, has.movement/1.0, has.fx/2는 변환하지 않습니다.

## 검수 루프 예시

아래 예시는 게임 루프를 소유한 쪽에서 호출합니다. 최초 1회 초기화 후 고정 틱마다 step을 한 번 호출하고 렌더링은 별도로 호출합니다. 마우스는 CSS 배율을 제거한 960×540 좌표입니다.

~~~js
async function prepareQuarter(world) {
  const sights = Object.keys(HB3.actors).filter(k => k.startsWith('sights/'))
  const required = ['legs/courier_unarmed','arms/courier',
    'actors/courier_unarmed', 'actors/courier_bat', ...sights]
  await HBQ.warm(required)
  await Promise.all(sights.map(k => HBQ.load(k.replace('sights/','actors/'))))
  const ready = !HBQ.err.length && required.every(k=>HBQ.data[k])
  HBQ.bindWorld(world,ready)
  return ready
}
function stepQuarter(world,raw,mouse,zoom) {
  const p = world.players[0], m = HBQ.camera(35,p.x,p.y,zoom)
  const [moveX,moveY] = m.move(raw.moveX||0,raw.moveY||0)
  const gun = !HB.storyUnarmed36(p) && !raw.grenade && !p.grenadeHeld &&
    !p.throwPending && (raw.slot||p.slot)!==4
  const [x,y] = m.inv(...mouse)
  const t = gun ? HBQ.aimInput(p,m,mouse,raw.slot) :
    {x,y,a:Math.atan2(y-p.y,x-p.x)}
  world.step([{...raw,moveX,moveY,target:{x:t.x,y:t.y},aim:t.a,
    quarterPointer:gun?{xy:mouse.slice(),zoom}:null}])
}
function drawQuarter(world,ctx,zoom,dt) {
  const p=world.players[0]
  HBQ.dt=Math.min(.1,dt)
  HBQ.draw(ctx,world,HBQ.camera(35,p.x,p.y,zoom),world.tick/60)
}
~~~

## 발사와 피격

- RC2에서 높이 0으로 해석하던 레거시 총구는 대조군으로만 남겼습니다. 모드가 켜진 플레이어의 발사 틱에는 64방향 Aim 또는 CrouchAim을 선택합니다. 선택된 하체의 허리와 상체의 허리 y 차이를 높이로 환산합니다. 월드 원점은 플레이어 XY에 origin3D.muzzle의 XY를 더한 값이고, 높이는 소켓 h + (상체 waistY − 하체 waistY) × 176 / 256 / cos35°입니다.
- HBQ.release가 위치와 두 그림을 고정합니다. p.lastShot, 실제 shots[].origin, 총구 섬광과 트레이서가 같은 시작점을 씁니다. post-move 입력은 이동 이후 총구 높이에서 마우스를 역투영합니다. 청록 점과 선은 표시 소켓과 총열, 연두 원은 HB.pose 총구, 주황 선은 산포 전 중심선, 빨간 네모는 총열 안쪽 벽 접점입니다. 발사 틱 이후 반동과 볼트 동작은 16방향이므로 현재 총구와 과거의 섬광이 떨어질 수 있습니다.
- 플레이어 발에서 총구까지 map.blocks의 AABB를 먼저 검사합니다. 막혀 있으면 접점에 충격 효과를 표시하고 탄환 생성을 차단합니다. 막히지 않으면 같은 구간의 최근접 적을 검사합니다. 일반 비행은 월드 XY에서 e.r 원과 벽의 첫 교점을 사용합니다. 높이는 표시와 발사 원점에 쓰며 적은 수직 원기둥, 벽은 높이 제한 없는 차폐물입니다. 낮은 엄폐물 넘기, 머리 피해, 창문 통과를 구현하지 않았습니다. 전방 근접 적과 벽이 모두 총열 안에 있을 때 벽을 우선합니다. 판정 위치가 달라져 같은 입력의 피격 결과가 구판과 다를 수 있습니다. 피해 수치·펠릿 수·연사 간격·탄약 처리는 원래 게임 규칙입니다.
- 대상이 총구보다 충분히 앞에 있고 조준 범위 안이면 중심선을 대상에 맞춥니다. 총구 바로 뒤를 가리키는 경우 전방 발사를 유지합니다. 산포·반동은 개별 탄환에 적용됩니다. 64방향 아틀라스에서 총열과 중심선의 각도는 연속적으로 일치하지 않습니다. 탄환의 실제 첫 위치와 이후 좌표를 구분해 읽으세요. w.step 직후에는 첫 이동이 끝났을 수 있습니다.
- 수류탄은 5/12초에 상체 throw 소켓을 사용합니다. g.releasePoint가 시작 좌표입니다. 이동 중 충전 예측과 실제 이탈 시점의 손 위치는 달라집니다. 벽 밀착 시 원래 안전 투척 함수가 시작점을 보정할 수 있습니다.
- 06의 flight.json은 발사 시 배열 삽입, 첫 이동, 근접 피해, 차폐, 산탄, 빗나감, 투척을 분리해 기록합니다. bench.json의 legacyDelta는 구판 좌표를 그대로 투영한 음성 대조군입니다.

## 좌표와 자산 계약

플레이어를 따라가는 고정 정사영입니다. 48 논리 px 타일을 유지합니다. Blender +X는 월드 +X, Blender +Y는 월드 -Y입니다. 3.25 Blender 단위를 176 논리 px로 잡았습니다. 256² 소스 pivot [128,184.32]이고 기존 [128,171.52], span 2.92, 표시 프레임 158은 구버전에서만 사용합니다. 카메라 회전 45°, 지면 기준 35°입니다. u=(dx-dy)/√2, v=(dx+dy)/√2, 화면=(480+zoom·u,270+zoom·(v·sin35°-h·cos35°)). 바닥에만 affine을 쓰고 캐릭터는 원점에 한 번만 표시합니다. 화면 벡터는 아래와 같습니다.

|월드|E|SE|S|SW|W|NW|N|NE|
|---|---|---|---|---|---|---|---|---|
|u|.707|0|-.707|-1|-.707|0|.707|1|
|화면 y|.406|.574|.406|0|-.406|-.574|-.406|0|

4. manifest.json의 actors 키는 actors/ID, arms/ID, sights/ID, legs/courier_unarmed입니다. 전체 캐릭터 8방향, 추가 상체 16방향, 공용 하체 8방향입니다. order가 월드 기준이며 한 번만 정수화합니다. 방향과 프레임은 0부터 시작합니다. asset.json의 animations[name].directions[d][i]에 pivotPx, waistPx, sockets, origin3D, zones, events, layer, art가 있습니다. art는 [path,sx,sy,sw,sh,left,top,256,256]입니다. path는 해당 actors 또는 arms, sights, legs 기준 상대경로입니다. 좌상단은 at(foot)+(left-128,top-184.32)×displayFramePx/256×zoom입니다. 쪽 크기는 2048 이하, 무손실 WebP, 투명 여백 3px입니다. clip.js는 원본 JSON의 gzip + Base64 오프라인 로더이며 DecompressionStream이 필요합니다. 어느 한쪽만 고치지 마세요.
5. 시작 슬롯 4라도 HB.storyUnarmed36(p)가 우선입니다. 장비 순서는 1 courier, 2 courier_shotgun, 3 courier_pistol, 4 courier_bat, 5 courier_smg, 6 courier_sniper입니다. 움직임은 시각용 HBQ.phase의 월드 이동 거리와 이동 각도를 사용합니다. 상체는 p.aim과 각 행동의 경과 시간에 따릅니다. 허리 y 차를 맞추고 지원되지 않는 동작, 16 원본 px 초과 차이 또는 미로딩이면 전신으로 대체합니다. 사용자 전신 재출력 시 customFull도 우선합니다. 상체 전용 시트의 발 등 다른 레이어 소켓은 참조 좌표입니다.
7. 초 단위 이벤트는 sp.events의 time, 그림 확인은 frame을 사용합니다. 끝점 ready 이벤트는 마지막 셀에 표시되며 실제 종료 시간에 처리합니다. p.cycleAction은 발사부터 Pump 0.85s/배출 0.35s, Bolt 1.2s/배출 0.48s입니다. 샷건 1발 장전은 0.72s, 반영은 0.72×8/11초입니다. 다른 무기의 탄창도 p.reloadMax와 reloadCommitted를 우선합니다. 권총은 최종 auto=true, 기본 간격 0.29s입니다. throw는 5/12초입니다. 일반 Fire와 Pump 또는 Bolt의 발사 이벤트를 겹쳐 구독하지 마세요. 게임이 탄약·피해·투척·실제 사운드를 소유합니다. 시각 이벤트 구독 예시는 HBQ.events(state,actorId+'/'+action+'/'+sequence,sp,elapsed)입니다. 취소·교체·구르기·피격·사망·재시작마다 새 sequence를 만들고 이전 콜백을 폐기합니다. 루프마다 별도의 토큰을 사용합니다. 스크럽은 상태 변경을 호출하지 않습니다.

8. sprites.js 일반 적의 t×12와 expansion34/bridge.js 별도 시간을 거치지 않고 HBQ.select와 sample을 호출합니다. Idle은 24프레임·6fps, 변형 4초와 짧은 Twitch는 ID별 주기 안에서 선택합니다. 전투 난수 미사용, sleep42 해제 뒤 Wake, 사망 후 마지막 셀 유지입니다. 특수 공격 진입 조건과 중간 보스의 모든 전이는 아직 실전 검증 전입니다. 적 반경은 시트의 참고값보다 실제 e.r가 우선입니다. YAR45 enemy36은 일반 13, 러너 10인 경우가 있으며 신규 기본 12로 덮어쓰지 않습니다.

9. 장면은 manifest.scenes의 19개 storyKey 및 HB.camp36 프리뷰입니다. 각 blocks의 AABB와 id, style, containers, portals를 사용합니다. runtime/modules.js의 HBQ.kind가 기존 블록을 모듈로 매핑합니다. environment.json과 env*.png는 편집·독립 출력용이고 런타임은 같은 절차적 정의로 현재 크기에 맞춰 캐싱합니다. 긴 벽은 약 52px 단위로 나누고 플레이어 또는 현재 대상 앞 구간만 0.26까지 페이드합니다. 창문을 통한 시야 계산, 층간·숨은 방의 완전한 시야 마스크, 모든 NPC 조건, 정비·전기·방어전 전용 표시는 미완입니다. 미발견 구역 노출 여부를 수동 검수하세요. 장판은 실제 w.areas34의 반경·수명에 맞춰 64개 방향으로 벽을 검사합니다. 시각 표현이 판정을 바꾸지 않습니다.

10. 현 QA는 자동화된 개발판입니다. 본편의 전체 입력, 인벤토리 UI, 저장/복원, 멀티, 상호작용 모달, 챕터 전환, 미니맵 노출, 모든 판정·효과 타이밍은 게임 담당자가 프로파일 플래그 뒤에서 다시 검증해야 합니다. 실패 시 모드를 끄고 기존 index.html과 AS2.3 데이터를 사용합니다. 기존 게임 파일의 삭제·변환이나 저장 마이그레이션이 필요 없습니다.

## 가림과 배치

visibility.js는 8 월드 px 격자에서 벽과 닫힌 문을 제외한 공간을 상하좌우로 연결합니다. 벽 위치나 문 상태가 바뀌면 구역을 재계산합니다. 연결이 끊긴 구역은 바닥을 어둡게 하고 인물·가구·아이템과 포털 링을 숨깁니다. secret43은 연결된 방에서도 원거리 링을 표시하지 않습니다. 미니맵에 적·아이템 표시를 추가하지 않았습니다. 문이 열린 인접 구역 전체가 보일 수 있습니다. 창문 시야와 다층 폐색은 별도 검수가 필요합니다. district.webp와 furniture.webp를 모두 배치하세요. entry0~3, store0~3, supply0~3은 별도 District.blend에서 재생성할 수 있습니다.

- 시각상 보행 위상은 플레이어 실이동량을 걸음 54.15, 달리기 82.32 world px로 나누어 누적합니다. 24/32셀의 입각기 발을 후방으로 선형 이동시키고 유각기 높이를 보간합니다. 소음, 탄약, 구르기 및 이동량은 원래 게임에 맡깁니다. 반대 방향 사격은 다리와 조준 방향이 분리됩니다. 구르기 중 조준, 각 방향 사이 전환, 계단 높이 보정은 추가 검수가 필요합니다.
- Walker 기본 3종에 walker_office, walker_guard, walker_civil을 추가합니다. 실루엣과 체형은 공용 리그에서 제작했습니다. 모델 선택은 ID 기반으로 전투 난수와 별개입니다. 적 시험 선택은 시내 검수 월드를 재생성하고 적 한 개체를 배치합니다. 실제 스토리 분기는 거치지 않습니다. 감염체 대기는 정지 발과 개체별 시간 편차를 사용합니다. Stagger/Impact는 stunned, Charge는 charge, Spit/Scream은 windup 종료와 연결합니다. 동일 행동을 여러 번 관측해도 공격을 발생시키지 않습니다. 특수 장판은 areaMap34가 현재 맵일 때만 표시합니다. 예고는 목표 반경 68/88, 비명 140, 돌진 예상 길이 263.5입니다. 돌진 경로는 벽 충돌 전의 예상값입니다.
- 배치 A/B/C는 HBQ.scheme을 바꾸고 HBQ.map 캐시를 무효화합니다. 침구, 소품 조합, 러그, 장식, 좌석, 차량과 선반 종류가 달라집니다. 물리 가구 위치는 바꾸지 않습니다. finalBarr45 같은 기능성 엄폐물은 ID를 먼저 확인하여 가구 교체 대상에서 제외합니다. furniture.json의 art는 640px 원본이며 anchor는 원본 픽셀, pixelScale은 0.4입니다. 충돌은 여전히 map.blocks 기준입니다. heightWorldPx는 추정치입니다. 기둥이나 투명화 대상 장벽을 랜덤 배치하지 마세요. 배치 변경 중 지도, 경로 탐색, 전리품 및 문 ID는 동일해야 합니다.
