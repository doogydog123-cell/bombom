'use strict';
/* ---------- 공개용 화면 ----------
   스튜디오 없이 게임만 띄운다. 값은 늘 정식 처음 값이고, 여기서 고른 것(방향·기체·발사·소리·난이도)만 기억한다 */
function pubStart(){const OP=$('opt'),bar=$('pubBar');
 G.auto=false;msEnter();panel();sync();cv.focus({preventScroll:true});$('loading').remove();
 const draw=()=>{segOn('opDir',G.vert?'v':'h');segOn('opWho',G.who);segOn('opAuto',G.autofire?'1':'0');$('opSfx').value=P.sfxVol;$('opBgm').value=P.bgmVol};
 const open=()=>{msPause(true);keys.clear();draw();OP.append($('toast'));OP.showModal();$('opClose').focus()};
 segInit('opDir',v=>{G.vert=v==='v';bullets=[];save();sync();draw()});
 segInit('opWho',v=>{G.who=v;if(player)player.id=v;beam=cut=null;save();sync();draw()});
 segInit('opAuto',v=>{G.autofire=v==='1';save();draw()});
 $('opSfx').oninput=e=>{P.sfxVol=+e.target.value;save()};$('opSfx').onchange=()=>{Snd.init();Snd.play('get')};
 $('opBgm').oninput=e=>{P.bgmVol=+e.target.value;save()};
 $('opClose').onclick=()=>OP.close();$('opKeys').onclick=()=>{OP.close();$('keyBtn').click()};
 OP.addEventListener('close',()=>{document.body.append($('toast'));cv.focus({preventScroll:true})});
 $('pbOpt').onclick=()=>{Snd.init();open()};
 $('pbHome').onclick=()=>{msPause(false);msTitle();sync();cv.focus({preventScroll:true})};
 const full=()=>document.fullscreenElement;if(!document.documentElement.requestFullscreen)$('pbFull').hidden=true;
 $('pbFull').onclick=()=>{(full()?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>toast('이 브라우저에서는 전체 화면을 쓸 수 없습니다'));cv.focus({preventScroll:true})};
 document.addEventListener('fullscreenchange',()=>{$('pbFull').textContent=full()?'전체 화면 끄기':'전체 화면';if(!full())msPause(true);resize()});
 // 싸우는 동안에는 단추를 감춘다
 const show=()=>{const on=MS.state==='title'||MS.pause;if(bar.hidden===on)bar.hidden=!on;document.body.classList.toggle('fighting',!on);const h=!(MS.state==='play'&&MS.pause);if($('pbHome').hidden!==h)$('pbHome').hidden=h;requestAnimationFrame(show)};show()}
siteStart(pubStart);
