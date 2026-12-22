'use strict';
// YAR59: UI-only illustrations. Never alter item definition, sockets, drops or world sprites.
(()=>{const A=HB.ItemArt59={};
A.sources=(kind,role='icon')=>{
 const v=['icon','grid','detail'].includes(role)?role:'icon',a=HB.ITEM_ART;
 return [...new Set([a.illustration65?.[kind]?.[v],a.illustration59?.[kind]?.[v],v==='icon'?null:a[v]?.[kind],HB.INVENTORY_ICONS[kind],a.illustration65?.[kind]&&v==='icon'?a.detail?.[kind]:null].filter(Boolean))];
};
A.render=(img,kind,role,onMissing)=>{
 const urls=A.sources(kind,role),token={};img._art59=token;let i=0;
 const next=()=>{
  if(img._art59!==token)return;
  if(i>=urls.length){img.onerror=null;onMissing?.();return;}
  img.onerror=next;img.src=urls[i++];
 };
 next();return urls.length>0;
};
})();
