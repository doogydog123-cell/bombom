# ORDR v0.9.78 — ID inventory audit

Unique skill IDs: 814; code text hits: 812; missing text IDs: 2. Traits: 60; missing text IDs: 1. Text presence is not implementation or functional validation.

## Unregistered traits

- A130 특성강화 :: 리턴 쇼크

## Unregistered non-trait IDs

- A0LQ 경단먹이기(Q) — 오타마 - 특수

## v0.9.71 verified scope

Plant fixed rate, splash/critical, freeze, normal-line execute, sunflower timer; Fisher Tiger combat/aura; Byakuya, Tatsumaki and Higuma charge skills; Blackbeard shared quick trigger; Minozebra armor aura. Nami/Kuro already had underlying behavior. Unverified terrain movement, mana base rates and models remain partial. Focused isolated logic assertions: 27/27. Full browser gameplay not tested.

## v0.9.72 verified scope

Manual target selection, delayed split/lunch/biscuit/reveal, permanent satiety, regeneration, rage, existing token/gift/treasure links, passive regeneration auras. Three trait gates (A0SF, A1CW, A1BK) enable documented upgraded bonus components; base unenhanced stats not extracted and are provisional. Exact undocumented cast ranges, other regeneration stacking, and full browser tests remain pending. Isolated assertions 27/27.

## v0.9.73 verified scope

Timed Chopper/Usopp transformation logic; Chopper permanent state, Bonney and Marco trait gates; Goldenweek palette, Buggy split, Kalgara mana action, Yotsuba wisp, Kuma path transfer, Noah/Paimon/Yukari charge, Higuma burst, Yujiro casts and intimidation. Missing original form models, Hoof Palm, exact haste/attack/crit multipliers, wisp distribution and unenhanced trait stats are partial; no browser gameplay test. Isolated assertions 25/25.

## v0.9.74 verified scope

Sunny shared quick proc, Shiki timed rocks, Moria zombie, Sugar toy, Anya family attack, Gunko mode switch, unique box, Brulee and ancient ship UI, five partial trait gates. Missing summon limits, exact rock hit intervals, Gunko upgraded values and trait-specific missing abilities remain partial. Isolated assertions 16/16. Browser gameplay not tested.

## v0.9.75 verified scope

Iceberg six ship choices, 5-second cast and one-use state; Foxy eligible target and 50% win/loss; Gojo 50 damage ticks and continuous freeze, story excluded; flying visual height for extracted flight IDs (not terrain collision). Save graph round-trip and reset/sanitization of v0.9.72–75 unit state. Domain trigger mana, Foxy reward distribution/second-loss compensation, original terrain movement and remaining XP/satellite/transfer/synergy data are not verified. Traits without extracted upgraded stats intentionally remain unregistered. Isolated assertions 17/17. Browser/Firebase testing remains pending.

## v0.9.76 verified scope

Twelve trait gates with functional effects: Zeus, Franky general, Blackbeard, Sabo, Jinbe, plant shop, Kizaru, Rayleigh, Crocodile, Redfield, Tesoro, King. Local 2.331 extracted values take precedence; missing mechanics supplemented from ordsearch.net public character descriptions (version not guaranteed identical). Cross-version values, Sabo field tick cadence, Rayleigh loot, upgraded models and hero attributes remain partial. Source URLs: https://ordsearch.net/characters?query=%ED%82%B9 ; https://ordsearch.net/characters?query=%ED%82%A4%EC%9E%90%EB%A3%A8%EC%B4%88%EC%9B%94 ; https://ordsearch.net/iframe/character/198 ; https://ordsearch.net/iframe/character/204 ; https://ordsearch.net/characters/214 ; https://ordsearch.net/iframe/character/216 ; https://ordsearch.net/characters?query=%ED%81%AC%EB%A1%9C%EC%BB%A4%EB%8B%A4%EC%9D%BC%EC%A0%9C%ED%95%9C . Isolated assertions 29/29. Browser/Firebase testing remains pending.

## v0.9.77 verified scope

Tashigi training, provisional hero XP and growth, Shirahoshi level gates, Lucci awakened finger, Sanji trait buffs, Shiki fleet and ship consumption, Ryuma three craft synergies, York proxy attacks, Bonney meal. Public references: https://ordr.kr/character/TR27 ; https://ordsearch.net/characters/250 ; https://ordsearch.net/iframe/character/190 ; https://ordsearch.net/characters/371 ; https://ordsearch.net/characters?query=%EC%99%80%EB%85%B8%EC%BF%A0%EB%8B%88 ; https://ordsearch.net/characters?query=%ED%95%B4%EC%A0%81%EC%84%A0+%ED%9E%88%EB%93%A0 ; https://ordsearch.net/characters/200 . Original XP/stat formula, Bonney health consumption/rate, intermediate fleet tier, independent York/ship model, some form stats and Wano synergies remain provisional. A130 Return Shock, A14N satellite purchase, A0LQ multiplayer transfer intentionally not faked. Isolated assertions 29/29. Browser/Firebase not tested.

## v0.9.78 verified scope

Solo balance: normal enemy HP factors R33 0.98, R34 0.95, R35 0.90, R36 0.94, R37 0.97, R38 0.99, all difficulty multipliers retained; R35 35→40 seconds, same story objective/deadline round, same spawn counts and boss stats. Old saves migrated on load (HP ratios preserved and 5 seconds added only if currently R35). Verified original and patched enemyData across six difficulties and R31–40. A14N partial: Lilith/Atlas unique purchase and linked combat/charge; Mother Flame 90 mana over 3 seconds; original purchase cost, independent models, some aura/haste and XP formula unknown. Cost 3 wood each and +20% XP per satellite are provisional; known combat descriptions cross-referenced with https://ordr.kr/character/TR30 (2.323, not guaranteed 2.331). A130 and multiplayer A0LQ remain unresolved. Anya mana increment fix, airborne mouse/touch picking, prefiltered aura sources. Assertions 70/70; JS syntax passed. Real browser and Firebase not tested.
