import {decode} from './solo-engine.js?v=053';
// Single-player cloud checkpoint. No network waits in the gameplay loop.
export class SoloCloud {
  constructor({uid,slot,storage,remote,accountOK,status}) {
    Object.assign(this,{uid,slot,storage,remote,accountOK,status});
    this.metaKey='bombom.atia.solo.meta.v2:'+uid+':'+slot;
    this.rev=0;this.ack=null;this.enabled=false;this.busy=false;this.conflict=false;this.lastState='';this.lastSavedAt=null;this.pending=null;this.inFlight=null;this.reconnecting=null;
  }
  say(s){this.lastState=s;this.status(s)}
  meta(){try{const m=JSON.parse(this.storage.getItem(this.metaKey)||'null');return m&&Number.isSafeInteger(m.rev)&&m.rev>=0&&typeof m.ack==='string'?m:null}catch{return null}}
  remember(){try{this.storage.setItem(this.metaKey,JSON.stringify({rev:this.rev,ack:this.ack,lastSavedAt:this.lastSavedAt}))}catch{this.say('로컬 동기화 정보 저장 실패')}}
  static decode(raw){return decode(raw)}
  async open(local){
    const raw=local?JSON.stringify(local):null,m=this.meta();if(Number.isFinite(m?.lastSavedAt))this.lastSavedAt=m.lastSavedAt;this.say('클라우드 저장 확인 중');
    let d;
    try{d=await this.remote.read();if(!this.accountOK())throw Error('계정 변경');if(d&&(!Number.isSafeInteger(d.rev)||d.rev<1||typeof d.payload!=='string'))throw Error('저장 형식 오류');if(d)SoloCloud.decode(d.payload)}catch(e){this.say('클라우드 연결 실패 · 로컬만 저장 (재접속 시 확인)');return local}
    const remoteRaw=d?.payload??null;this.rev=d?.rev??0;this.ack=remoteRaw;const timestamp=d?.updatedAt?.toMillis?.();this.lastSavedAt=Number.isFinite(timestamp)?timestamp:remoteRaw!==null&&m?.rev===this.rev&&m?.ack===remoteRaw&&Number.isFinite(m?.lastSavedAt)?m.lastSavedAt:null;
    if(d&&raw!==null&&raw!==remoteRaw&&!(m&&((m.rev===this.rev&&m.ack===remoteRaw)||raw===m.ack))){
      this.conflict=true;this.say('저장 충돌 · 로컬/클라우드 모두 보존 · 자동 동기화 중지');return local
    }
    if(!d&&m?.rev>0&&raw!==null){this.conflict=true;this.say('클라우드 저장 삭제 감지 · 로컬 보존 · 동기화 중지');return local}
    this.enabled=true;
    const chosen=d?(raw===null||raw===remoteRaw||m?.rev!==this.rev?SoloCloud.decode(remoteRaw):local):local;
    if(remoteRaw!==null)this.remember();
    this.say(remoteRaw!==null?'클라우드 연결 완료':'새 클라우드 저장 준비');return chosen
  }
  async reconnect(raw){
    if(this.enabled||this.conflict||!this.accountOK())return this.enabled;
    if(this.reconnecting)return this.reconnecting;
    const attempt=async()=>{try{const d=await this.remote.read();if(!this.accountOK())return false;const m=this.meta(),remoteRaw=d?.payload??null,rev=d?.rev??0;
      if(d){if(!Number.isSafeInteger(rev)||rev<1||typeof remoteRaw!=='string')throw Error('저장 형식 오류');SoloCloud.decode(remoteRaw)}
      if((d&&raw!==remoteRaw&&!(m&&m.rev===rev&&m.ack===remoteRaw))||(!d&&m?.rev>0)){this.conflict=true;this.say('저장 충돌 · 로컬/클라우드 보존 · 자동 동기화 중지');return false}
      this.rev=rev;this.ack=remoteRaw;const timestamp=d?.updatedAt?.toMillis?.();this.lastSavedAt=Number.isFinite(timestamp)?timestamp:null;this.enabled=true;if(d)this.remember();this.say('클라우드 재연결 완료');return true;
    }catch{this.say('클라우드 연결 실패 · 로컬 저장 유지');return false}};
    this.reconnecting=attempt();try{return await this.reconnecting}finally{this.reconnecting=null}
  }
  flush(raw){
    if(!this.enabled||this.conflict||!this.accountOK()||typeof raw!=='string')return Promise.resolve(false);
    if(this.inFlight){this.pending=raw;return this.inFlight}
    if(raw===this.ack)return Promise.resolve(false);
    const drain=async()=>{let saved=await this.writeOne(raw);while(this.pending!==null&&!this.conflict&&this.accountOK()){const next=this.pending;this.pending=null;if(next!==this.ack){const ok=await this.writeOne(next);saved=ok||saved;if(!ok)break}}return saved};
    this.inFlight=drain().finally(()=>{this.inFlight=null;this.pending=null});return this.inFlight;
  }
  async writeOne(raw){
    if(!this.enabled||this.conflict||this.busy||!this.accountOK()||typeof raw!=='string'||raw===this.ack)return false;
    this.busy=true;const expected=this.rev;this.say('클라우드 저장 중 · 플레이 가능');
    try{SoloCloud.decode(raw);if(raw.length>250000)throw Error('저장 용량 초과');
      await this.remote.write(expected,raw);this.rev=expected+1;this.ack=raw;this.lastSavedAt=Date.now();if(this.accountOK())this.remember();this.say('클라우드 저장 완료 '+new Date().toLocaleTimeString('ko-KR'));return true
    }catch(e){if(e?.code==='solo-conflict'){this.conflict=true;this.say('저장 충돌 · 양쪽 데이터 보존 · 자동 동기화 중지')}else this.say('클라우드 저장 실패 · 로컬 백업 유지');return false}finally{this.busy=false}
  }
}
