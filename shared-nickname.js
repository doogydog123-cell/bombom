// Account-wide nickname, shared across BOMBOM games.
import {doc,getDocFromServer,runTransaction,serverTimestamp} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js';
export const validName=n=>typeof n==='string'&&/^[가-힣A-Za-z0-9]{1,8}$/.test(n);
const profile=(db,uid)=>doc(db,'users',uid);
export async function claimName(db,uid,name){
 if(!validName(name))throw Error('잘못된 닉네임');
 return runTransaction(db,async tx=>{
  const ref=profile(db,uid),s=await tx.get(ref),old=s.data()?.nickname;
  if(validName(old))return old;
  tx.set(ref,{nickname:name,nicknameCreatedAt:serverTimestamp()},{merge:true});return name;
 });
}
export async function sharedName(db,uid){
 const p=await getDocFromServer(profile(db,uid));if(validName(p.data()?.nickname))return p.data().nickname;
 const refs=['minesweeperRankings','oneLineRankings','sweetCrushRankings'].map(c=>doc(db,c,uid));
 refs.push(doc(db,'users',uid,'saves','oneline'));
 const rows=await Promise.all(refs.map(r=>getDocFromServer(r)));
 const old=rows.map(r=>r.data()?.nickname).find(validName);
 return old?claimName(db,uid,old):'';
}
