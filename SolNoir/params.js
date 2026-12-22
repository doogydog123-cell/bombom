'use strict';
const pct=v=>Math.round(v*100)+'%',ms=v=>Math.round(v)+'ms',px=v=>v+'px',tx=v=>(+v).toFixed(2)+'배',num=v=>String(v),sec=v=>(+v).toFixed(2)+'초',dg=v=>v+'도';
/* 보스 탭: 스테이지마다 중간 보스(m)와 보스(b)를 따로. 이름 앞의 "보스 "는 조절판에서 떼고 보인다 */
const PATS=[['기믹',[['zoneH','안전지대: 가로줄'],['zoneV','안전지대: 세로줄'],['zoneR','안전지대: 무작위'],['zoneC','안전지대: 원 (무작위)'],['core','큰 암석 부수기'],['duel','받아치는 광선 (차지포)'],['shield','보호막 발생기'],['grid','안전지대: 바둑판'],['clock','시계 바늘 광선'],['shadow','나를 쫓는 그림자'],['cage','광선 감옥'],['pull','빨아들이기'],['tunnel','굽이치는 총알 통로'],['wall','총알 벽 (빈틈으로 통과)'],['rush','돌진하는 암석']]],
 ['광선',[['ray','굵은 정면 광선'],['aim','나를 노리는 광선'],['squeeze','위아래에서 좁혀 오는 광선'],['pillar','따라오는 번개 기둥'],['volt','번갈아 치는 노란 번개']]],
 ['총알',[['fan','부채꼴 3연발'],['stream','조준 연속탄'],['ring','둥근 고리탄'],['petal','꽃잎 파동'],['spiral','회전하는 탄'],['double','이중 회전'],['stop','멈췄다 달려드는 탄'],['bounce','벽에 튕기는 탄'],['split','분열탄'],['homing','추적 미사일 (격추 가능)'],['rain','위에서 떨어지는 탄']]]];
const MOBS=[['none','안 나옴'],['vee','V자 편대'],['stair','계단 편대'],['circle','둥근 편대'],['cross','교차 편대'],['wave','물결 편대'],['swoop','급강하'],['behind','뒤에서 기습'],['gunner','포격병 (튼튼함)']];
function BOSSTAB(){const T={id:'boss',name:'보스',stage:true,side:true,intro:'스테이지마다 따로 저장됩니다. 지금 싸우고 있는 보스에도 바로 적용됩니다.',picks:[],items:[],checks:[],lists:[]};
 for(const [s,n] of [['m','중간 보스 '],['b','보스 ']]){
  T.lists.push([s+'Pat',n+'추가 패턴']);T.picks.push([s+'Mob',n+'함께 나오는 잡몹',MOBS]);
  T.items.push([s+'Den',n+'총알 수',.3,3,.1,tx,''],[s+'Shot',n+'총알 속도',.4,2.5,.05,tx,''],[s+'Rate',n+'공격 빠르기',.5,2,.05,tx,'움직임도 함께 빨라집니다.'],
   [s+'Hp',n+'전용 체력',.2,5,.1,tx,'"게임 UI" 탭의 공통 체력 배율에 곱해집니다.'],[s+'Def',n+'방어력',0,.9,.05,pct,'받는 피해를 이만큼 줄입니다.'],[s+'Size',n+'전용 크기',.4,2,.05,tx,'"크기" 탭의 공통 크기에 곱해집니다.'+(s==='b'?' 3스테이지 함교는 전함에 붙어 있어 그대로입니다.':'')],
   [s+'MobN',n+'잡몹 수',1,16,1,num,'한 번에 나오는 수입니다. 어려움과 지옥은 더 많습니다.'],[s+'MobT',n+'잡몹 간격',2,20,.5,sec,''],[s+'Sup',n+'보급 간격',0,90,1,sec,'0이면 안 나옵니다. 쉬움은 0.7배, 어려움은 1.4배, 지옥은 1.9배로 늘어납니다.']);
  T.checks.push([s+'Rage',n+'체력이 줄면 거세지기','패턴을 한 번에 하나씩만 쓰고, 체력이 줄수록 덜 쉬고 총알이 늘어납니다.'+(s==='m'?' 중간 보스는 같은 패턴을 약하게 씁니다.':'')],[s+'Own',n+'원래 공격 쓰기','끄면 추가 패턴만 씁니다.'],[s+'SupD',n+'격추되면 바로 보급','되살아난 뒤 곧바로 하나 내려옵니다.'])}
 return T}
/* [키, 이름, 최소, 최대, 간격, 표시, 설명] · checks: [키, 이름, 설명] · picks: [키, 이름, [[값, 표시]…]] */
const TABS=[
 {id:'stage',name:'스테이지',stage:true,intro:'여기 값은 스테이지마다 따로 저장됩니다. 화면 배율을 낮추면 카메라가 물러나 전장이 넓어지고, 모든 기체가 작아 보입니다.',items:[
  ['camZoom','화면 배율',.4,1.5,.05,pct,'60%쯤이면 광활하고, 120%쯤이면 갑갑하고 긴장됩니다.'],['sizeAll','모든 기체 크기',.4,1.8,.05,tx,'전장 넓이는 그대로 두고 나와 적만 함께 커지거나 작아집니다. 판정도 같이 바뀝니다.'],
  ['swarm','적 등장 수',.4,4,.1,tx,'떼로 나오는 적의 수입니다. 이미 나온 적은 그대로이고 다음 무리부터 바뀝니다.'],
  ['foeSpd','적 움직임 속도',.4,2.5,.05,tx,'보스, 중간 보스, 벽에 붙은 포대는 그대로입니다.'],['shotSpd','적 총알 속도',.4,2.5,.05,tx,''],['foeDen','적 총알 수',.3,3,.1,tx,'이 스테이지에만 적용됩니다.'],['foeHp','적 체력',.3,4,.1,tx,'다음에 나오는 적부터 적용됩니다. 보스는 "보스" 탭에 있습니다.'],
  ['scroll','스크롤 속도',0,500,5,num,'벽과 배경이 지나가는 속도입니다. 속도감만 바뀌고 스테이지 길이는 그대로입니다.'],['pace','진행 속도',20,400,5,num,'적이 나오는 빠르기입니다. 낮출수록 스테이지가 길어지고 적도 띄엄띄엄 나옵니다.'],['bgNear','가까운 배경 속도',0,1,.02,pct,'스크롤 속도 기준입니다.'],['bgFar','먼 배경 속도',0,.6,.02,pct,'가까운 배경과 차이가 클수록 깊고 넓어 보입니다.'],
  ['wall','벽이 조여 오는 정도',0,1.8,.05,tx,'0이면 벽이 없는 열린 공간입니다.'],['bgLight','배경 밝기',.2,1.4,.05,pct,''],
  ['bossCam','보스전 카메라 거리',.5,1.4,.05,pct,'100%보다 낮으면 보스가 나올 때 카메라가 물러납니다.'],['bossScroll','보스전 스크롤',0,2,.05,pct,'평소 스크롤 속도 기준입니다. 0이면 멈춥니다.']]},
 BOSSTAB(),
 {id:'size',name:'크기',intro:'모든 스테이지에 공통으로 적용됩니다. 스테이지마다 다르게 하려면 스테이지 탭의 "모든 기체 크기"를 쓰세요.',items:[
  ['sizePl','내 기체',.4,2,.05,tx,''],['sizeEn','일반 적',.4,2,.05,tx,''],['sizeBoss','보스와 중간 보스',.4,2.2,.05,tx,'내 기체를 줄이고 보스를 키우면 거대한 느낌이 납니다.'],['camTime','배율이 바뀌는 시간',.1,5,.1,sec,'보스 등장이나 스테이지 전환 때 카메라가 움직이는 시간입니다.']],
  checks:[['bulletKeep','멀어져도 총알은 잘 보이게','끄면 총알도 기체처럼 작아집니다.']]},
 {id:'motion',name:'모션',intro:'"모션 보기"에서 재생 속도를 ¼로 낮추고 맞추면 차이가 잘 보입니다.',
  picks:[['look','주인공 그림체',[['dark','묵직하게'],['bright','밝고 귀엽게(이전)']],'캐릭터는 필살기도 함께 바뀝니다.']],items:[
  ['bob','둥실거림',0,10,.5,px,'가만히 있을 때 떠 있는 느낌입니다.'],
  ['bobSpd','둥실거림 빠르기',.3,3,.1,tx,''],
  ['tilt','움직일 때 기울기',0,35,1,dg,''],
  ['ease','자세 바뀌는 빠르기',3,30,1,num,'낮으면 묵직하고 높으면 바로 반응합니다.'],
  ['soft','늦게 따라오는 정도',0,2,.05,tx,'머리카락, 목도리, 다리, 꼬리가 뒤늦게 따라옵니다.'],
  ['stretch','늘어남·찌그러짐',0,2,.05,tx,'맞거나 급하게 움직일 때 몸이 눌리고 늘어납니다.'],
  ['flame','추진 불꽃 길이',0,2,.05,tx,''],
  ['ghost','잔상',0,1,.05,pct,'']],
  checks:[['heroArt','받은 원화 쓰기','끄면 임시 도형으로 돌아갑니다.']]},
 {id:'hit',name:'타격',intro:'적을 하나 골라 계속 때리면서 맞춰 보세요. "안 죽는 표적"을 켜면 편합니다.',items:[
  ['stopHit','맞을 때 멈칫',0,40,1,ms,'연사 무기라 길면 버벅여 보입니다.'],
  ['hitFlash','하얗게 번쩍',0,1,.05,pct,''],['flashMs','번쩍이는 시간',20,160,5,ms,''],
  ['knock','밀려남',0,16,.5,px,''],['jitter','부르르 떨림',0,8,.25,px,''],
  ['sparks','불똥 양',0,3,.1,tx,''],['hitSize','명중 섬광 크기',0,2.5,.05,tx,''],
  ['muzzle','총구 불꽃',0,2,.05,tx,''],['recoil','발사 반동',0,3,.05,tx,''],['shakeHit','맞을 때 화면 흔들림',0,4,.1,px,'']],
  checks:[['dmgNum','피해 숫자 보이기',''],['shells','탄피 튀기기','']]},
 {id:'charge',name:'대쉬·차지·포드',intro:'R-TYPE식 핵심 무기입니다. 차지포 키를 눌렀다 떼면 차지포가 나가고, 포드 거리 키를 누를 때마다 포드가 멀어졌다 돌아옵니다. 포드는 코앞에 있을 때만 쏘고, 크리스털을 먹을수록 네 단계까지 강해집니다.',items:[
  ['dshCool','대쉬 쿨타임',.3,10,.1,sec,'일반 총알과 일반 적만 통과합니다. 붉은 총알, 광선, 보스, 벽은 그대로 맞습니다.'],['dshLen','대쉬 거리',.5,4,.1,v=>(+v).toFixed(1)+'대','비행기 길이 기준입니다.'],['dshInv','대쉬가 끝난 뒤 무적',0,1,.05,sec,'대쉬하는 0.15초에 이만큼 더해집니다.'],
  ['chTime','끝까지 모으는 시간',.4,3,.1,sec,''],['chD1','차지포 둘째 칸 피해',10,800,10,num,''],['chC1','차지포 둘째 칸 쿨타임',0,15,.1,sec,''],['chD2','차지포 셋째 칸 피해',10,800,10,num,''],['chC2','차지포 셋째 칸 쿨타임',0,15,.1,sec,''],['chD3','차지포 넷째 칸 피해',10,800,10,num,'받아치는 광선은 이 칸부터 받아칠 수 있습니다.'],['chC3','차지포 넷째 칸 쿨타임',0,15,.1,sec,''],['chD4','풀차지 피해',10,800,10,num,'적을 뚫고 가며 둘레의 일반 총알을 지웁니다. 큰 암석은 한 방에 부숩니다.'],['chC4','풀차지 쿨타임',0,15,.1,sec,''],
  ['chMel','모으는 빛의 피해',0,4,.1,tx,'일반 적 기준입니다. 보스와 중간 보스에게는 절반만 들어갑니다.'],['chRange','모으는 빛의 크기',.4,2.5,.05,tx,'보이는 크기가 곧 맞는 범위입니다.'],['chSize','차지포 크기',.5,2,.05,tx,''],
  ['chStop','차지포 명중 멈칫',0,200,5,ms,''],['chShake','차지포 흔들림',0,24,.5,px,''],
  ['chRecoil','쏠 때 뒤로 밀림',0,60,2,px,''],['chGather','빛이 모이는 양',0,2.5,.1,tx,''],
  ['podSpd','포드 날아가는 속도',250,1000,25,num,''],['podSize','포드 크기',.6,1.8,.05,tx,''],
  ['podCell','포드 에너지 칸',1,8,1,num,'레벨 1일 때의 칸 수입니다. 레벨이 오를 때마다 한 칸씩 늘어납니다.'],['podRegen','에너지 한 칸 차는 시간',.3,4,.1,sec,'레벨이 오르면 더 빨리 찹니다.'],['podWarn','바닥난 뒤 쉬는 시간',.5,5,.1,sec,'그동안 방어가 꺼지고 포드 공격이 약해집니다.']],
  checks:[['podOn','포드 달기',''],['podGuard','포드가 적 총알 막기',''],['podEnergy','포드 에너지 쓰기','켜면 한 발에 한 칸을 씁니다. 다 쓰면 경고가 뜨고 방어가 꺼집니다. 끄면 예전처럼 하나 막고 잠깐 쉽니다.']]},
 {id:'kill',name:'격추',intro:'작은 적은 짧고 시원하게, 큰 적은 뜸을 들이다 크게 터지는 것이 기본입니다.',
  picks:[['deathStyle','격추 방식',[['auto','적마다 다르게'],['boom','폭발'],['shatter','부서짐'],['fall','추락 후 폭발']]]],items:[
  ['stopKill','작은 적 멈칫',0,80,1,ms,''],['stopBig','큰 적 멈칫',0,260,5,ms,''],
  ['shakeKill','작은 적 흔들림',0,8,.1,px,''],['shakeBig','큰 적 흔들림',0,28,.5,px,''],
  ['boomSize','폭발 크기',.4,2.5,.05,tx,''],['debris','파편 양',0,3,.1,tx,''],['gravity','파편 떨어지는 힘',0,1200,25,num,''],
  ['smoke','연기',0,2,.1,tx,''],['ring','충격파',0,2,.05,tx,''],['zoom','화면 확 당기기',0,.2,.01,pct,''],['slowBig','큰 적 느린 화면',0,1.2,.05,sec,'']]},
 {id:'hurt',name:'피격',intro:'"내가 맞기"를 눌러 보세요. 맞은 순간을 놓치지 않을 만큼 세야 합니다. "한 번 맞으면 격추" 방식일 때는 "모션 보기"의 피격에서 확인하세요.',items:[
  ['stopHurt','맞은 순간 멈칫',0,300,5,ms,''],['shakeHurt','화면 흔들림',0,28,.5,px,''],
  ['hurtKnock','뒤로 밀려남',0,120,5,px,''],['hurtSpin','몸이 돌아가는 정도',0,360,10,dg,''],
  ['hurtTime','맞은 자세 시간',.1,1,.05,sec,''],['invTime','무적 시간',.3,4,.1,sec,''],['blink','깜빡임 빠르기',0,30,1,num,''],
  ['redEdge','화면 가장자리 붉게',0,1,.05,pct,''],['clearR','주변 총알 지우는 범위',0,320,10,px,''],['hurtSlow','맞은 뒤 느려짐',0,1,.05,sec,'']]},
 {id:'bomb',name:'폭탄',intro:'위쪽은 규칙, 아래쪽은 연출입니다. X 키나 "폭탄" 단추로 시험하세요.',
  picks:[['bombInv','무적',[['none','없음'],['cut','컷인 동안만'],['fire','공격이 끝날 때까지'],['after','끝나고 조금 더']],'무적이 짧을수록 폭탄을 미리 써야 해서 어려워집니다.'],
   ['bombTime','컷인 동안 전투',[['stop','완전히 정지'],['slow','느리게 계속'],['run','그대로 진행']],'정지는 연출이 살고, 느리게는 흐름이 끊기지 않습니다.'],
   ['bombClear','적 총알 지우기',[['all','화면 전체'],['near','공격이 닿은 곳만'],['none','안 지움']]]],items:[
  ['cutSlow','느리게일 때 속도',.05,.7,.05,pct,''],['bombAfter','끝난 뒤 추가 무적',0,2,.1,sec,'"끝나고 조금 더"일 때 씁니다.'],
  ['bombStart','시작 폭탄 수',0,9,1,num,'격추된 뒤에도 이만큼 채워집니다.'],['bombMax','최대 폭탄 수',1,9,1,num,'6개부터는 숫자로 표시합니다.'],
  ['bombBoss','보스에게 주는 피해',0,2,.05,tx,'너무 세면 보스를 폭탄으로만 깨게 됩니다.'],['dbE','맞은 순간 폭탄으로 되살기: 쉬움',0,.6,.01,sec,'맞고 나서 이 시간 안에 폭탄을 쓰면 피해가 없습니다. 0이면 끕니다.'],['dbN','맞은 순간 폭탄으로 되살기: 보통',0,.6,.01,sec,''],['dbH','맞은 순간 폭탄으로 되살기: 어려움',0,.6,.01,sec,''],['dbX','맞은 순간 폭탄으로 되살기: 지옥',0,.6,.01,sec,''],
  ['cutLen','컷인 길이',.4,2,.05,sec,''],['cutH','띠 높이',.25,1,.05,pct,'화면 높이 기준입니다.'],['cutAngle','띠 기울기',0,20,1,dg,''],
  ['cutZoom','캐릭터 확대',.6,1.6,.05,tx,''],['cutDim','배경 어둡게',0,.95,.05,pct,''],['lines','속도선',0,2,.1,tx,''],
  ['flash','화면 번쩍임',0,1,.05,pct,'눈이 피로하면 낮추세요.'],['beamW','광선 굵기',.4,2.5,.05,tx,''],['beamT','폭탄 공격 시간',.7,4,.1,sec,'비행기 광선과 캐릭터 중력 구슬이 이어지는 시간입니다. 총 피해량은 그대로입니다.'],['afterSlow','끝난 뒤 느려짐',0,1,.05,sec,'']],
  checks:[['autoBomb','맞으면 자동 폭탄','남은 폭탄이 있으면 피해 대신 폭탄이 나갑니다.'],['bombShort','두 번째부터 컷인 짧게','격추되면 다시 길게 나옵니다.'],['invShow','무적 보호막 보이기','남은 시간만큼 테두리가 줄어듭니다.']]},
 {id:'rule',name:'충돌·목숨',intro:'벽 테두리 색으로 규칙이 보입니다. 하늘색은 튕김, 주황은 피격, 빨강은 즉사입니다.',
  picks:[['wallRule','벽에 닿으면',[['safe','막히기만 함(안전)'],['push','튕겨남(피해 없음)'],['hurt','피격'],['kill','즉사']],'R-TYPE은 닿으면 바로 격추되는 쪽입니다.'],
   ['bodyRule','적과 부딪히면',[['safe','통과(안전)'],['hurt','피격'],['kill','즉사']]],
   ['lifeMode','목숨 방식',[['hp','체력 여러 칸'],['one','한 번 맞으면 격추']]],
   ['shotRule','총알·광선에 맞으면',[['kill','바로 격추'],['hurt','체력 1칸']]],['loseMode','격추되면 무장을',[['one','한 단계씩 잃음'],['all','모두 잃음'],['none','안 잃음']],'쉬움에서는 언제나 안 잃습니다.']],items:[
  ['wallGrace','벽을 봐주는 시간',0,.6,.02,sec,'이 시간보다 오래 닿아 있어야 판정됩니다. 살짝 스친 것을 봐줍니다.'],['wallBounce','벽에서 튕기는 힘',0,600,20,num,''],
  ['hpMax','체력 칸 수',1,6,1,num,'보통 기준입니다. 쉬움은 1칸 많고 어려움은 1칸, 지옥은 2칸 적습니다. 닿으면 일반 적 1칸, 센 적 2칸이 닳습니다.'],['hitPl','내가 맞는 곳 크기',.1,1.2,.05,pct,'100%면 기체 그림에 딱 맞습니다. 기체 크기를 바꾸면 함께 변합니다. 바로 아래 "판정 보기"를 켜면 모양이 보입니다.'],['nearHold','적이 코앞에서 안 쏘는 거리',0,260,10,px,'이보다 가까우면 쏘지 않습니다.'],['fireCap','동시에 쏘는 적 한도',1,20,1,num,'0.9초 동안 쏠 수 있는 적의 수입니다. 어려움과 지옥은 조금 더 많습니다.'],['lives','남은 기체 수',0,5,1,num,'']],
  checks:[['checkpoint','격추되면 체크포인트부터','플레이에서 적용됩니다. 끄면 그 자리에서 되살아납니다.'],['bossTouch','보스에 닿으면 바로 격추','체력이 가득하면 1칸 남고 삽니다. 끄면 체력이 2칸 닳습니다.'],['wallInv','무적 중에는 벽도 안전','끄면 무적이어도 벽에 부딪히면 판정됩니다.'],['wallTint','벽 테두리를 규칙 색으로','']]},
 {id:'ui',name:'게임 UI',intro:'값을 바꾸면 보스가 없어도 예시 막대가 잠깐 나옵니다.',
  picks:[['barPos','보스 체력 위치',[['top','위'],['bottom','아래']]]],items:[
  ['bossGauge','보스 체력 줄 수',1,5,1,num,'여러 줄이면 한 줄을 깎을 때마다 성취감이 생깁니다.'],['bossHp','보스 체력',.2,4,.1,tx,'지금 나와 있는 보스에도 바로 적용됩니다.'],['midHp','중간 보스 체력',.2,4,.1,tx,'지금 나와 있는 중간 보스에도 바로 적용됩니다.'],
  ['barFill','등장할 때 차오르는 시간',0,2,.05,sec,''],['barLag','깎인 부분이 하얗게 남는 시간',0,1.2,.05,sec,'얼마나 세게 때렸는지 보여 줍니다.'],['barShake','맞을 때 막대 떨림',0,6,.5,px,''],
  ['uiScale','UI 크기',.7,1.5,.05,tx,''],['uiAlpha','UI 진하기',.3,1,.05,pct,''],['comboTime','콤보 유지 시간',.5,6,.1,sec,'이 시간이 지나면 콤보가 조금씩 줄어듭니다. 화면에 적이 없으면 멈춥니다.'],['comboDrop','콤보 줄어드는 빠르기',.5,40,.5,v=>'초당 '+v,''],['shardEvery','폭탄 조각을 주는 콤보',5,60,1,v=>v+'콤보마다',''],['shardNeed','폭탄 1개에 필요한 조각',1,6,1,num,'']],
  checks:[['showScore','점수와 연속 격추',''],['showLife','체력과 남은 기체',''],['showBomb','폭탄 수',''],['showCharge','차지 막대',''],['miniHp','일반 적 머리 위 체력',''],['barNum','보스 체력 숫자',''],['scorePop','격추 점수 띄우기',''],['gaugeBreak','체력 한 줄을 깎으면 총알 지우고 멈칫',''],['uiFade','기체와 겹치면 UI 옅게','']]},
 {id:'field',name:'조작·화면',intro:'"흑백으로 보기"에서도 적과 총알이 구분되면 잘 보이는 화면입니다.',items:[
  ['speed','이동 속도',160,520,10,num,''],['focus','정밀 이동 속도',.3,.9,.01,pct,'정밀 이동 키를 누를 때입니다.'],['inertia','미끄러짐',0,250,5,ms,'0이 정석입니다.'],
  ['rim','적 외곽선',0,4,.5,px,'어두운 적이 배경에 묻히지 않게 합니다.'],
  ['bulletSize','적 총알 크기',.6,2,.05,tx,''],['shotAlpha','내 총알 진하기',.2,1,.05,pct,''],['density','적 총알 양',.3,3,.1,tx,''],['teleg','쏘기 전 예고',.1,1.2,.05,sec,'']]},
 {id:'snd',name:'소리',intro:'모두 합성한 임시 소리입니다. 저는 들을 수 없으니 꼭 직접 듣고 정해 주세요.',items:[
  ['bgmVol','배경 음악',0,1.5,.05,pct,'플레이할 때 나옵니다.'],['sfxVol','효과음 전체',0,1,.05,pct,''],['shotVol','발사음',0,1,.05,pct,''],['hitVol','명중음',0,1,.05,pct,''],
  ['duck','큰 소리 때 나머지 줄이기',0,1,.05,pct,'폭발이나 피격 순간 자잘한 소리와 음악이 비켜 줍니다.'],['bass','저음(묵직함)',0,1.5,.05,pct,''],['crack','파열음(시원함)',0,1.5,.05,pct,''],['pitchVar','음높이 변화',0,.25,.01,pct,'']]}
];
const REC={bgmVol:.6,duck:.55,loseMode:'one',shotRule:'kill',bossTouch:true,hitPl:.8,nearHold:100,fireCap:5,comboDrop:4,shardEvery:40,shardNeed:3,checkpoint:true,look:'dark',heroArt:true,camZoom:1,sizeAll:1,swarm:1,bgNear:.38,bgFar:.18,bossCam:.85,bossScroll:.5,sizePl:1,sizeEn:1,sizeBoss:1,camTime:1.6,bulletKeep:true,bob:3,bobSpd:1,tilt:12,ease:12,soft:1,stretch:1,flame:1,ghost:.25,
 stopHit:0,hitFlash:.8,flashMs:60,knock:4,jitter:2,sparks:1,hitSize:1,muzzle:1,recoil:1,shakeHit:0,dmgNum:false,shells:true,
 dshCool:3,dshLen:1.6,dshInv:.2,chD1:70,chC1:1,chD2:130,chC2:2,chD3:200,chC3:3,chD4:270,chC4:5,chMel:1,chRange:1,
 chTime:1.6,chSize:1,chStop:70,chShake:9,chRecoil:20,chGather:1,podSpd:620,podSize:1,podOn:true,podGuard:true,podEnergy:true,podCell:3,podRegen:1.3,podWarn:2,
 deathStyle:'auto',stopKill:18,stopBig:110,shakeKill:1.4,shakeBig:13,boomSize:1.15,debris:1,gravity:420,smoke:1,ring:1,zoom:.05,slowBig:.35,
 stopHurt:130,shakeHurt:12,hurtKnock:50,hurtSpin:0,hurtTime:.4,invTime:2,blink:14,redEdge:.6,clearR:150,hurtSlow:.3,
 bombInv:'after',bombTime:'stop',bombClear:'all',cutSlow:.2,bombAfter:.6,bombStart:3,bombMax:5,bombBoss:.7,dbE:.35,dbN:.3,dbH:.25,dbX:.2,autoBomb:false,bombShort:true,invShow:true,
 wallRule:'hurt',bodyRule:'hurt',lifeMode:'hp',wallGrace:.06,wallBounce:300,hpMax:4,lives:3,wallInv:true,wallTint:true,
 barPos:'top',bossGauge:3,bossHp:.5,midHp:1,barFill:.8,barLag:.35,barShake:2,uiScale:1,uiAlpha:.95,comboTime:2.5,showScore:true,showLife:true,showBomb:true,showCharge:true,miniHp:true,barNum:false,scorePop:true,gaugeBreak:true,uiFade:true,
 cutLen:.95,cutH:.55,cutAngle:8,cutZoom:1,cutDim:.75,lines:1,flash:.55,beamW:1,beamT:2,afterSlow:.4,
 speed:300,focus:.62,inertia:0,scroll:80,wall:1,bgLight:1,rim:1.5,bulletSize:1.1,shotAlpha:.85,density:1,teleg:.45,
 sfxVol:.75,shotVol:.4,hitVol:.6,bass:.8,crack:.7,pitchVar:.06};
const ZERO=['bob','tilt','soft','stretch','ghost','stopHit','hitFlash','knock','jitter','sparks','hitSize','muzzle','recoil','shakeHit','chStop','chShake','chRecoil','chGather','stopKill','stopBig','shakeKill','shakeBig','debris','smoke','ring','zoom','slowBig','stopHurt','shakeHurt','hurtKnock','hurtSpin','redEdge','hurtSlow','flash','afterSlow','lines','cutDim'];
/* '누르고 비교'와 '효과 없음'이 끄는 값. 규칙은 건드리지 않는다 */
const OFF={...Object.fromEntries(ZERO.map(k=>[k,0])),shells:false,deathStyle:'boom',boomSize:.7,ease:30};
const PRESETS={
 rec:REC,
 rtype:{...REC,wallGrace:.1,bombStart:2,bombMax:3,bob:1.5,ease:9,tilt:7,soft:.8,stretch:.5,stopKill:4,stopBig:170,shakeKill:1,shakeBig:16,boomSize:1.3,debris:1,gravity:200,smoke:1,slowBig:.5,chTime:1.6,chSize:1.25,chStop:110,chShake:13,chRecoil:28,chGather:1.5,speed:300,density:.8,bass:1.1,crack:.65,
  sizePl:.8,sizeBoss:1.25,camTime:2,ghost:.2,stopHurt:0,shakeHurt:2,bombClear:'near',lives:5,checkpoint:false,bodyRule:'kill',bossGauge:4,bossHp:1},
 light:{...REC,loseMode:'none',shotRule:'hurt',checkpoint:false,wallRule:'safe',bombTime:'slow',hpMax:4,bob:4,ease:18,tilt:18,soft:1.4,stretch:1.6,stopKill:10,stopBig:70,shakeKill:.8,shakeBig:8,boomSize:1.1,debris:1.6,gravity:700,smoke:.4,chTime:.9,speed:370,bass:.5,crack:1},
 off:{...REC,...OFF}
};
