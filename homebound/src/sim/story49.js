'use strict';
// Reusable dialogue sequences. A saved cursor is keyed by episode + scene type.
(()=>{const E=HB.Episode47,P=HB.StoryWorld.prototype,D=HB.Dialogue49={};
const people={courier_unarmed:'주인공',elder:'노인',guest:'생존자',kid:'꼬마',localElder:'노인',clerk:'호텔 직원',clinic:'의료진',injured:'부상자',resident:'주민',technician:'정비 기술자'};
D.actorFor=s=>({'주인공':'courier_unarmed','노인':'elder','꼬마':'kid','부상자':'injured','생존자':'guest','호텔 직원':'clerk','의료진':'clinic','주민':'resident','정비 기술자':'technician','기술자':'technician'})[s];
D.expressions=['neutral','tense','surprise','sad','relief'];
D.portrait=(actor,emotion='neutral')=>`assets/story49/${actor==='localElder'?'elder':actor}_${D.expressions.includes(emotion)?emotion:'neutral'}.webp`;
// YAR57: illustration identities are independent of the shared 3D rig.
const portraitActors57=new Set(['courier_unarmed','elder','guest','kid','injured','clerk','clinic','resident','technician']);
D.emotionLabel57=e=>({neutral:'기본',tense:'긴장',surprise:'놀람',sad:'슬픔',relief:'안도'})[e]||'기본';
D.portrait57=(actor,emotion='neutral')=>{
 const id=actor==='localElder'?'elder':actor;
 if(!portraitActors57.has(id))return null;
 // No distinct expression artwork approved in this release; do not mix faces.
 return {primary:`assets/story57/${id}_neutral.webp`,fallback:D.portrait(id,'neutral'),emotion:D.emotionLabel57(emotion)};
};
D.setPortrait57=(img,actor,emotion='neutral',speaker='')=>{
 if(!img)return false;const spec=D.portrait57(actor,emotion);
 if(!spec){img.hidden=true;img.onerror=null;delete img.dataset.portrait57;img.removeAttribute?.('src');return false;}
 img.hidden=false;img.alt=speaker?`${speaker} · ${spec.emotion} (기본 초상화)`:spec.emotion;
 if(img.dataset.portrait57!==spec.primary){
  img.dataset.portrait57=spec.primary;
  img.onerror=()=>{img.onerror=null;img.src=spec.fallback;};img.src=spec.primary;
 }
 return true;
};

// YAR62: approved protagonist expressions only. NPCs retain their own neutral identity.
D.portrait62=(actor,emotion='neutral')=>{
 const base=D.portrait57(actor,emotion);if(!base)return null;
 const variant=actor==='courier_unarmed'&&D.expressions.includes(emotion)&&emotion!=='neutral';
 return {urls:[...new Set([variant?`assets/story62/courier_unarmed_${emotion}.webp`:null,base.primary,base.fallback].filter(Boolean))],label:base.emotion,variant};
};
// YAR63: use only verified, explicitly approved expression sheets.
const portraitActors63=new Set(['elder','guest','kid','injured']);
D.portrait63=(actor,emotion='neutral')=>{
 const id=actor==='localElder'?'elder':actor;
 const base=D.portrait62(id,emotion);if(!base)return null;
 if(!portraitActors63.has(id)||!D.expressions.includes(emotion)||emotion==='neutral')return base;
 return {urls:[`assets/story63/${id}_${emotion}.webp`,...base.urls],label:base.label,variant:true};
};
D.setPortrait62=(img,actor,emotion='neutral',speaker='',select=D.portrait62)=>{
 if(!img)return false;const spec=select(actor,emotion);
 if(!spec){img._portrait62=null;delete img.dataset.portrait62;img.onerror=null;img.hidden=true;img.removeAttribute?.('src');return false;}
 const key=spec.urls.join('|'),name=speaker||actor;
 img._portrait62Name=name;img._portrait62Label=spec.label;
 if(img.dataset.portrait62===key){img.alt=name+' · '+spec.label+(img.dataset.portrait62Fallback==='1'||!spec.variant?' (기본 초상화)':'');return true;}
 const token={};img._portrait62=token;img.dataset.portrait62=key;img.dataset.portrait62Fallback='0';img.hidden=false;
 let i=0;
 const next=()=>{
  if(img._portrait62!==token)return;
  if(i>=spec.urls.length){img.onerror=null;img.hidden=true;img.removeAttribute?.('src');return;}
  img.dataset.portrait62Fallback=String(Number(i>0||!spec.variant));
  img.alt=(img._portrait62Name||name)+' · '+(img._portrait62Label||spec.label)+(i>0||!spec.variant?' (기본 초상화)':'');
  img.onerror=next;img.src=spec.urls[i++];
 };
 next();return true;
};

D.setPortrait63=(img,actor,emotion='neutral',speaker='')=>D.setPortrait62(img,actor,emotion,speaker,D.portrait63);

// YAR64: complete the nine approved illustrated identities with their own expression art.
const portraitActors64=new Set(['clerk','clinic','resident','technician']);
D.portrait64=(actor,emotion='neutral')=>{
 const base=D.portrait63(actor,emotion);if(!base)return null;
 if(!portraitActors64.has(actor)||!D.expressions.includes(emotion)||emotion==='neutral')return base;
 return {urls:[`assets/story64/${actor}_${emotion}.webp`,...base.urls],label:base.label,variant:true};
};
D.setPortrait64=(img,actor,emotion='neutral',speaker='')=>D.setPortrait62(img,actor,emotion,speaker,D.portrait64);


D.barkEmotion=text=>/고마|다행|좋아|완료|살았다/.test(text)?'relief':/가족|미안|죽|아프|부상/.test(text)?'sad':/위험|경보|조심|좀비|버티|도망/.test(text)?'tense':/[!！]/.test(text)?'surprise':'neutral';
const arrivals=[['전화가 끊기기 전 마지막 목소리만 머릿속을 맴돈다.','손이 아직 떨린다. 그래도 첫 번째 문을 넘었다.'],['전력이 돌아왔다. 아래층으로 내려갈 길도 열렸다.','기계 소음이 멎으니 숨소리가 유난히 크게 들린다.'],['로비의 위험을 넘겼다. 잠시라도 문을 닫고 쉴 수 있다.','밖의 상황은 아직 알 수 없다. 탄약과 상처부터 확인하자.'],['호텔을 빠져나왔다. 도시가 이렇게 조용할 줄은 몰랐다.','차량은 확보했지만 도로 전체가 안전한 것은 아니다.'],['도심을 지나 외곽으로 향할 길을 찾았다.','남은 물자와 다음 이동에 필요한 장비를 점검하자.'],['전기가 차단됐다. 침수 도로를 건널 수 있게 됐다.','젖은 신발을 말리고, 다음 검문소를 살펴보자.'],['검문소를 통과했다. 이제 잠시 숨을 돌릴 수 있다.','가족을 찾아야 한다. 아직 여정은 끝나지 않았다.']];
const departures=[['비상계단을 통해 아래층으로 내려간다.','발소리를 줄이고, 필요한 경우에만 총을 쓰자.'],['이제 1층 로비다. 탈출로와 살아남은 사람을 찾아보자.','경보 장치와 전력 설비를 확인하면 위험을 줄일 수 있을 것이다.'],['주차장으로 내려가 차량과 탈출로를 확보한다.','큰 감염체가 보이면 싸우는 것만이 답은 아니다.'],['도심에서 물자와 안전한 이동 경로를 찾는다.','필요한 만큼만 탐색하고, 위험하면 돌아오자.'],['침수 도로의 전기와 우회로부터 확인한다.','물이 고인 곳에서는 무작정 앞으로 나가지 말자.'],['검문소의 셔터와 비상 전원을 확인한다.','보급을 점검하고, 경보가 울리면 차단할 방법을 찾자.'],['이제 도시 밖으로 나간다. 다음 목적지에서 가족의 행방을 찾자.','여기서의 선택과 준비를 가지고 다음 여정을 시작한다.']];
const chats={elder:['손이 떨리는 건 당연하네. 천천히 숨을 쉬게.','전기가 들어오는 게 이렇게 반가울 줄이야.','옛날엔 호텔에서 커피 한 잔이 그렇게 비싸다고 투덜댔는데.','차가 움직이면 얼마나 다행인가. 기름부터 아껴야지.','편의점 과자가 이렇게 귀해질 줄 누가 알았겠나.','신발부터 말리게. 발이 성해야 내일도 걷지.','자네 가족도 무사할 걸세. 다음 길도 조심하자고.'],guest:['바깥 소리가 안 들리니까 오히려 이상하네요.','아까 그 전기 장치, 다시는 보고 싶지 않아요.','정말 물 한 모금이 이렇게 맛있을 줄 몰랐어요.','택시를 탔으면 좋았을 텐데. 요금은 나중에 생각하고요.','남은 물자는 같이 나눠 쓰죠.','물이 허리까지 차오를까 봐 무서웠어요.','다음에는 조금 더 조용한 길이었으면 좋겠어요.'],kid:['여기서 조금만 쉬면 돼요?','아저씨, 무서우면 눈 감아도 돼요?','물 한 모금만 주세요.','차에서 잘 수 있어요?','과자 있으면 하나만 나눠 줘요.','아저씨, 좀비도 화장실 가요?','저도 이제 다음 길 갈 준비 됐어요.']};
D.roster=w=>E.roster(w).map(k=>k==='child'?'kid':k).filter(k=>people[k]);
D.lines=(w,kind)=>{const d=E.def(w);if(!d||!['arrival','talk','depart'].includes(kind))return [];const i=d.index-1,r=D.roster(w),out=[];const add=(actor,emotion,text)=>out.push({actor,portrait:actor==='localElder'?'elder':actor,speaker:people[actor],emotion,text,mode:actor==='courier_unarmed'&&!r.length?'독백':kind==='depart'?'회의':'대화'});const f=w.story.flags;
 if(kind==='arrival'){add('courier_unarmed',i===0?'sad':'relief',arrivals[i][0]);for(const who of r)add(who,'relief',who==='kid'?'이제 괜찮은 거죠? 잠깐만 쉬고 싶어요.':who==='guest'?'문이 닫혔네요. 일단 주변부터 살펴볼게요.':'여기서는 잠시 안심해도 되겠군.');if(i===5&&f.flood44?.route)add('courier_unarmed','neutral',f.flood44.route==='child'?'좁은 통로를 이용해 전력을 차단했다.':'공사장 우회로를 이용해 전력을 차단했다.');add('courier_unarmed','neutral',arrivals[i][1]);}
 if(kind==='talk'){add('courier_unarmed','neutral',r.length?'잠깐은 여유가 있겠어. 다들 괜찮아요?':arrivals[i][1]);for(const who of r){add(who,who==='kid'?'surprise':'relief',(chats[who==='localElder'?'elder':who]||chats.guest)[i]);if(who==='kid'&&i===5)add('courier_unarmed','surprise','…그건 나도 생각해 본 적이 없는데.');}if(f.dog49?.helped)add('courier_unarmed','relief','아까 그 작은 녀석이 물을 마시던 모습이 떠오른다. 무사했으면 좋겠다.');if(!r.length)add('courier_unarmed','sad',i<3?'아직 가족에게 연락이 닿지 않는다. 멈출 수는 없어.':'오늘 지나온 길을 잊지 말자. 내일의 내가 필요로 할지도 모르니까.');else add('courier_unarmed','relief','좋아요. 조금만 더 쉬고 준비합시다.');}
 if(kind==='depart'){add('courier_unarmed','tense',departures[i][0]);for(const who of r)add(who,'neutral',who==='kid'?'제가 뒤에서 잘 따라갈게요.':who==='guest'?'알겠어요. 필요한 물자가 보이면 알려줄게요.':'무리하지 말게. 위험하면 함께 돌아가세.');if(i===4&&f.side43?.done)add('courier_unarmed','relief','정비점에서 손본 장비도 준비됐다.');add('courier_unarmed','neutral',departures[i][1]);}
 return out;};
D.cursor=w=>{const s=E.state(w),d=E.def(w),key=d&&s.scene?d.id+'.'+s.scene:null;if(!key)return null;if(s.dialogue49?.key!==key)s.dialogue49={key,index:0};return s.dialogue49;};
// YAR56: local AS3-derived storyboard with older art as fallback. No gameplay state changes.
D.art56=(index,kind)=>{const i=Number.isInteger(index)&&index>=1&&index<=7?index:1,phase=kind==='depart'?'depart':'arrival';return {art:`assets/story56/e${i}_${phase}.webp`,artFallback:`assets/story49/e${i}_${phase}.webp`};};
D.setArt56=(img,primary,fallback)=>{if(!img||!primary)return;if(img.dataset?.art56===primary)return;if(img.dataset)img.dataset.art56=primary;img.onerror=()=>{img.onerror=null;if(fallback&&img.getAttribute('src')!==fallback)img.src=fallback;};img.src=primary;};

// YAR58: approved 2D story art for episodes 1 and 2 only.
// Preserve older 2.5D art as fallback; never change scene/party state to match a picture.
D.art58=(index,kind)=>{
 const old=D.art56(index,kind),valid=Number.isInteger(index)&&index>=1&&index<=2;
 const phase=kind==='depart'?'depart':'arrival';
 return valid?{art:`assets/story58/e${index}_${phase}.webp`,artFallback:old.art,artLastFallback:old.artFallback}:old;
};
// A bounded chain of distinct local images. No retry loop; clear only after all sources fail.
// Ignore obsolete handlers on scene changes. Keep one request chain across consecutive lines.
D.setArt58=(img,primary,fallback,last)=>{
 if(!img||!primary)return;
 const urls=[...new Set([primary,fallback,last].filter(Boolean))],key=urls.join('|');
 if(img.dataset.art58===key)return;
 const token={};img._art58=token;img.dataset.art58=key;img.hidden=false;
 let n=0;
 const load=()=>{
  if(img._art58!==token)return;
  if(n>=urls.length){img.onerror=null;img.hidden=true;img.removeAttribute?.('src');return;}
  const url=urls[n++];img.onerror=()=>{if(img._art58===token)load();};img.src=url;
 };
 load();
};

// YAR60: episode 3–4 approved story art; earlier selector stays independently testable.
D.art60=(index,kind)=>{
 if(Number.isInteger(index)&&index>=3&&index<=4){
  const old=D.art56(index,kind),phase=kind==='depart'?'depart':'arrival';
  return {art:`assets/story60/e${index}_${phase}.webp`,artFallback:old.art,artLastFallback:old.artFallback};
 }
 return D.art58(index,kind);
};
// YAR61: complete CH1 illustrated sequence, preserving both legacy fallbacks.
D.art61=(index,kind)=>{
 if(Number.isInteger(index)&&index>=5&&index<=7){
  const old=D.art56(index,kind),phase=kind==='depart'?'depart':'arrival';
  return {art:`assets/story61/e${index}_${phase}.webp`,artFallback:old.art,artLastFallback:old.artFallback};
 }
 return D.art60(index,kind);
};
D.current=w=>{const s=E.state(w),d=E.def(w),c=D.cursor(w);if(!d||!c)return null;const lines=D.lines(w,s.scene);if(!lines.length)return null;const index=Math.min(lines.length-1,Math.max(0,Number.isInteger(c.index)?c.index:0));return {...lines[index],id:c.key,kind:s.scene,title:d.title,rest:d.rest,index,total:lines.length,...D.art61(d.index,s.scene),roster:D.roster(w)};};
D.advance=w=>{const v=D.current(w);if(!v||v.index>=v.total-1)return false;D.cursor(w).index=v.index+1;return true;};
D.reset=w=>{delete E.state(w).dialogue49;};
const oldFinish=E.finishScene;E.finishScene=w=>{const ok=oldFinish(w);if(ok)D.reset(w);return ok;};
// A tiny, non-colliding visible dog only within the same nearby visible room.
D.dogVisible=w=>{if(!w?.storyMode||w.chapter!==1||w.rest||w.story.scene!=='home45'||w.story.flags.dog49?.helped)return null;const o=w.map.portals.find(q=>q.id==='dog49'),p=w.players[0];return o&&Math.hypot(p.x-o.x,p.y-o.y)<115&&w.lineClear(p.x,p.y,o.x,o.y)?o:null;};
let dogImage;D.drawDog=(c,x,y,scale=1)=>{if(!dogImage){dogImage=new Image();dogImage.src='assets/story49/dog.webp';}if(dogImage.naturalWidth)c.drawImage(dogImage,x-23*scale,y-30*scale,46*scale,34*scale);};
const drawLegacy=HB.drawStory36;HB.drawStory36=(c,w)=>{drawLegacy(c,w);const o=D.dogVisible(w);if(o)D.drawDog(c,o.x,o.y);};
// Optional nearby discovery. Existing hidden portal conventions keep it out of maps and rings.
const map=HB.storyMap36;HB.storyMap36=(k,seed)=>{const m=map(k,seed);if(k==='home45'&&!m.portals.some(o=>o.id==='dog49'))port43(m,'dog49',585,478,'작은 인기척',true);return m;};
const enter=P.enterStory;P.enterStory=function(k){const out=enter.call(this,k);if(this.chapter===1&&k==='home45'&&!this.map.portals.some(o=>o.id==='dog49'))port43(this.map,'dog49',585,478,'작은 인기척',true);return out;};
const allowed=P.portalAllowed;P.portalAllowed=function(id){if(id==='dog49')return this.chapter===1&&!this.rest&&!this.story.choice&&this.phase!=='lost'&&this.story.scene==='home45'&&!this.story.flags.dog49?.helped;return allowed.call(this,id);};
const transition=P.transition;P.transition=function(p,o){if(o.id!=='dog49')return transition.call(this,p,o);if(!this.portalAllowed(o.id)||Math.hypot(p.x-o.x,p.y-o.y)>58||!this.lineClear(p.x,p.y,o.x,o.y)||!safe44(this,p.x,p.y,120))return false;this.story.flags.dog49={helped:true};say43(this,'주인공','작은 강아지가 숨을 죽이고 있었다. 물을 조금 나눠 주자 담요 뒤로 몸을 숨겼다. 무사히 있기를.');this.events.push('dog49','questClear43');return true;};
const step=P.step;P.step=function(...args){const tick=this.tick,out=step.apply(this,args);if(this.tick!==tick&&this.chapter===1&&!this.rest&&this.story.scene==='home45'&&!this.story.flags.dog49?.helped&&!this.story.flags.dog49?.hint){const o=this.map.portals.find(o=>o.id==='dog49'),p=this.players[0];if(o&&Math.hypot(p.x-o.x,p.y-o.y)<115&&this.lineClear(p.x,p.y,o.x,o.y)&&safe44(this,p.x,p.y,120)&&(!this.bark||this.bark.until<=this.storyClock)){this.story.flags.dog49={hint:true};say43(this,'주인공','…어디서 작은 숨소리가 들렸는데.');this.events.push('dog49');}}return out;};
const restore=HB.restoreData;HB.restoreData=d=>restore(d?.version==='0.0.48-beta1'?{...d,version:HB.VERSION}:d);
HB.PREV_STORY_SAVE49=HB.STORY_SAVE_KEY;HB.PREV_SYSTEM_SAVE49=HB.SAVE_KEY;HB.STORY_SAVE_KEY='homebound-story-v49';HB.SAVE_KEY='homebound-system-v49';
})();
