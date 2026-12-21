/* File export envelope only: storage keys and engine snapshot format are unchanged. */
'use strict';(function(g){
const FORMAT='tinytribe-backup-v1',MAX=1000000,MAX_FILE=2100000;
const fail=msg=>{throw Error(msg)};
function wrap(raw,qa){if(typeof raw!=='string'||raw.length>MAX)fail('저장 크기 오류');return JSON.stringify({format:FORMAT,scope:qa?'qa':'normal',payload:raw})}
function read(text,qa){if(typeof text!=='string'||text.length>MAX_FILE)fail('백업 파일 크기 초과');const v=JSON.parse(text);if(!v||typeof v!=='object'||Array.isArray(v))fail('백업 파일 형식 오류');
if(!Object.hasOwn(v,'format')){if(text.length>MAX)fail('저장 크기 오류');return {raw:text,scope:'legacy',warning:'이전 형식 백업은 일반/QA 출처를 확인할 수 없습니다. 원본을 확인했나요?'};}
if(v.format!==FORMAT||Object.keys(v).sort().join(',')!=='format,payload,scope'||!['qa','normal'].includes(v.scope)||typeof v.payload!=='string'||v.payload.length>MAX)fail('백업 파일 형식 오류');
if(v.scope==='qa'&&!qa)fail('QA 전용 백업은 일반 플레이로 가져올 수 없습니다. ?qa=1에서만 복원하세요.');
return {raw:v.payload,scope:v.scope,warning:qa&&v.scope==='normal'?'일반 백업의 사본을 QA 슬롯에 가져옵니다. 일반 저장은 변경되지 않습니다.':null};}
const api={wrap,read,MAX_FILE};g.TinyBackupFile=api;if(typeof module!=='undefined')module.exports=api;
})(globalThis);
