import {signature} from './hero-models951.mjs';
export const GUNS=new Set(['Pistol','Rifle','Shotgun','SMG']);
export function clipFor(s,clips){
 const hero=signature(s.model)||['survivor','hero-lis','hero-warden'].includes(s.model),gun=GUNS.has(s.weapon),stab=['Knife','Spear'].includes(s.weapon);
 if(!hero&&s.state==='attack'){const special=s.attackKind==='charge'?'Charge':s.attackKind==='cast'?'Cast':s.attackKind==='shoot'?'Shoot':null;if(special&&clips.has(special))return special;}
 const a=({walk:hero&&gun?['Walk_Gun','Walk','Run_Gun']:['Walk','Run'],idle:hero&&gun?['Idle_Gun','Idle']:['Idle'],run:hero&&gun?['Run_Gun','Run']:s.model==='crawler'?['Crawl','Run']:hero?['Run','Walk']:['Run_Arms','Run','Walk'],attack:hero?(gun?(s.moving?['Run_Gun','Idle_Gun']:['Idle_Gun','Idle']):stab?(s.moving?['Run_Stab','Stab']:['Stab','Punch']):(s.moving?['Run_Slash','Slash']:['Slash','Punch'])):s.model==='crawler'?['Crawl','Idle']:['Punch','Idle_Attack','Run_Attack'],hit:['HitReact'],death:['Death']})[s.state]||['Idle'];
 return [...a,'Idle'].find(n=>clips.has(n))||clips.keys().next().value
}
export function motionKey(s,clip){return [clip,s.state,['hit','attack','death'].includes(s.state)?s.event??0:0].join(':')}
export function oneShot(s,clip){return s.state==='death'||s.state==='hit'||s.state==='attack'&&['Punch','Slash','Stab','Cast','Shoot'].includes(clip)}
