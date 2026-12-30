# ASHEN WATCH — YAR061 / 1.0.0 RC2 QA
2026-12-30. Base: original YAR060 split release. External QA report and actual two B-01 checkpoint JSONs retained without modification. This is a fix candidate, not an approved release.

## External findings and changes
- B-01 P0: human Stage 4, stock [10,37,14,130,0], worker cost [30,0,10,0,0]; orc Stage 6, stock [30.6,22,4.2,80.8,104], worker cost [26,0,14,0,0]. Both have 0 living player units and empty queue. RC1 restored and checkEnd() remained active. RC2 checks every resource, living units, paid queue, currently trainable affordable types and potential facility production (paid or affordable facility and unit). Existing territorial defeat and victory checks have precedence. No free assets or units. On terminal no-recovery, DEFEAT immediately, including old paused saves, and autosave only new slot. Restart same stage/history. No live units but sufficient resources or paid queue is not defeat.
- B-02: Korean title particles fixed.
- B-03: malformed JSON message localized; explicit Korean validation reasons preserved.
- B-04: all end dialogs have JSON backup action, including CAMPAIGN COMPLETE, without changing state.
- B-05: two-line labels, compact names for narrow layout, full name retained in tooltip. No scrolling.
- Q05: persistent instruction to select 3+ non-healer troops, use confirmation movement and then confirm; button emphasized. Manual confirmation remains mandatory; no automatic war or ownership change.
- Version 61, old slot v60 first, legacy v59 etc supported. No economic/combat stat or asset change.

## New internal evidence
| Test | Result | Method |
|---|---|---|
| B-01 original two external saves | PASS | Original RC1 source checkEnd leaves both running; RC2 load old v60 slot immediately DEFEAT, save new slot, preserves old slot, same-stage restart with 3 workers and history, no ledger errors. Node control and Chromium actual file import/restart. |
| B-01 21 edge cases | PASS | 3 races × 7 scenarios; broke, affordable worker/queue, already paid queue/no stock, surviving worker, surviving soldier, irrelevant construction, already won. Controlled state, not campaign play. |
| B-02/B-03 | PASS | Actual title buttons/invalid JSON input in memory-loaded Chromium. |
| B-04 | PASS | Controlled final victory state and actual JSON file download in Chromium, win state preserved. |
| B-05 | PASS | 3 races × 3 resolutions at Stage 10, DOM label clipping check 0, document scroll equals viewport. |
| Q05 help | PASS (logic) | Controlled objective ownership test confirms instruction and button; full actual Q05 route retest by external QA. |
| Q04 v59 fixture | PASS | Original v59 JS creates Stage1, trains a worker normally, advances 150 ticks, exports v59 QA JSON. RC2 imports in Chromium, four workers. In mock Map, legacy button migrates v59 slot to v61 and old slot unchanged. |
| Existing guard / v33–60 migration | PASS | final61.js, regression61.js, migration61.js; 12 invalid saves, 9 initial states, three historical endings, 9→10 & defeat/restart. |
| Combat / siege / front / muster | PASS | Four JSON outputs byte-for-byte equal to RC1 historical test outputs. 18 siege cases; controlled tests. |
| Assets | PASS | 269 manifest hashes, 211 PNG, 37 WAV, 251 HTTP resources via Python client. |
| Browser JavaScript errors | 0 | In memory-loaded Chromium above. |

## Boundaries
Real local HTTP Chromium navigation is blocked by administrator. Memory-loaded UI test supplies the same code/CSS with test-only data URI image mapping and mock storage; not evidence of RC2 live external asset fetch or native browser persistence. RC1 external QA verified real live loading and reload, but this is not a fresh RC2 PASS. External re-QA B-01 and Q04 are release gates; B-02–05 and Q05 guidance short checks. No full RC2 campaign replay required unless regression found. Q09 tactics comparison / Q11 actual user hardware FPS / Q14 listening and optional remaining Q items stay explicitly unverified. Balance feedback (late resource surplus, automation rewards) deferred to post-release, not changed. No direct live deployment performed.

Evidence: tests/results/yar061/softlock.json, browser-memory.json, browser.json, migration-fixture59.json, fixture59-qa.json, original two checkpoints, final-guards.json, regression.json, four combat regression JSONs, http.json. Scripts tests/softlock61.js (argument original RC1 game.js), tests/make-v59-fixture61.js (argument original v59 game.js), tests/migration-fixture61.js, tests/browser-memory61.py. Original full external report docs/history/YAR060-RC/EXTERNAL-QA-REPORT.md.
