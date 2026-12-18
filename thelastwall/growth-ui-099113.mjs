// Display-only growth UI adjustments. Installed after the existing UI and flow modules.
const style=document.createElement('style');style.id='growthUI113';style.textContent=`
#lobby #featureView #featureBody>.ux125fixed[data-menu=gear] .ux125gearhead{grid-template-columns:minmax(0,36fr) minmax(0,64fr)!important;height:190px!important;max-height:none!important;overflow:visible!important}
#lobby #featureView #featureBody>.ux125fixed[data-menu=gear] .ux125slots{grid-template-rows:repeat(3,minmax(44px,1fr)) 44px!important;overflow:visible!important}
#lobby #featureView #featureBody>.ux125fixed[data-menu=gear] .ux125slot{grid-template-columns:26px minmax(0,1fr)!important;grid-template-rows:1fr 1fr!important;column-gap:4px!important;padding:3px 4px!important;min-height:44px!important;justify-items:start!important}
#lobby #featureView #featureBody>.ux125fixed[data-menu=gear] .ux125slot .art96{width:24px!important;height:24px!important}
#lobby #featureView #featureBody>.ux125fixed[data-menu=gear] .ux125slot strong{font-size:12px!important;line-height:1.15!important;white-space:nowrap!important}
#lobby #featureView #featureBody>.ux125fixed[data-menu=gear] .ux125slot small{font-size:11px!important;line-height:1.2!important;letter-spacing:0!important;white-space:nowrap!important;overflow:visible!important;text-overflow:clip!important}
#lobby #featureView #featureBody>.ux125fixed[data-menu=gear] .gearWeapon942{min-height:44px!important}
#lobby #featureView #featureBody .gearMetrics941 :is(strong,small){font-size:12px!important;line-height:1.3!important;white-space:nowrap}
#lobby #featureView #featureBody>.ux125fixed[data-menu=gear] .gearFallbackLabel943{font-size:10px!important;line-height:1.3!important}
#lobby #featureView #featureBody>.ux125scroll[data-menu=gear] .ux125item strong{font-size:11px!important}
#lobby #featureView #featureBody>.ux125scroll[data-menu=gear] .ux125item small{font-size:11px!important}
#lobby #featureView #featureBody>.ux125scroll[data-menu=gear] .ux125filters button{min-width:44px!important;min-height:44px!important}
#lobby #featureView #featureBody>.ux125scroll[data-menu=gear] .ux125filters .picker944{min-height:44px!important}
#lobby #featureView #featureBody>.ux125fixed[data-menu=heroes] .ux125herohead.hero946{height:clamp(174px,22dvh,205px)!important}
#lobby #featureView #featureBody>.ux125fixed[data-menu=heroes] .hero946 .ux125heroinfo button{min-height:44px!important}
#lobby #featureView #featureBody>:is(.ux125fixed[data-menu=gear],.ux125fixed[data-menu=heroes],.ux125fixed[data-menu=eng11]) :is(.ux125actions,.ux125tabs,.challengeActions936) button{min-height:44px!important;font-size:12px!important}
#lobby #featureView #featureBody>.ux125fixed[data-menu=eng11] .engOverview943 button{min-height:44px!important;font-size:12px!important;padding:4px 8px!important}
#lobby #featureView #featureBody>.ux125scroll[data-menu=eng11] .engCategory943 button.engCard943{height:clamp(106px,13.5dvh,132px)!important;min-height:106px!important;gap:3px!important}
#lobby #featureView #featureBody>.ux125scroll[data-menu=eng11] .engCard943 img{height:clamp(40px,6dvh,56px)!important}
#lobby #featureView #featureBody>.ux125scroll[data-menu=eng11] .engCard943 strong{font-size:13px!important}
#lobby #featureView #featureBody>.ux125scroll[data-menu=eng11] .engCard943 small{font-size:11px!important}
#lobby #featureView #featureBody .researchNote113{margin:4px 0 0;border:1px solid #536a7c;border-radius:7px;padding:0 8px;color:#b9cbd6;font-size:12px;line-height:1.5}
#lobby #featureView #featureBody .researchNote113 summary{cursor:pointer;min-height:44px;display:flex;align-items:center;color:#deebf1}
#lobby #featureView #featureBody .researchNote113 p{margin:0 0 8px}
#lobby #featureView #featureBody:has(>.ux125fixed:is([data-menu=gear],[data-menu=heroes],[data-menu=eng11]))>.growthNav937{height:52px!important;min-height:52px!important;max-height:52px!important}
#lobby #featureView #featureBody:has(>.ux125fixed:is([data-menu=gear],[data-menu=heroes],[data-menu=eng11]))>.growthNav937 button{min-height:44px!important}
.gearModal942 .ux125detail button,.gearModal942 .rwModalBox>button,.modal944 .panel947 button{min-height:44px!important}
@media(min-width:700px){#lobby #featureView #featureBody>.ux125scroll[data-menu=eng11] .engCategory943{grid-template-columns:repeat(4,minmax(0,1fr))!important}#lobby #featureView #featureBody>.ux125scroll[data-menu=gear] .ux125grid{grid-template-columns:repeat(7,minmax(0,1fr))!important}#lobby #featureView #featureBody>.ux125scroll[data-menu=heroes] .collection946{grid-template-columns:repeat(7,minmax(0,1fr))!important}}
@media(max-width:370px){#lobby #featureView #featureBody>.ux125fixed[data-menu=gear] .ux125gearhead{grid-template-columns:minmax(0,30fr) minmax(0,70fr)!important}#lobby #featureView #featureBody>.ux125fixed[data-menu=gear] .ux125slot{grid-template-columns:22px minmax(0,1fr)!important;column-gap:2px!important;padding:3px 2px!important}#lobby #featureView #featureBody>.ux125fixed[data-menu=gear] .ux125slot .art96{width:21px!important;height:21px!important}#lobby #featureView #featureBody>.ux125scroll[data-menu=gear] .ux125grid{grid-template-columns:repeat(4,minmax(0,1fr))!important}#lobby #featureView #featureBody .gearMetrics941 :is(strong,small){font-size:11px!important}}
@media(max-height:700px){#lobby #featureView #featureBody:has(>.ux125fixed:is([data-menu=gear],[data-menu=heroes],[data-menu=eng11])){overflow-y:auto!important;overflow-x:hidden!important}#lobby #featureView #featureBody>.ux125fixed:is([data-menu=gear],[data-menu=heroes],[data-menu=eng11]){max-height:none!important;overflow:visible!important}#lobby #featureView #featureBody>.ux125scroll:is([data-menu=gear],[data-menu=heroes],[data-menu=eng11]){flex:0 0 auto!important;min-height:110px!important;max-height:none!important;overflow:visible!important}#lobby #featureView #featureBody>.ux125fixed[data-menu=heroes] .hero946 .ux125heroinfo{overflow:visible!important}#lobby #featureView #featureBody>.ux125fixed[data-menu=heroes] .ux125herohead.hero946{height:auto!important;min-height:174px!important}#lobby #featureView #featureBody>.ux125fixed[data-menu=heroes] .ux125portrait{max-height:174px!important}}
@media(min-width:371px) and (max-width:699px) and (min-height:800px){#lobby #featureView #featureBody>.ux125scroll[data-menu=heroes] .collection946 .ux125item .ux125portrait{height:clamp(50px,7dvh,66px)!important}}
`;document.head.append(style);
