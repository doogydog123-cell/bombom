// Presentation only: reward counts and challenge access. Keep existing settlement APIs.
const s=document.createElement('style');s.id='challengeUI115';s.textContent=`
#lobby #featureBody .rewardHead936{grid-template-columns:44px minmax(0,1fr) auto 44px!important;gap:5px!important}
#lobby #featureBody .rewardHead936.boxHead115{grid-template-columns:44px minmax(0,1fr) 44px!important}
#lobby #featureBody .rewardCount936{white-space:nowrap;min-width:24px;text-align:center}
#lobby #featureBody .rewardInfo936 strong,#lobby #featureBody .rewardInfo936 small{overflow-wrap:anywhere;white-space:normal}
#lobby #featureBody .periodCount115{font-size:12px;color:#ffe5b0;background:#754b32;border-radius:10px;padding:2px 6px;margin-left:5px}
#lobby #featureBody .boxHead115+.ux125actions{grid-template-columns:minmax(0,1fr)!important}
#lobby #featureBody .boxRoute115{margin:5px 0}#lobby #featureBody .boxRoute115 .rwInfo{padding:6px 0}
#lobby #featureBody .challengeHistory936{padding:0 7px!important}
#lobby #featureBody .challengeHistory936 summary{min-height:44px;display:flex;align-items:center;gap:6px;cursor:pointer}
#lobby #featureBody .challengeHistory936 summary:before{content:'▸'}#lobby #featureBody .challengeHistory936[open] summary:before{content:'▾'}
#lobby #featureBody .challengeHistory936[open]>small{display:block;padding-bottom:7px}
#lobby #featureBody .raidTile936 img{height:clamp(36px,7dvh,60px)!important}
#lobby #featureBody .raidTile936{padding:4px!important;gap:2px!important}
#lobby #featureBody .challengePage936{gap:4px!important}
@media(max-height:700px){#lobby #featureView #featureBody:has(>.rewardNav936,>.challengeNav937){overflow-y:auto!important;overflow-x:hidden!important}#lobby #featureView #featureBody:has(>.rewardNav936,>.challengeNav937)>.ux125fixed{max-height:none!important;overflow:visible!important;flex:none!important}#lobby #featureView #featureBody:has(>.rewardNav936,>.challengeNav937)>.ux125scroll{flex:0 0 auto!important;min-height:80px!important;max-height:none!important;overflow:visible!important}}
`;document.head.append(s);
