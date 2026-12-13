// Single-player cloud checkpoint. No network waits in the gameplay loop.
export class SoloCloud {
  constructor({uid,slot,storage,remote,accountOK,status}) {
    Object.assign(this,{uid,slot,storage,remote,accountOK,status});
    this.metaKey='bombom.atia.solo.meta.v1:'+uid+':'+slot;
    this.rev=0;this.ack=null;this.enabled=false;this.busy=false;this.conflict=false;this.lastState='';
  }
  say(s){this.lastState=s;this.status(s)}
  meta(){try{const m=JSON.parse(this.storage.getItem(this.metaKey)||'null');return m&&Number.isSafeInteger(m.rev)&&m.rev>=0&&typeof m.ack==='string'?m:null}catch{return null}}
  remember(){try{this.storage.setItem(this.metaKey,JSON.stringify({rev:this.rev,ack:this.ack}))}catch{this.say('로컬 동기화 정보 저장 실패')}}
  static decode(raw){const p=JSON.parse(raw);if(!p||typeof p!=='object'||!['투사','기사','로그','헌터','궁수','마법사','소환사','사제'].includes(p.job)||!p.stats||['STR','CON','WIS','INT'].some(k=>!Number.isFinite(p.stats[k]))||['x','y','hp','mp','level','xp','gold','points','potions','materials','gear','upgrade','quest','kills'].some(k=>!Number.isFinite(p[k])))throw Error('저장 형식 오류');return p}
  async open(local){
    const raw=local?JSON.stringify(local):null,m=this.meta();this.say('클라우드 저장 확인 중');
    let d;
    try{d=await this.remote.read();if(!this.accountOK())throw Error('계정 변경');if(d&&(!Number.isSafeInteger(d.rev)||d.rev<1||typeof d.payload!=='string'))throw Error('저장 형식 오류');if(d)SoloCloud.decode(d.payload)}catch(e){this.say('클라우드 연결 실패 · 로컬만 저장 (재접속 시 확인)');return local}
    const remoteRaw=d?.payload??null;this.rev=d?.rev??0;this.ack=remoteRaw;
    if(d&&raw!==null&&raw!==remoteRaw&&!(m&&((m.rev===this.rev&&m.ack===remoteRaw)||raw===m.ack))){
      this.conflict=true;this.say('저장 충돌 · 로컬/클라우드 모두 보존 · 자동 동기화 중지');return local
    }
    if(!d&&m?.rev>0&&raw!==null){this.conflict=true;this.say('클라우드 저장 삭제 감지 · 로컬 보존 · 동기화 중지');return local}
    this.enabled=true;
    const chosen=d?(raw===null||raw===remoteRaw||m?.rev!==this.rev?SoloCloud.decode(remoteRaw):local):local;
    if(remoteRaw!==null)this.remember();
    this.say(remoteRaw!==null?'클라우드 연결 완료':'새 클라우드 저장 준비');return chosen
  }
  async flush(raw){
    if(!this.enabled||this.conflict||this.busy||!this.accountOK()||typeof raw!=='string'||raw===this.ack)return false;
    this.busy=true;const expected=this.rev;this.say('클라우드 저장 중 · 플레이 가능');
    try{SoloCloud.decode(raw);if(raw.length>250000)throw Error('저장 용량 초과');
      await this.remote.write(expected,raw);this.rev=expected+1;this.ack=raw;this.remember();this.say('클라우드 저장 완료 '+new Date().toLocaleTimeString('ko-KR'));return true
    }catch(e){if(e?.code==='solo-conflict'){this.conflict=true;this.say('저장 충돌 · 양쪽 데이터 보존 · 자동 동기화 중지')}else this.say('클라우드 저장 실패 · 로컬 백업 유지');return false}finally{this.busy=false}
  }
}
