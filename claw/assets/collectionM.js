(() => {
 const localKey = 'claw:collection:local:v1';
 const isId = id => typeof id === 'string' && /^v16_[0-9]{1,6}$/.test(id);
 const caught = list => Array.isArray(list) ? new Set(list.filter(isId)) : new Set();

 function local() {
  try { return caught(JSON.parse(localStorage.getItem(localKey))); }
  catch { return new Set(); }
 }
 function addLocal(id) {
  if (!isId(id)) return;
  const ids = local();
  if (ids.has(id)) return;
  ids.add(id);
  localStorage.setItem(localKey, JSON.stringify([...ids]));
 }
 function readCheckpointCache(uid) {
  try {
   const entry = JSON.parse(localStorage.getItem('bb:3:claw:' + uid));
   return { entry, ids: caught(JSON.parse(entry?.raw ?? 'null')?.caught) };
  } catch { return { entry: null, ids: new Set() }; }
 }
 const site = /^https?:$/.test(location.protocol) && location.pathname.split('/').filter(s=>s&&!s.endsWith('.html')).pop()==='claw';

 async function forCatalog() {
  if (!site) return local();
  const api=await import(new URL('../checkpoint.js?v=claw3',location.href).href);
  const { uid, f, db, check }=await api.connect();
  const cached=readCheckpointCache(uid);
  if (!f) return cached.ids;
  let data;
  try {
   const snapshot=await f.getDocFromServer(f.doc(db,'users',uid,'checkpoints','claw'));
   check();
   data=snapshot.data();
  } catch(error){
   if(!cached.entry)throw error;
   check();
   return cached.ids;
  }
  if (!data) return cached.entry?.dirty?cached.ids:new Set();
  let bytes=data.bytes.toUint8Array();
  if(data.encoding==='gzip'){
   const decoded=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
   bytes=new Uint8Array(await new Response(decoded).arrayBuffer());
  }
  check();
  const ids=caught(JSON.parse(new TextDecoder('utf8',{fatal:true}).decode(bytes)).caught);
  if(cached.entry?.dirty&&cached.entry.rev===data.revision)for(const id of cached.ids)ids.add(id);
  return ids;
 }
 window.ClawCollection={localKey,isId,addLocal,forCatalog};
})();

