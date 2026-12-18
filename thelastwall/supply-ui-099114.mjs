// Display rules scoped to skill, supply, permanent growth, and the shop.
const style=document.createElement('style');style.id='supplyUI114';style.textContent=`
#lobby #featureBody>.ux125fixed[data-menu=skill11] .engOverview943{display:grid!important;grid-template-columns:1fr 1fr;gap:4px!important}
#lobby #featureBody>.ux125fixed[data-menu=skill11] .engOverview943 strong{font-size:14px!important;align-self:center}
#lobby #featureBody>.ux125fixed[data-menu=skill11] .engOverview943 small{text-align:right;font-size:12px!important;align-self:center}
#lobby #featureBody>.ux125fixed[data-menu=skill11] button,#lobby #featureBody>.draw944 button{min-height:44px!important;height:44px!important;font-size:12px!important}
#lobby #featureBody>.draw944{height:52px!important;min-height:52px!important}
#lobby #featureBody>.draw944 strong{font-size:12px!important;white-space:normal;line-height:1.3}
#lobby #featureBody .skillGrid944{grid-auto-rows:102px!important}
#lobby #featureBody .skillGrid944>.skillTile944{height:102px!important;min-height:102px!important;max-height:none!important;gap:3px!important}
#lobby #featureBody .skillGrid944>.skillTile944 img{width:46px;height:46px}
#lobby #featureBody .skillGrid944>.skillTile944 strong{font-size:12px!important;white-space:normal!important;overflow:visible!important;overflow-wrap:anywhere;line-height:1.2}
#lobby #featureBody .skillGrid944>.skillTile944 small{font-size:11px!important;white-space:normal!important;overflow:visible!important;line-height:1.2}
#lobby #featureBody>.ux125fixed[data-menu=gear68] .tabs944 button{min-height:44px!important;height:44px!important;font-size:12px!important}
#lobby #featureBody>.ux125fixed[data-menu=gear68] .slots944 button{height:54px!important;min-height:54px!important;min-width:0!important}
#lobby #featureBody>.ux125fixed[data-menu=gear68]>button{min-height:44px!important;font-size:12px!important}
#lobby #featureBody>.ux125scroll[data-menu=gear68] .card944{height:auto!important;min-height:155px!important;padding:7px 5px!important;gap:5px!important;justify-content:flex-start}
#lobby #featureBody>.ux125scroll[data-menu=gear68] .card944 :is(strong,small){font-size:12px!important;line-height:1.3!important;display:block!important;min-height:0!important;overflow:visible!important;overflow-wrap:anywhere}
#lobby #featureBody>.ux125scroll[data-menu=gear68] .card944 button{height:auto!important;min-height:44px!important;font-size:12px!important;margin-top:auto!important;padding:4px!important}
#lobby #featureBody .supplyStatus114,#lobby #featureBody .baseNote114{border:1px solid #536a7c;border-radius:7px;padding:0 8px;margin:5px 0;color:#c6d5df;font-size:12px;line-height:1.5}
#lobby #featureBody :is(.supplyStatus114,.baseNote114) summary{min-height:44px;display:flex;align-items:center;cursor:pointer;color:#dfebef}
#lobby #featureBody :is(.supplyStatus114,.baseNote114) summary:before{content:'▸';margin-right:7px}
#lobby #featureBody :is(.supplyStatus114,.baseNote114)[open] summary:before{content:'▾'}
#lobby #featureBody :is(.supplyStatus114,.baseNote114) p{margin:0 0 8px;overflow-wrap:anywhere}
#lobby #featureBody:has(>.ux125fixed:is([data-menu=gear68],[data-menu=growth]),>.compactTop933 .shopTabs937)>.growthNav937{height:52px!important;min-height:52px!important;max-height:52px!important}
#lobby #featureBody:has(>.ux125fixed:is([data-menu=gear68],[data-menu=growth]),>.compactTop933 .shopTabs937)>.growthNav937 button{min-height:44px!important;font-size:12px!important}
#lobby #featureBody>.compactTop933:has(.shopTabs937){max-height:none!important;overflow:visible!important}
#lobby #featureBody .shopTabs937 button,#lobby #featureBody .odds946{min-height:44px!important;font-size:12px!important}
#lobby #featureBody .shopTabs937{gap:4px!important}
#lobby #featureBody>.compactList933:has([data-shop937]) .feature small{font-size:12px!important;line-height:1.4!important;overflow-wrap:anywhere}
#lobby #featureBody>.compactList933:has([data-shop937]) .feature button{min-height:44px!important;font-size:12px!important}
#lobby #featureBody .baseMetrics114{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px}
#lobby #featureBody .baseMetrics114>div{border:1px solid #536a7c;border-radius:7px;background:#253943;padding:7px;text-align:center;display:grid;gap:3px}
#lobby #featureBody .baseMetrics114 small{font-size:12px;color:#c1d0da}#lobby #featureBody .baseMetrics114 strong{font-size:17px;color:#ffe0aa;font-variant-numeric:tabular-nums}
#lobby #featureBody .baseProgress114{display:flex;justify-content:space-between;align-items:center;gap:6px;padding:4px 2px;flex-wrap:wrap}#lobby #featureBody .baseProgress114 strong{font-size:13px}#lobby #featureBody .baseProgress114 small{font-size:12px;color:#c1d0da}
#lobby #featureBody .baseGrid114{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px}
#lobby #featureBody .baseCard114{display:grid;gap:4px;border:1px solid #647b82;border-radius:7px;background:#263a43;padding:8px;min-width:0;align-content:start}
#lobby #featureBody .baseCard114 strong{font-size:14px;color:#ffe0aa}#lobby #featureBody .baseCard114 small{font-size:12px;line-height:1.35}
#lobby #featureBody .baseCard114 button{min-height:44px!important;font-size:12px!important}
.modal944 .detail944 button,.modal944 .rwModalBox>button{min-height:44px!important;font-size:12px!important;white-space:normal!important}
@media(min-width:700px){#lobby #featureBody .skillGrid944{grid-template-columns:repeat(5,minmax(0,1fr))!important}#lobby #featureBody>.ux125scroll[data-menu=gear68] .cards944{grid-template-columns:repeat(4,minmax(0,1fr))!important}#lobby #featureBody .shopTabs937{grid-template-columns:repeat(6,minmax(0,1fr))!important}#lobby #featureBody .baseGrid114{grid-template-columns:repeat(4,minmax(0,1fr))}}
@media(max-width:350px){#lobby #featureBody>.ux125scroll[data-menu=gear68] .cards944{grid-template-columns:repeat(2,minmax(0,1fr))!important}#lobby #featureBody>.ux125fixed[data-menu=gear68] .slots944{grid-template-columns:repeat(3,minmax(0,1fr))!important}}
@media(max-height:700px){#lobby #featureView #featureBody:has(>.ux125fixed:is([data-menu=skill11],[data-menu=gear68],[data-menu=growth]),>.compactTop933 .shopTabs937){overflow-y:auto!important;overflow-x:hidden!important}#lobby #featureView #featureBody>.ux125fixed:is([data-menu=skill11],[data-menu=gear68],[data-menu=growth]){max-height:none!important;overflow:visible!important}#lobby #featureView #featureBody>.ux125scroll:is([data-menu=skill11],[data-menu=gear68],[data-menu=growth]),#lobby #featureView #featureBody:has(>.compactTop933 .shopTabs937)>.compactList933{flex:0 0 auto!important;min-height:100px!important;max-height:none!important;overflow:visible!important}}

#lobby #featureBody .tabs944 button:not(.on),#lobby #featureBody .slots944 button:not(.on){background:linear-gradient(#304650,#1c2c36)!important;color:#f3e8d3!important;border-color:#536b79!important}
#lobby #featureBody .tabs944 button.on,#lobby #featureBody .slots944 button.on{background:#695336!important;border-color:#e3bd7e!important;color:#fff0cf!important}
#lobby #featureBody>.draw944 button:disabled,#lobby #featureBody .card944 button:disabled,#lobby #featureBody .baseCard114 button:disabled{opacity:1!important;background:#23333e!important;color:#bac7cf!important;border-color:#536776!important}
#lobby #featureBody>.compactTop933:has(.shopTabs937)>.compactHero937{background-image:linear-gradient(90deg,#14232dfa,#14232d99),url('assets/menus095/shop.webp')!important}
#lobby #featureBody>.compactList933:has([data-shop937]) .compactGrid933:has(>:not([hidden])):not(:has(>:not([hidden])~:not([hidden])))>:not([hidden]){grid-column:1/-1}
`;document.head.append(style);
