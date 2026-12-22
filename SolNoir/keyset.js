'use strict';
/* ---------- 키 설정 창 ---------- */
const KD=$('keyset'),kDown=new Set();let kCap=null;
const RESV=/^(F\d+|Tab|Meta|Control|Alt|ContextMenu|Lang|HanYeong|Hanja|Print|Scroll|Pause|NumLock)/;
const actName=a=>ACTS.find(q=>q[0]===a)[1].replace(/ \(.*/,'');
function kDraw(){
 const box=$('ksRows');box.replaceChildren(el('div',{className:'ksHead'},el('span'),el('span',{textContent:'키보드'}),el('span',{textContent:'키보드 2'}),el('span',{textContent:'게임패드'})));
 for(const [a,n] of ACTS){const row=el('div',{className:'ksRow'},el('span',{textContent:n}));row.dataset.a=a;
  const slot=(d,i)=>{const v=BIND[d][a][i],on=kCap&&kCap.d===d&&kCap.a===a&&kCap.i===i,b=el('button',{textContent:on?'누르세요…':d==='kb'?keyName(v):btnName(v),onclick(){if(kCap&&b.classList.contains('cap')){kEnd();return}kStart(d,a,i)}});b.dataset.d=d;b.dataset.i=i;b.classList.toggle('cap',!!on);b.classList.toggle('none',v===null&&!on);b.setAttribute('aria-label',`${n} ${d==='kb'?'키보드 '+(i+1):'게임패드'}: ${b.textContent}`);return b};
  row.append(slot('kb',0),slot('kb',1),BIND.pad[a]?slot('pad',0):el('span',{className:'dim',textContent:'스틱 · 십자키'}));box.append(row)}
 $('ksDz').value=BIND.dz;$('ksDzN').textContent=Math.round(BIND.dz*100)+'%';$('ksRum').checked=BIND.rumble;padUi()}
function kMsg(t){$('ksMsg').textContent=t}
function kStart(d,a,i){if(d==='pad'&&PAD.i<0){kMsg('게임패드를 꽂고 아무 버튼이나 한 번 누르면 인식합니다.');return}
 kCap={d,a,i};PAD.cap=d==='pad'?b=>kPut(b):null;kDraw();KD.querySelector('.cap')?.focus();kMsg(`"${actName(a)}"에 쓸 ${d==='kb'?'키를':'버튼을'} 누르세요. Esc는 취소${d==='kb'&&i===1?', Delete는 비우기':''}입니다.`)}
function kEnd(){const c=kCap;kCap=null;PAD.cap=null;kDraw();if(c)KD.querySelector(`[data-a=${c.a}] [data-d=${c.d}][data-i="${c.i}"]`)?.focus()}
function kPut(v){const {d,a,i}=kCap,nm=d==='kb'?keyName(v):btnName(v),hit=bindSet(d,a,i,v),bare=Object.keys(BIND[d]).filter(q=>!BIND[d][q].some(x=>x!==null));kEnd();
 kMsg(v===null?'비웠습니다.':(hit?`${nm}: "${actName(hit)}"에서 쓰던 것이라 서로 바꿨습니다.`:`"${actName(a)}" → ${nm}`)+(bare.length?` 지금 ${bare.map(actName).join(', ')}에는 ${d==='kb'?'키가':'버튼이'} 없습니다.`:''));hintLine()}
KD.addEventListener('keydown',e=>{
 if(kCap){e.preventDefault();e.stopPropagation();if(e.repeat)return;if(e.code==='Escape'){kEnd();kMsg('취소했습니다.');return}if(kCap.d==='pad')return;if(e.code==='Delete'&&kCap.i===1){kPut(null);return}if(!e.code||RESV.test(e.code)){kMsg('그 키는 쓸 수 없습니다. 다른 키를 누르세요.');return}kPut(e.code);return}
 kDown.add(e.code);padUi()});
KD.addEventListener('keyup',e=>{if(kDown.delete(e.code))padUi()});
/* 지금 눌린 키와 버튼에 불을 켠다. 패드가 잘 되는지 여기서 바로 볼 수 있다 */
function padUi(){if(!KD.open)return;for(const r of KD.querySelectorAll('.ksRow'))for(const b of r.querySelectorAll('button')){const v=BIND[b.dataset.d][r.dataset.a][+b.dataset.i];b.classList.toggle('lit',v!==null&&(b.dataset.d==='kb'?kDown.has(v):!!PAD.btn[v]))}
 const s=PAD.i<0?'연결된 게임패드가 없습니다. 꽂은 뒤 아무 버튼이나 한 번 눌러 주세요.':'연결됨: '+PAD.id.replace(/\s*\((?:STANDARD|Vendor).*$/i,'')+(PAD.std?'':' (버튼 순서가 다를 수 있으니 직접 맞춰 주세요)');if($('ksPad').textContent!==s){$('ksPad').textContent=s;if(!kCap)kDraw()}
 $('ksDot').style.transform=`translate(${PAD.vx*17}px,${PAD.vy*17}px)`}
$('keyBtn').onclick=()=>{if(MS.on)msPause(true);keys.clear();kDown.clear();kCap=null;KD.append($('toast'));KD.showModal();kMsg('바꿀 칸을 누른 다음 새 키를 누르세요.');kDraw();$('ksClose').focus()};
KD.addEventListener('cancel',e=>{if(kCap){e.preventDefault();kEnd()}});
KD.addEventListener('close',()=>{kCap=null;PAD.cap=null;kDown.clear();document.body.append($('toast'));hintLine();cv.focus({preventScroll:true})});
$('ksClose').onclick=()=>KD.close();
$('ksReset').onclick=()=>{Object.assign(BIND,bindCopy(BIND0));bindSave();kCap=null;PAD.cap=null;kDraw();kMsg('모두 처음 값으로 되돌렸습니다.')};
$('ksDz').oninput=e=>{BIND.dz=+e.target.value;$('ksDzN').textContent=Math.round(BIND.dz*100)+'%';bindSave()};
$('ksRum').onchange=e=>{BIND.rumble=e.target.checked;bindSave();if(BIND.rumble){const d=DEV;DEV='pad';buzz(200,.6,.6);DEV=d}};
/* 진동 */
{const K=killPlayer;killPlayer=function(){const a=player&&!player.dying;K();if(a&&player?.dying)buzz(340,1,.7)};
 const H=hurtPlayer;hurtPlayer=function(f){H(f);if(battle())buzz(150,.7,.5)};
 const B=bomb;bomb=function(){const n=ST.used;B();if(ST.used!==n)buzz(420,.5,.9)}}
hintLine();
