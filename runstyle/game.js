
        (function () {
            'use strict';

            // ===== WebGL / Three.js 안전 초기화 체크 =====
            const errorFallback = document.getElementById('error-fallback');
            const errorFallbackMsg = document.getElementById('error-fallback-msg');
            function showFatalError(msg) {
                errorFallbackMsg.textContent = msg;
                errorFallback.classList.remove('hidden');
            }

            if (typeof THREE === 'undefined') {
                showFatalError('Three.js 라이브러리를 불러오지 못했습니다. 네트워크 상태를 확인한 뒤 새로고침 해주세요.');
                return;
            }

            const canvas = document.getElementById('game-canvas');
            let renderer;
            try {
                renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, powerPreference: 'high-performance' });
            } catch (err) {
                showFatalError('WebGL 컨텍스트를 생성할 수 없습니다: ' + (err && err.message ? err.message : 'Unknown error'));
                return;
            }

            renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
            renderer.setSize(window.innerWidth, window.innerHeight);
            renderer.shadowMap.enabled = false;

            // ===== 사운드 매니저 (Web Audio API 합성 효과음) =====
            class SoundManager {
                constructor() {
                    this.ctx = null;
                    this.muted = false;
                }
                unlock() {
                    if (!this.ctx) {
                        const AudioCtx = window.AudioContext || window.webkitAudioContext;
                        if (AudioCtx) {
                            try { this.ctx = new AudioCtx(); } catch (e) { this.ctx = null; }
                        }
                    }
                    if (this.ctx && this.ctx.state === 'suspended') {
                        this.ctx.resume().catch(function () {});
                    }
                }
                toggleMute() {
                    this.muted = !this.muted;
                    return this.muted;
                }
                playTone(freqStart, freqEnd, duration, type, volume) {
                    if (this.muted || !this.ctx) return;
                    try {
                        const now = this.ctx.currentTime;
                        const osc = this.ctx.createOscillator();
                        const gain = this.ctx.createGain();
                        osc.type = type || 'sine';
                        osc.frequency.setValueAtTime(freqStart, now);
                        osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);
                        gain.gain.setValueAtTime(volume || 0.12, now);
                        gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
                        osc.connect(gain);
                        gain.connect(this.ctx.destination);
                        osc.start(now);
                        osc.stop(now + duration);
                    } catch (e) {}
                }
                playMove() { this.playTone(260, 420, 0.08, 'triangle', 0.09); }
                playJump() { this.playTone(220, 560, 0.18, 'sine', 0.14); }
                playSuperJump() { this.playTone(280, 920, 0.28, 'triangle', 0.16); }
                playSlide() { this.playTone(200, 95, 0.14, 'sawtooth', 0.06); }
                playStar(combo) {
                    const base = 520 + Math.min(combo, 12) * 35;
                    this.playTone(base, base * 1.45, 0.11, 'sine', 0.13);
                }
                playPowerup() {
                    this.playTone(380, 760, 0.14, 'triangle', 0.14);
                    setTimeout(() => this.playTone(580, 1120, 0.18, 'triangle', 0.14), 90);
                }
                playBoost() {
                    this.playTone(180, 880, 0.3, 'sawtooth', 0.14);
                }
                playShieldBreak() {
                    this.playTone(420, 110, 0.24, 'square', 0.15);
                }
                playSmash() {
                    this.playTone(180, 55, 0.18, 'sawtooth', 0.16);
                }
                playFever() {
                    this.playTone(440, 660, 0.14, 'triangle', 0.15);
                    setTimeout(() => this.playTone(660, 880, 0.16, 'triangle', 0.15), 100);
                    setTimeout(() => this.playTone(880, 1320, 0.25, 'triangle', 0.15), 210);
                }
                playPhaseUp() {
                    this.playTone(330, 660, 0.18, 'triangle', 0.15);
                    setTimeout(() => this.playTone(495, 990, 0.22, 'triangle', 0.15), 110);
                    setTimeout(() => this.playTone(660, 1320, 0.3, 'sawtooth', 0.1), 220);
                }
                playCrack() { this.playTone(210, 65, 0.2, 'sawtooth', 0.14); }
                playWarning() {
                    this.playTone(880, 960, 0.08, 'square', 0.07);
                    setTimeout(() => this.playTone(880, 960, 0.08, 'square', 0.07), 130);
                }
                playSwap() {
                    this.playTone(600, 300, 0.13, 'triangle', 0.14);
                    setTimeout(() => this.playTone(300, 750, 0.16, 'triangle', 0.14), 100);
                }
                playCrash() { this.playTone(140, 35, 0.42, 'sawtooth', 0.22); }
            }
            const sfx = new SoundManager();

            // ===== 게임 상수 & 상태 변수 =====
            const LANE_WIDTH = 2.6;
            const LANES = [-LANE_WIDTH, 0, LANE_WIDTH];
            const INITIAL_SPEED = 24;
            const MAX_SPEED = 46;
            const GRAVITY = -48;
            const JUMP_VELOCITY = 17.2;
            const SUPER_JUMP_VELOCITY = 25.5;
            const TRACK_SEGMENT_LENGTH = 20;
            const TRACK_SEGMENT_COUNT = 8;

            const MAGNET_DURATION = 7.0;
            const BOOST_DURATION = 3.2;
            const GIANT_DURATION = 6.0;
            const SLOW_DURATION = 6.0;
            const DOUBLE_DURATION = 8.0;
            const FEVER_MAX = 20;
            const FEVER_DURATION = 7.0;
            const REVERSE_DURATION = 5.0;
            const POWER9={rocket:5,board:9,shoes:8,gold2:8};
            let rocketTimer=0,boardTimer=0,shoesTimer=0,gold2Timer=0,flightLanding=false,flightCooldown=0,flightCoinsIn=0,powerFxIn=0,extraGoldDistance=0,extraGoldCoins=0,treasureKey=false;
            const FLIGHT_HEIGHT=6.2;
            function resetPower9(){rocketTimer=boardTimer=shoesTimer=gold2Timer=flightCooldown=flightCoinsIn=powerFxIn=extraGoldDistance=extraGoldCoins=0;flightLanding=false;treasureKey=false;}
            function takePower9(type){
                if(type==='rocket'){if(rocketTimer>0||flightLanding||flightCooldown>0)return false;rocketTimer=POWER9.rocket;flightCoinsIn=.48;invulnTimer=Math.max(invulnTimer,.12);isGrounded=false;isSliding=false;isSlideHeld=false;playerVY=0;stompTimer=0;supportY=0;}
                else if(type==='board')boardTimer=POWER9.board;
                else if(type==='shoes')shoesTimer=POWER9.shoes;
                else if(type==='gold2')gold2Timer=POWER9.gold2;
                else if(type==='key'){if(treasureKey)return false;treasureKey=true;}
                else if(type==='cache'){if(!treasureKey)return false;treasureKey=false;awardCoins(12);score+=300;}
                else return false;
                return true;
            }
            function awardCoins(n,physical=n){starsCollected+=n;if(gold2Timer>0)extraGoldCoins+=2*n;petEarn23(physical);}
            function consumeGuard(){resetSkillStreak26();if(boardTimer>0){boardTimer=0;return true;}if(hasShield){hasShield=false;return true;}return false;}
            function tickPower9(dt){const was=rocketTimer>0;rocketTimer=Math.max(0,rocketTimer-dt);boardTimer=Math.max(0,boardTimer-dt);shoesTimer=Math.max(0,shoesTimer-dt);gold2Timer=Math.max(0,gold2Timer-dt);flightCooldown=Math.max(0,flightCooldown-dt);if(was&&rocketTimer===0){flightLanding=true;playerVY=-1;flightCooldown=8;}}
            function verticalPower9(dt,dz,oldX){if(rocketTimer>0){playerY+=Math.max(-13*dt,Math.min(13*dt,FLIGHT_HEIGHT-playerY));player.position.y=playerY;playerVY=0;isGrounded=false;supportY=0;invulnTimer=Math.max(invulnTimer,.12);return;}if(flightLanding)invulnTimer=Math.max(invulnTimer,.12);advanceVertical(dt,dz,oldX);if(flightLanding&&isGrounded){flightLanding=false;invulnTimer=Math.max(invulnTimer,1.5);}}
            function flightRewards(dt,pace){if(rocketTimer<=0)return;flightCoinsIn-=dt;if(flightCoinsIn<=0&&rocketTimer>.8){flightCoinsIn+=.32;const e=spawnStarLine(currentLane,-Math.max(9,pace*.38),1,FLIGHT_HEIGHT+1,2)[0];e.flightOnly=true;}}


            let gameState = 'START'; // START | PLAYING | GAMEOVER
            let score = 0;
            let bestScore = 0;
            try { bestScore = parseInt(localStorage.getItem('temple_runner_best') || '0', 10) || 0; } catch (e) { bestScore = 0; }
            let distance = 0;
            let starsCollected = 0;
            let combo = 0;
            let comboTimer = 0;

            let speed = INITIAL_SPEED;
            let currentLane = 1;
            let targetX = LANES[1];
            let playerY = 0;
            let supportY=0, roofDistance=0, platformReserve=0, platformPatterns=0, cameraElevation=0;let stompTimer=0;
            const platforms=[];
            let playerVY = 0;
            let isGrounded = true;
            let isSlideHeld = false;
            let isSliding = false;
            let runAnimTime = 0;

            let hasShield = false;
            let magnetTimer = 0;
            let boostTimer = 0;
            let giantTimer = 0;
            let slowTimer = 0;
            let doubleTimer = 0;
            let feverGauge = 0;
            let feverTimer = 0;
            let reverseTimer = 0;
            let invulnTimer = 0;

            let currentPhase = 1;
            let cameraTilt = 0;
            let windTiltTimer = 0;
            let windTiltTarget = 0;
            let shakeIntensity = 0;
            const baseFOV = 65;

            let spawnTimer = 0;
            const trackSegments = [];
            const entities = [];

            // ===== Three.js 씬 & 카메라 & 조명 =====
            const scene = new THREE.Scene();
            scene.background = new THREE.Color(0x0b0618);
            scene.fog = new THREE.FogExp2(0x130829, 0.0155);

            const camera = new THREE.PerspectiveCamera(baseFOV, window.innerWidth / window.innerHeight, 0.35, 220);
            camera.position.set(0, 5.2, 8.5);
            camera.lookAt(0, 1.6, -12);

            const ambientLight = new THREE.AmbientLight(0x8b5cf6, 0.72);
            scene.add(ambientLight);

            const dirLight = new THREE.DirectionalLight(0xfbbf24, 1.15);
            dirLight.position.set(12, 24, 18);
            scene.add(dirLight);

            const backLight = new THREE.DirectionalLight(0x22d3ee, 0.75);
            backLight.position.set(-14, 10, -25);
            scene.add(backLight);

            // 원경 네온 태양
            const sunGeo = new THREE.CircleGeometry(18, 32);
            const sunMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b, fog: false });
            const sunMesh = new THREE.Mesh(sunGeo, sunMat);
            sunMesh.position.set(0, 14, -140);
            scene.add(sunMesh);

            const sunRingGeo = new THREE.RingGeometry(19.5, 22.5, 32);
            const sunRingMat = new THREE.MeshBasicMaterial({ color: 0xec4899, side: THREE.DoubleSide, transparent: true, opacity: 0.55, fog: false });
            const sunRing = new THREE.Mesh(sunRingGeo, sunRingMat);
            sunRing.position.set(0, 14, -141);
            scene.add(sunRing);

            // ===== 공유 머티리얼 =====
            const matFloor = new THREE.MeshStandardMaterial({ color: 0x1e1633, roughness: 0.75, metalness: 0.15 });
            const matLaneLine = new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.55 });
            const matEdgeNeon = new THREE.MeshBasicMaterial({ color: 0xf59e0b });
            const matPillar = new THREE.MeshStandardMaterial({ color: 0x2a1d44, roughness: 0.65, metalness: 0.25 });
            const matTorch = new THREE.MeshBasicMaterial({ color: 0xfbbf24 });

            const matWall = new THREE.MeshStandardMaterial({ color: 0x3f1d38, emissive: 0x9f1239, emissiveIntensity: 0.35, roughness: 0.5 });
            const matBarricade = new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xb45309, emissiveIntensity: 0.55, roughness: 0.35 });
            const matHazard = new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0x991b1b, emissiveIntensity: 0.6, roughness: 0.35 });
            const matMovingBarrier = new THREE.MeshStandardMaterial({ color: 0xf43f5e, emissive: 0xbe123c, emissiveIntensity: 0.75, roughness: 0.3 });
            const matRail = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.8, roughness: 0.2 });

            const matJumpPad = new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x15803d, emissiveIntensity: 0.85 });
            const matBoostPad = new THREE.MeshStandardMaterial({ color: 0x06b6d4, emissive: 0x0284c7, emissiveIntensity: 0.9 });

            const matCrackedTile = new THREE.MeshStandardMaterial({ color: 0x7f1d1d, emissive: 0xdc2626, emissiveIntensity: 0.65, roughness: 0.6 });
            const matCrackedLine = new THREE.MeshBasicMaterial({ color: 0xfca5a5 });
            const matWarningLaser = new THREE.MeshBasicMaterial({ color: 0xff2244, transparent: true, opacity: 0.58 });
            const matChariotBody = new THREE.MeshStandardMaterial({ color: 0x18181b, emissive: 0xbe123c, emissiveIntensity: 0.7, metalness: 0.8, roughness: 0.2 });
            const matChariotSpike = new THREE.MeshBasicMaterial({ color: 0xfef08a });
            const matSwapGate = new THREE.MeshBasicMaterial({ color: 0xa855f7, transparent: true, opacity: 0.38, side: THREE.DoubleSide });
            const matSwapFrame = new THREE.MeshStandardMaterial({ color: 0x22d3ee, emissive: 0x9333ea, emissiveIntensity: 0.9 });

            const matStar = new THREE.MeshStandardMaterial({ color: 0xfde047, emissive: 0xf59e0b, emissiveIntensity: 0.9, metalness: 0.6, roughness: 0.2 });
            const matMagnet = new THREE.MeshStandardMaterial({ color: 0xe879f9, emissive: 0xa21caf, emissiveIntensity: 0.8 });
            const matShield = new THREE.MeshStandardMaterial({ color: 0x34d399, emissive: 0x059669, emissiveIntensity: 0.8 });
            const matGiant = new THREE.MeshStandardMaterial({ color: 0xf97316, emissive: 0xc2410c, emissiveIntensity: 0.85 });
            const matSlow = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.85 });
            const matDouble = new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xca8a04, emissiveIntensity: 0.9 });

            // ===== CARTOON REMASTER / actual skinned rig =====
            const player = new THREE.Group();
            const toonGradient = new THREE.DataTexture(new Uint8Array([92,92,92, 145,145,145, 205,205,205, 245,245,245]), 4, 1, THREE.RGBFormat);
            toonGradient.minFilter = toonGradient.magFilter = THREE.NearestFilter;
            toonGradient.generateMipmaps = false; toonGradient.needsUpdate = true;
            const toon = (color,skin=false) => new THREE.MeshToonMaterial({color,gradientMap:toonGradient,skinning:skin});
            const outlineMat = new THREE.MeshBasicMaterial({color:0x272535,side:THREE.BackSide});
            const skinOutline = new THREE.MeshBasicMaterial({color:0x272535,side:THREE.BackSide,skinning:true});
            const sphereGeo = new THREE.SphereGeometry(1,32,24);

            // 11.2 avatar renewal: original Quaternius Adventurer + modular character meshes (CC0),
            // transformed offline for RUN & STYLE. Source geometry only; no original animations included.
            // iPoly3D / Poly Pizza eyewear models are fitted to the renewed head sockets.

            const RAS_AVATAR_DATA=JSON.parse(window.__RAS23.RAS_AVATAR_DATA.join(""));delete window.__RAS23.RAS_AVATAR_DATA;

            const avatarGradient=new THREE.DataTexture(new Uint8Array([115,115,115, 165,165,165, 215,215,215, 255,255,255]),4,1,THREE.RGBFormat);
            avatarGradient.minFilter=avatarGradient.magFilter=THREE.NearestFilter;avatarGradient.generateMipmaps=false;avatarGradient.needsUpdate=true;
            const avatarGeoCache=new WeakMap();
            function unpackAvatar(str,Type){const b=atob(str),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new Type(u.buffer);}
            function decodeWeights14(str){const w=Float32Array.from(unpackAvatar(str,Uint16Array),v=>v/65535);for(let i=0;i<w.length;i+=4){const sum=w[i]+w[i+1]+w[i+2]+w[i+3];if(sum>0)for(let j=0;j<4;j++)w[i+j]/=sum;}return w;}
            function bakedGeometry(p){let g=avatarGeoCache.get(p);if(g)return g;g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(unpackAvatar(p.p,Float32Array),3));g.setAttribute('normal',new THREE.BufferAttribute(Float32Array.from(unpackAvatar(p.n,Int16Array),v=>v/32767),3));if(p.j){g.setAttribute('skinIndex',new THREE.BufferAttribute(unpackAvatar(p.j,Uint8Array),4));g.setAttribute('skinWeight',new THREE.BufferAttribute(decodeWeights14(p.w),4));}g.setIndex(new THREE.BufferAttribute(unpackAvatar(p.i,Uint16Array),1));g.computeBoundingSphere();avatarGeoCache.set(p,g);return g;}
            function newAvatarMaterial(c){return new THREE.MeshToonMaterial({color:c,gradientMap:avatarGradient,skinning:true});}
            function renewAvatar(a){
                const d=RAS_AVATAR_DATA.avatars[a.gender],m=a.rigMat,c=a.cosmetics;
                const boneByName=new Map(a.bones.map(b=>[b.name,b]));
                // Remove obsolete primitive body meshes and face ornaments; retain sockets and controllers.
                const keep=new Set([a.hat,a.band,a.jetpack,a.scarf,a.hairTail,c.cap,c.crown,c.wings,c.glasses,c.goggles,c.neckBand]);
                for(const l of a.limbs){keep.add(l.cargoPocket);keep.add(l.kneeGuard);}
                for(const o of [...a.root.children])if(o!==a.hip)a.root.remove(o);
                for(const b of a.bones)for(const o of [...b.children])if(!o.isBone&&!keep.has(o))b.remove(o);
                // Remove outdated geometric overlays and fill slots using actual baked models.
                for(const o of [a.hairTail,c.glasses,c.goggles])for(const k of [...o.children])o.remove(k);
                for(const l of a.limbs){for(const o of [l.cargoPocket,l.kneeGuard]){for(const k of [...o.children])o.remove(k);}}
                // The old procedural skin shares a canonical bone list with the new mesh. Use local bind inverses,
                // independent of the player's current world transform (including a later ghost construction).
                for(const b of a.bones){const p=d.rest[b.name],parent=d.rest[b.parent.name]||[0,0,0];b.position.set(p[0]-parent[0],p[1]-parent[1],p[2]-parent[2]);b.rotation.set(0,0,0);}
                a.hipRest=d.rest.pelvis[1];
                a.skeleton.boneInverses=a.bones.map(b=>{const p=d.rest[b.name];return new THREE.Matrix4().makeTranslation(-p[0],-p[1],-p[2]);});
                const palette={coat:0x277f78,pants:0x23354a,skin:0xdca781,face:0xdca781,skinShade:0xba846b,shirt:0xe5dfcb,trim:0xe7b956,hair:0x3f2b32,boot:0x594135,pack:0x99623b,strap:0x46332c,eye:0x302b32,sole:0x343642,upperDetail:0x245f61,lowerDetail:0x384657};
                for(const [key,color] of Object.entries(palette)){
                    if(m[key]){m[key].gradientMap=avatarGradient;m[key].color.setHex(color);}else m[key]=newAvatarMaterial(color);
                }
                // Static ornaments need their original (non-skinned) materials, not shared skinned variants.
                const visualMats={};for(const [key,color] of Object.entries(palette))visualMats[key]=newAvatarMaterial(color);
                for(const [key,color] of Object.entries({eyeOutline:0x332938,eyeWhite:0xfff6e4,iris:0x547e83,brow:0x493342,blush:0xde927d,smile:0x93483f}))visualMats[key]=new THREE.MeshBasicMaterial({color,skinning:true,side:THREE.DoubleSide});
                const skinMats=visualMats; // source body only; keep legacy socket material behavior intact
                a.renewMats=skinMats;
                const indexMap=RAS_AVATAR_DATA.names.map(n=>a.bones.indexOf(boneByName.get(n)));
                if(indexMap.some((v,i)=>v!==i))throw new Error('avatar canonical bone order mismatch');
                function makeGroup(spec){const group=new THREE.Group();a.root.add(group);for(const p of spec){const mesh=new THREE.SkinnedMesh(bakedGeometry(p),skinMats[p.m]);group.add(mesh);mesh.bind(a.skeleton,new THREE.Matrix4());mesh.frustumCulled=false;}group.visible=false;return group;}
                function makeVariants(list){const out=[];for(let i=0;i<list.length;i++){const spec=typeof list[i]==='number'?list[list[i]]:list[i];out.push(makeGroup(spec));}return out;}
                a.visualGroups={hair:makeVariants(d.hair),upper:makeVariants(d.upper),lower:makeVariants(d.lower),shoes:makeVariants(d.shoes)};
                for(const gs of Object.values(a.visualGroups))gs[0].visible=true;
                a.backpack=makeGroup(d.back[0]);a.backpack.visible=true;
                // Fitted accessories: hair/face dimensions are measured once from the source meshes.
                a.fit14=d.hair.map(parts=>{const hp=d.rest.head,points=[];for(const p of parts)if(p.m==='hair'&&unpackAvatar(p.p,Float32Array).length>540){const q=unpackAvatar(p.p,Float32Array);for(let i=0;i<q.length;i+=3)points.push([q[i]-hp[0],q[i+1]-hp[1],q[i+2]-hp[2]]);}const top=Math.max(...points.map(p=>p[1]));const bandY=Math.min(.285,top-.07);const slice=points.filter(p=>Math.abs(p[1]-bandY)<.055);const f=slice.length?slice:points;return {top,bandY,rx:Math.max(.185,...f.map(p=>Math.abs(p[0])))+.008,z0:Math.min(...f.map(p=>p[2])),z1:Math.max(...f.map(p=>p[2]))};});
                // Hat bottoms overlap the upper hair slightly; no floating hat, no hidden forehead ring.
                for(const o of [...a.band.children])a.band.remove(o);a.band.scale.set(1,1,1);a.band.position.set(0,0,0);const ring=new THREE.Mesh(new THREE.TorusGeometry(1,.045,8,48),m.trim);ring.rotation.x=Math.PI/2;a.band.add(ring);a.bandRing14=ring;
                a.hat.scale.setScalar(.73);c.cap.scale.setScalar(.72);c.crown.scale.setScalar(.67);
                // Collar is a fabric ring, not a filled oval. Place around the actual neck (head-local).
                a.neck.remove(c.neckBand);if(c.neckBand.parent)c.neckBand.parent.remove(c.neckBand);
                const collar=new THREE.Mesh(new THREE.TorusGeometry(1,.19,10,48),m.trim);collar.rotation.x=Math.PI/2;collar.scale.set(.108,.090,.10);collar.position.set(0,-.024,.012);a.neck.add(collar);c.neckBand=collar;
                a.scarf.position.set(.085,.135,.095);a.scarf.scale.setScalar(.52);
                a.jetpack.position.set(0,-.01,.23);a.jetpack.scale.setScalar(.78);c.wings.position.set(0,.04,.25);c.wings.scale.setScalar(.78);c.straps.visible=false;
                // Preserve the original IDs while adding six authentic eyewear meshes.
                a.eyewear14={};for(const [key,parts] of Object.entries(RAS_AVATAR_DATA.glasses)){const group=key==='glasses'?c.glasses:key==='goggles'?c.goggles:new THREE.Group();if(!group.parent)a.head.add(group);group.position.set(0,a.gender==='female'?.162:.166,-.223);group.scale.set(a.gender==='female'?.96:1,1,.88);for(const p of parts){const material=new THREE.MeshToonMaterial({color:p.color,gradientMap:avatarGradient});group.add(new THREE.Mesh(bakedGeometry(p),material));}group.visible=false;a.eyewear14[key==='glasses'?'face_glasses':key==='goggles'?'face_goggles':key]=group;}
                // Explicit source sole points; weighted y position gives a true contact height under joint motion.
                a.soles=d.soles.map(x=>unpackAvatar(x,Float32Array));a.shoeVariant=0;
                a.soleMatrices=a.bones.map(()=>new THREE.Matrix4());a.soleRows=a.bones.map(()=>new Float64Array(4));
                a.soleIndex=new Map(a.bones.map((b,i)=>[b,i]));
                a.root.updateMatrixWorld(true);
                return a;
            }
            function avatarSoleY(a){
                const {bones,soleMatrices,soleRows,soleIndex}=a;
                for(let i=0;i<bones.length;i++){const b=bones[i];b.updateMatrix();const p=soleIndex.get(b.parent);if(p===undefined)soleMatrices[i].copy(b.matrix);else soleMatrices[i].multiplyMatrices(soleMatrices[p],b.matrix);const e=soleMatrices[i].elements,bind=a.skeleton.boneInverses[i].elements,r=soleRows[i];r[0]=e[1];r[1]=e[5];r[2]=e[9];r[3]=e[13]+e[1]*bind[12]+e[5]*bind[13]+e[9]*bind[14];}
                const points=a.soles[a.shoeVariant]||a.soles[0];let bottom=Infinity;
                for(let i=0;i<points.length;i+=11){const x=points[i],y=points[i+1],z=points[i+2];let sy=0;for(let j=0;j<4;j++){const w=points[i+7+j];if(w===0)continue;const r=soleRows[points[i+3+j]];sy+=w*(r[0]*x+r[1]*y+r[2]*z+r[3]);}bottom=Math.min(bottom,sy);}
                return Number.isFinite(bottom)?bottom:0;
            }

            function makeAvatar(gender){
            const female=gender==='female';
            const root=new THREE.Group();root.name='avatar.'+gender;player.add(root);
            const rigMat = {coat:toon(0x277f78,true),pants:toon(0x23354a,true),sleeve:toon(0x277f78,true),skin:toon(0xdca17b,true),shirt:toon(0xead8b7),trim:toon(0xf9cb62),hair:toon(0x342738),boot:toon(0x594135),pack:toon(0x99623b),strap:toon(0x4c3432),face:toon(0xdca17b),eye:toon(0x27253a),white:toon(0xf5eee5)};
            function oval(parent,mat,x,y,z,sx,sy,sz,edge=true){
                const g=new THREE.Group();g.position.set(x,y,z);g.scale.set(sx,sy,sz);parent.add(g);
                const mesh=new THREE.Mesh(sphereGeo,mat);g.add(mesh);
                if(edge){const o=new THREE.Mesh(sphereGeo,outlineMat);o.scale.set(1.022,1.022,1.022);g.add(o);}
                return g;
            }
            function bone(parent,name,x,y,z){const b=new THREE.Bone();b.name=name;b.position.set(x,y,z);parent.add(b);return b;}
            const hip=bone(root,'pelvis',0,1.03,0);
            const spine=bone(hip,'spine',0,.11,0);
            const chest=bone(spine,'chest',0,.30,0);
            const neck=bone(chest,'neck',0,.30,0);
            const head=bone(neck,'head',0,.10,0);
            const limbs=[];
            for(const side of [-1,1]){
                const thigh=bone(hip,side<0?'thigh.L':'thigh.R',side*(female?.218:.205),-.025,0);
                const knee=bone(thigh,'knee.'+(side<0?'L':'R'),0,-.46,0);
                const ankle=bone(knee,'ankle.'+(side<0?'L':'R'),0,-.43,0);
                const shoulder=bone(chest,'shoulder.'+(side<0?'L':'R'),side*(female?.337:.40),.21,0);
                const elbow=bone(shoulder,'elbow.'+(side<0?'L':'R'),0,-.33,0);
                const wrist=bone(elbow,'wrist.'+(side<0?'L':'R'),0,-.29,0);
                limbs.push({side,thigh,knee,ankle,shoulder,elbow,wrist});
            }
            const bones=[];hip.traverse(o=>{if(o.isBone)bones.push(o);});bones.sort((a,b)=>RAS_AVATAR_DATA.names.indexOf(a.name)-RAS_AVATAR_DATA.names.indexOf(b.name));
            player.updateMatrixWorld(true);
            const skeleton=new THREE.Skeleton(bones);
            // Vertices are in bind-space; rings near each joint interpolate two bone weights.
            function tube(anchor, rings, mat){
                const origin=anchor.getWorldPosition(new THREE.Vector3());
                const p=[],idx=[],weights=[],faces=[];const N=28;
                rings.forEach((r,i)=>{
                    for(let j=0;j<N;j++){
                        const a=j/N*Math.PI*2;
                        const torso=anchor===hip;
                        const width=female?(torso?(r[0]<.10?1.02:r[0]<.33?.85:.86):anchor.name.startsWith('thigh')?.91:.86):1;
                        const depth=female?(torso?.94:.90):1;
                        p.push(origin.x+Math.cos(a)*r[1]*width,origin.y+r[0],origin.z+Math.sin(a)*r[2]*depth);
                        idx.push(bones.indexOf(r[3]),bones.indexOf(r[4]||r[3]),0,0);weights.push(1-(r[5]||0),r[5]||0,0,0);
                        if(i<rings.length-1){const k=i*N+j,l=i*N+(j+1)%N;faces.push(k,k+N,l,l,k+N,l+N);}
                    }
                });
                const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(p,3));geo.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(idx,4));geo.setAttribute('skinWeight',new THREE.Float32BufferAttribute(weights,4));geo.setIndex(faces);geo.computeVertexNormals();
                const mesh=new THREE.SkinnedMesh(geo,mat);root.add(mesh);mesh.bind(skeleton);mesh.frustumCulled=false;
                const og=geo.clone(), pos=og.attributes.position,norm=og.attributes.normal;
                for(let i=0;i<pos.count;i++)pos.setXYZ(i,pos.getX(i)+norm.getX(i)*.009,pos.getY(i)+norm.getY(i)*.009,pos.getZ(i)+norm.getZ(i)*.009);
                const outline=new THREE.SkinnedMesh(og,skinOutline);root.add(outline);outline.bind(skeleton);outline.frustumCulled=false;
                return mesh;
            }
            // Torso uses a continuous weighted mesh (hip, spine, chest, neck).
            tube(hip, [[-.18,.03,.03,hip],[-.12,.27,.19,hip],[0,.33,.22,hip],[.13,.31,.23,hip,spine,.65],[.28,.32,.24,spine,chest,.35],[.43,.38,.25,chest],[.57,.40,.23,chest],[.65,.24,.19,chest,neck,.35],[.70,.08,.08,neck],[.72,.015,.015,neck]],rigMat.coat);
            for(const l of limbs){
                const {thigh,knee,ankle,shoulder,elbow,wrist}=l;
                // Reverse downward ring order so the surface winding remains outward.
                tube(thigh, [[-.89,.055,.065,ankle],[-.82,.125,.13,ankle],[-.64,.14,.15,knee],[-.51,.15,.15,thigh,knee,.9],[-.46,.16,.16,thigh,knee,.5],[-.39,.17,.17,thigh,knee,.15],[-.22,.185,.18,thigh],[-.05,.20,.19,thigh],[.03,.08,.08,thigh],[.05,.015,.015,thigh]],rigMat.pants);
                tube(shoulder,[[-.39,.115,.115,shoulder,elbow,.9],[-.34,.14,.14,shoulder,elbow,.55],[-.27,.15,.15,shoulder,elbow,.1],[-.11,.18,.16,shoulder],[.02,.18,.16,shoulder],[.09,.10,.10,shoulder],[.11,.015,.015,shoulder]],rigMat.sleeve);
                tube(elbow,[[-.29,.06,.06,wrist],[-.24,.105,.105,elbow,wrist,.2],[-.10,.125,.12,elbow],[-.02,.13,.13,elbow],[.04,.10,.10,elbow]],rigMat.skin);
                oval(wrist,rigMat.face,0,-.045,-.015,.12,.14,.105);
                oval(ankle,rigMat.boot,0,-.035,-.075,.17,.14,.29);
                oval(ankle,rigMat.strap,0,-.105,-.075,.175,.055,.295,false);
                oval(ankle,rigMat.trim,0,.035,.015,.145,.052,.12,false);
            }
            oval(hip,rigMat.strap,0,.02,0,female?.344:.335,.095,.238);
            const placket=oval(chest,rigMat.strap,0,.12,-.247,.027,.14,.012,false);
            oval(neck,rigMat.face,0,.015,0,.15,.16,.14);
            oval(head,rigMat.face,0,.18,-.015,female?.34:.36,.35,.32);
            const classicHair=new THREE.Group();head.add(classicHair);
            oval(classicHair,rigMat.hair,0,.30,.075,.375,.27,.34);
            const hairTail=new THREE.Group();head.add(hairTail);hairTail.position.set(0,.28,.30);
            if(female){
                const fringe=oval(classicHair,rigMat.hair,-.13,.39,-.17,.23,.14,.19);fringe.rotation.z=-.42;
                const lock=oval(classicHair,rigMat.hair,.25,.23,-.03,.105,.245,.18);lock.rotation.z=.18;
                oval(hairTail,rigMat.trim,0,0,.035,.105,.09,.105);
                const tail=oval(hairTail,rigMat.hair,0,-.17,.13,.17,.30,.15);tail.rotation.x=-.34;
                oval(hairTail,rigMat.hair,0,-.37,.25,.12,.19,.11);
            }else{
                oval(classicHair,rigMat.hair,-.18,.42,-.12,.18,.15,.22);
                oval(classicHair,rigMat.hair,.08,.44,-.12,.22,.145,.24);
            }
            for(const x of (female?[-.307,.307]:[-.325,.325]))oval(head,rigMat.face,x,.16,-.005,.075,.105,.078);
            for(const x of [-.125,.125]){oval(head,rigMat.white,x,.20,-.296,.079,.090,.029,false);oval(head,rigMat.eye,x,.195,-.32,.034,.055,.019,false);oval(head,rigMat.white,x-.010,.217,-.337,.010,.013,.005,false);}
            oval(head,rigMat.face,0,.115,-.305,.055,.047,.051,false);
            oval(head,rigMat.strap,0,.035,-.294,.061,.012,.014,false);
            const band=oval(head,rigMat.trim,0,.30,-.006,.368,.036,.325,false);
            const hat=new THREE.Group();head.add(hat);oval(hat,rigMat.pack,0,.48,0,.42,.12,.39);oval(hat,rigMat.pack,0,.59,.015,.29,.20,.27);oval(hat,rigMat.trim,0,.53,.012,.30,.04,.28,false);
            const scarf=bone(chest,'scarf.visual',.17,.25,.20);
            const neckBand=oval(chest,rigMat.trim,0,.272,0,.183,.033,.164,false);
            oval(scarf,rigMat.trim,.015,-.025,.025,.062,.046,.065);
            const tail1=oval(scarf,rigMat.trim,.035,-.13,.095,.048,.15,.025);tail1.rotation.x=-.45;tail1.rotation.z=.21;
            const tail2=oval(scarf,rigMat.trim,-.026,-.105,.065,.039,.108,.023);tail2.rotation.z=-.23;
            const backpack=new THREE.Group();backpack.position.set(0,.09,.25);chest.add(backpack);
            oval(backpack,rigMat.pack,0,-.04,.12,.30,.35,.16);oval(backpack,rigMat.strap,0,-.20,.23,.23,.12,.065);oval(backpack,rigMat.trim,0,.13,.25,.11,.09,.045,false);
            const straps=new THREE.Group();chest.add(straps);for(const x of (female?[-.225,.225]:[-.26,.26]))oval(straps,rigMat.strap,x,.045,.20,.049,.30,.066,false);
            const jetpack=new THREE.Group();jetpack.position.copy(backpack.position);chest.add(jetpack);
            for(const x of [-.19,.19]){oval(jetpack,rigMat.pack,x,-.03,.13,.14,.32,.15);oval(jetpack,rigMat.trim,x,-.28,.15,.11,.09,.11);}
            // Cosmetic-only socket meshes. Each variant is built once and visibility-swapped.
            const socket=(parent)=>{const g=new THREE.Group();parent.add(g);g.visible=false;return g;};
            const shortHair=socket(head), sweptHair=socket(head);
            oval(shortHair,rigMat.hair,0,.33,.065,.365,.22,.325);oval(shortHair,rigMat.hair,0,.41,-.12,.30,.13,.20);
            oval(sweptHair,rigMat.hair,0,.32,.06,.372,.25,.33);const swept=oval(sweptHair,rigMat.hair,-.105,.46,-.13,.29,.17,.21);swept.rotation.z=-.28;oval(sweptHair,rigMat.hair,.24,.24,.035,.115,.23,.18);
            const accent=toon(0xf2c46d), dark=toon(0x26384a), silver=toon(0xd5e1eb), lens=toon(0x365b72), cloth=toon(0x33495d);
            const vest=socket(chest), jacket=socket(chest), sneaker=[], hiking=[];
            for(const x of [-1,1]){const a=x*(female?.15:.19);oval(vest,dark,a,.06,-.233,.13,.21,.038);oval(vest,accent,a,-.03,-.27,.085,.032,.016,false);oval(jacket,silver,a,.18,-.231,.13,.045,.034);oval(jacket,dark,a,-.04,-.24,.11,.075,.025);}
            for(const l of limbs){const pocket=socket(l.thigh);oval(pocket,cloth,l.side*.15,-.20,.005,.055,.135,.135);const kneeGuard=socket(l.knee);oval(kneeGuard,dark,0,-.025,-.14,.12,.11,.055);const ankleStripe=socket(l.ankle);oval(ankleStripe,silver,0,-.035,-.19,.145,.048,.10,false);const bootGuard=socket(l.ankle);oval(bootGuard,dark,0,.02,-.04,.15,.095,.18,false);oval(bootGuard,accent,0,.035,-.16,.105,.025,.027,false);sneaker.push(ankleStripe);hiking.push(bootGuard);l.cargoPocket=pocket;l.kneeGuard=kneeGuard;}
            const cap=socket(head);oval(cap,dark,0,.43,.015,.37,.18,.345);oval(cap,dark,0,.35,-.26,.32,.045,.23);oval(cap,accent,0,.44,-.30,.065,.055,.018,false);
            const crown=socket(head);oval(crown,accent,0,.44,.01,.39,.065,.35);for(let i=0;i<5;i++){let a=i/5*Math.PI*2;const point=new THREE.Mesh(new THREE.ConeGeometry(.065,.19,5),accent);point.position.set(Math.sin(a)*.32,.55,Math.cos(a)*.28);crown.add(point);}
            const wings=socket(chest);wings.position.set(0,.13,.33);for(const side of [-1,1]){const w=oval(wings,silver,side*.36,.04,.03,.31,.43,.075);w.rotation.z=-side*.5;for(let i=0;i<3;i++){const feather=oval(wings,accent,side*(.25+i*.12),-.13+i*.07,.08,.08,.24,.035,false);feather.rotation.z=-side*.55;}}
            const glasses=socket(head),goggles=socket(head);
            function eyewear(group,frameMat,wide){const w=wide?.113:.101,h=wide?.096:.078,z=-.374;for(const side of [-1,1]){const x=side*.132;const ring=new THREE.Mesh(new THREE.TorusGeometry(1,wide?.15:.095,8,32),frameMat);ring.scale.set(w,h,.020);ring.position.set(x,.205,z);group.add(ring);oval(group,lens,x,.205,z+.005,w*.92,h*.90,.014,false);const arm=new THREE.Mesh(new THREE.BoxGeometry(.027,.031,.28),frameMat);arm.position.set(side*.252,.213,-.205);arm.rotation.y=side*-.19;group.add(arm);oval(group,frameMat,side*.241,.205,-.345,.025,.022,.035,false);}oval(group,frameMat,0,.211,z,.042,.014,.016,false);}
            eyewear(glasses,dark,false);eyewear(goggles,accent,true);
            const cosmetics={classicHair,shortHair,sweptHair,neckBand,straps,vest,jacket,sneaker,hiking,cap,crown,wings,glasses,goggles};
            const rigHelper=new THREE.SkeletonHelper(hip);rigHelper.visible=false;scene.add(rigHelper);
            return renewAvatar({gender,root,rigMat,hip,spine,chest,neck,head,limbs,bones,skeleton,scarf,hat,band,backpack,jetpack,hairTail,rigHelper,cosmetics});
            }
            const avatars={male:makeAvatar('male'),female:makeAvatar('female')};
            let {rigMat,hip,spine,chest,head,limbs,bones,scarf,hat,band,backpack,jetpack,hairTail,rigHelper}=avatars.male;
            let activeGender='male';avatars.female.root.visible=false;
            function activateAvatar(gender){
                if(!avatars[gender])return;
                const showBones=rigHelper.visible;
                for(const a of Object.values(avatars)){a.root.visible=false;a.rigHelper.visible=false;}
                const a=avatars[gender];activeGender=gender;
                ({rigMat,hip,spine,chest,head,limbs,bones,scarf,hat,band,backpack,jetpack,hairTail,rigHelper}=a);
                a.root.visible=true;rigHelper.visible=showBones;resetRig();
            }
            const shieldMesh=new THREE.Mesh(new THREE.SphereGeometry(1.48,20,16),new THREE.MeshBasicMaterial({color:0x34d399,transparent:true,opacity:.28,wireframe:true}));shieldMesh.position.y=1.25;shieldMesh.visible=false;player.add(shieldMesh);
            scene.add(player);
            // Toon style on the existing 3D track, with original geometry and collision rules.
            const oldToToon=new Map();
            function cartoonize(obj){obj.traverse(o=>{if(!o.isMesh||!o.material||!o.material.isMeshStandardMaterial)return;const old=o.material;if(!oldToToon.has(old)){const m=toon(old.color.getHex());m.emissive.copy(old.emissive);m.emissiveIntensity=old.emissiveIntensity*.40;oldToToon.set(old,m);}o.material=oldToToon.get(old);});}
            scene.background.setHex(0x27334d);scene.fog.color.setHex(0x27334d);scene.fog.density=.011;
            ambientLight.color.setHex(0xf0f1ff);ambientLight.intensity=.34;dirLight.color.setHex(0xfff1df);dirLight.intensity=.73;backLight.color.setHex(0xd3e4ff);backLight.intensity=.16;
            matFloor.color.setHex(0x48546c);matPillar.color.setHex(0x53556e);matEdgeNeon.color.setHex(0xd9ad65);matLaneLine.color.setHex(0xa9b6c7);
            const shadow=new THREE.Mesh(new THREE.CircleGeometry(.65,32),new THREE.MeshBasicMaterial({color:0x172338,transparent:true,opacity:.43,depthWrite:false}));shadow.rotation.x=-Math.PI/2;shadow.scale.set(1,.72,1);shadow.position.y=.022;scene.add(shadow);
            let rigCrashTime=0,landingTimer=0,wasAir=false;
            // The two boot ellipsoids have explicit sole geometry. Resolve their exact
            // vertical support in rig space; never move the physics collider to fit a pose.
            const footParts=[{c:[0,-.035,-.075],r:[.17,.14,.29]},{c:[0,-.105,-.075],r:[.175,.055,.295]}];
            function rotated(v,o){const x=o.rotation.x,y=o.rotation.y,z=o.rotation.z;
                const cz=Math.cos(z),sz=Math.sin(z),cy=Math.cos(y),sy=Math.sin(y),cx=Math.cos(x),sx=Math.sin(x);
                const a=v[0]*cz-v[1]*sz,b=v[0]*sz+v[1]*cz,c=v[2];const d=a*cy+c*sy,e=-a*sy+c*cy;
                return [d,b*cx-e*sx,b*sx+e*cx];}
            function footY(l,v,point){for(const o of [l.ankle,l.knee,l.thigh,hip]){v=rotated(v,o);if(point){v[0]+=o.position.x;v[1]+=o.position.y;v[2]+=o.position.z;}}return v[1];}
            function soleY(l){let bottom=Infinity;for(const p of footParts){const y=footY(l,p.c,true);const ry=Math.hypot(footY(l,[p.r[0],0,0],false),footY(l,[0,p.r[1],0],false),footY(l,[0,0,p.r[2]],false));bottom=Math.min(bottom,y-ry);}return bottom;}
            // YARU 11.3 — Quaternius Universal Animation Libraries 1 & 2 (CC0).
            // 65 source joints retargeted offline into the existing 17-joint avatar; no root motion or physics edits.

            const MOTION13_PACK=JSON.parse(window.__RAS23.MOTION13_PACK.join(""));delete window.__RAS23.MOTION13_PACK;

            const motionClips={};
            for(const [gender,clips] of Object.entries(MOTION13_PACK)){motionClips[gender]={};for(const [name,c] of Object.entries(clips))motionClips[gender][name]={n:c.n,d:c.d,q:unpackAvatar(c.q,Int16Array),y:c.y};}
            const motionScratchA=new THREE.Quaternion(),motionScratchB=new THREE.Quaternion(),motionScratchC=new THREE.Quaternion(),motionScratchD=new THREE.Quaternion();
            const motionClamp=(x,a,b)=>Math.max(a,Math.min(b,x));
            function motionSample(clip,phase,index,out){const p=motionClamp(phase,0,1)*(clip.n-1),i=Math.floor(p),j=Math.min(i+1,clip.n-1),a=(i*17+index)*4,b=(j*17+index)*4,q=clip.q;
                out.set(q[a]/32767,q[a+1]/32767,q[a+2]/32767,q[a+3]/32767).normalize();motionScratchD.set(q[b]/32767,q[b+1]/32767,q[b+2]/32767,q[b+3]/32767).normalize();return out.slerp(motionScratchD,p-i);}
            function motionPlan(state,mode,dt,pace){const prev=state.mode,changed=prev!==mode;if(changed){state.mode=mode;state.age=0;}state.age+=dt;const age=state.age,fast=motionClamp((pace-30)/16,0,1);let key=mode,phase=0,mix=0;
                if(mode==='run'){const cycle=.933*(1-fast)+.667*fast;state.stride=(state.stride+dt*(1.04+motionClamp((pace-24)/44,0,1)*.42)/cycle)%1;key='run';phase=state.stride;mix=fast;}
                else if(mode==='idle')phase=(age/2.5)%1;
                else if(mode==='jump')phase=.57+.43*motionClamp(age/.25,0,1);
                else if(mode==='fall')phase=(age*.8/2.5)%1;
                else if(mode==='land')phase=.12+.70*motionClamp(age/.22,0,1);
                else if(mode==='slide'){if(age<.10){key='slideStart';phase=.55+.45*motionClamp(age/.10,0,1);}else phase=((age-.10)/2)%1;}
                else if(mode==='crash')phase=motionClamp(age/1.2,0,1);
                else if(mode==='hit')phase=motionClamp(age/.18,0,1);
                else return null;
                return {key,phase,mix,changed,age};}
            const motionSupportCache=new WeakMap();
            function motionBodySupport(a,bottom){ // rare low poses: include back, torso, head and hands, not just boot soles
                function visit(group){if(!group||!group.visible)return;for(const m of group.children){if(!m.isSkinnedMesh)continue;const g=m.geometry;let ids=motionSupportCache.get(g);const p=g.attributes.position,j=g.attributes.skinIndex,w=g.attributes.skinWeight;if(!p||!j||!w)continue;
                    if(!ids){ids=[];const stride=Math.max(1,Math.floor(p.count/100));for(let k=0;k<p.count;k+=stride)ids.push(k);for(let d=0;d<3;d++){let lo=0,hi=0;for(let k=1;k<p.count;k++){if(p.array[k*3+d]<p.array[lo*3+d])lo=k;if(p.array[k*3+d]>p.array[hi*3+d])hi=k;}ids.push(lo,hi);}motionSupportCache.set(g,ids);}
                    for(const k of ids){let y=0;for(let h=0;h<4;h++){const weight=w.array[k*4+h];if(!weight)continue;const r=a.soleRows[j.array[k*4+h]];y+=weight*(r[0]*p.array[k*3]+r[1]*p.array[k*3+1]+r[2]*p.array[k*3+2]+r[3]);}bottom=Math.min(bottom,y);}}}
                for(const groups of Object.values(a.visualGroups))for(const group of groups)visit(group);visit(a.backpack);return bottom;}
            function applyLibraryPose(a,mode,dt,pace,lean,y,boardHeight=0){
                let state=a.motion13;if(!state)state=a.motion13={mode:'',age:0,stride:0,from:a.bones.map(()=>new THREE.Quaternion())};
                const plan=motionPlan(state,mode,dt,pace);if(!plan)return false;const clips=motionClips[a.gender],c=clips[plan.key];
                if(plan.changed)for(let i=0;i<17;i++)state.from[i].copy(a.bones[i].quaternion);
                // Short crossfade on state changes; continuous samples thereafter. Gameplay decisions stay immediate.
                const duration=mode==='slide'?.055:mode==='crash'?.12:mode==='land'?.055:.085,alpha=motionClamp(plan.age/duration,0,1),blend=alpha*alpha*(3-2*alpha);
                for(let i=0;i<17;i++){motionSample(c,plan.phase,i,motionScratchA);if(plan.mix>0){motionSample(clips.sprint,plan.phase,i,motionScratchB);motionScratchA.slerp(motionScratchB,plan.mix);}const b=a.bones[i];
                    if((mode==='run'||mode==='idle')&&b.name==='pelvis'&&Math.abs(lean)>.001){motionScratchC.set(0,0,Math.sin(-lean*.065),Math.cos(-lean*.065));motionScratchA.premultiply(motionScratchC);}
                    b.quaternion.copy(state.from[i]).slerp(motionScratchA,blend);}
                // Calculate visual contact from the skinned mesh, not from the source root translation.
                a.hip.position.y=a.hipRest;let bottom=avatarSoleY(a);
                const air=mode==='jump'||mode==='fall';
                if(mode==='slide'||mode==='crash')bottom=motionBodySupport(a,bottom);
                if(!air)a.hip.position.y+=.012+boardHeight-bottom;else if(bottom+y<.012)a.hip.position.y+=.012-bottom-y;
                return true;
            }

            function resetRig(){avatars[activeGender].motion13=null;for(const b of bones)b.rotation.set(0,0,0);hip.position.y=avatars[activeGender].hipRest;scarf.rotation.set(0,0,0);hairTail.rotation.set(0,0,0);rigCrashTime=0;landingTimer=0;wasAir=false;player.updateMatrixWorld(true);}
            function poseRig(dt,mode,pace=24,laneLean=0){
                const blend=1-Math.exp(-dt*22),t=runAnimTime,lean=Math.max(-1,Math.min(1,laneLean*.5));
                const riding=mode==='board',flying=mode==='flight',slide=mode==='slide',air=mode==='jump'||mode==='fall'||flying,crash=mode==='crash',idle=mode==='idle',land=mode==='land';
                const r=(o,x=0,y=0,z=0)=>{o.rotation.x+=(x-o.rotation.x)*blend;o.rotation.y+=(y-o.rotation.y)*blend;o.rotation.z+=(z-o.rotation.z)*blend;};
                const avatar=avatars[activeGender];const actualMode=mode==='run'&&gameState==='PLAYING'&&invulnTimer>1.02?'hit':mode;
                const localGround=gameState==='PLAYING'?surfaceAt(player.position.x,0,playerY+.04).y:0;
                const usedLibrary=applyLibraryPose(avatar,actualMode,dt,pace,lean,Math.max(0,playerY-localGround)/Math.max(.1,player.scale.y));
                if(!usedLibrary){if(avatar.motion13)avatar.motion13.mode='';
                if(crash)rigCrashTime+=dt;else rigCrashTime=0;
                const tumble=Math.min(1,rigCrashTime/.42), fast=Math.max(0,Math.min(1,(pace-24)/40));
                const impact=land?Math.sin(Math.PI*Math.max(0,Math.min(1,landingTimer/.22))):0;
                const restHip=avatars[activeGender].hipRest;const hipY=slide?restHip-.57:crash?restHip-.68*tumble:air||idle?restHip:restHip-.03+.02*Math.sin(t*2)-.12*impact;
                hip.position.y+=(hipY-hip.position.y)*blend;
                r(hip,crash?-1.12*tumble:slide?.18:air?-.10:idle?0:-.13-fast*.12, idle?0:.035*Math.sin(t),crash?.65*tumble:-lean*.14);
                r(spine,slide?.26:air?-.09:idle?0:-.06-fast*.06,0,-lean*.08);r(chest,slide?.12:0,air||idle||land?0:-Math.sin(t)*.10,-lean*.06);r(head,slide?-.30:air?.10:idle?.02:.07+fast*.08,0,lean*.07);
                r(scarf,slide?-.48:air?-.50:idle?-.12:-.39-fast*.28-.13*Math.sin(t*.8),0,.09*Math.sin(t));
                if(activeGender==='female')r(hairTail,slide?-.47:air?-.42:idle?.03*Math.sin(t):-.28-fast*.25+.13*Math.sin(t*2),0,-lean*.25+.06*Math.sin(t));
                for(const l of limbs){const phase=t+(l.side<0?0:Math.PI),sw=Math.sin(phase),swing=Math.max(0,Math.cos(phase));
                    if(flying){r(l.thigh,.38+l.side*.13,0,l.side*.10);r(l.knee,-.64);r(l.ankle,.12);r(l.shoulder,-.42,0,l.side*.38);r(l.elbow,.72);}
                    else if(riding){r(l.thigh,.28+l.side*.12,0,l.side*.12);r(l.knee,-.48);r(l.ankle,.15);r(l.shoulder,-.26,0,l.side*.46);r(l.elbow,.55);}
                    else if(slide){r(l.thigh,1.30+(l.side<0?.08:-.13),0,l.side*.055);r(l.knee,-.34);r(l.ankle,-.40);r(l.shoulder,-.36,0,l.side*.24);r(l.elbow,.66);}
                    else if(crash){r(l.thigh,.35+l.side*.25,0,l.side*.24);r(l.knee,-.65);r(l.ankle,.15);r(l.shoulder,-.85,0,l.side*.8);r(l.elbow,.45);}
                    else if(air){r(l.thigh,(mode==='fall'?.32:.65)+l.side*.20,0,l.side*.07);r(l.knee,-.82+l.side*.16);r(l.ankle,.08);r(l.shoulder,mode==='fall'?-.42:-.72+l.side*.18,0,l.side*.29);r(l.elbow,.76);}
                    else if(idle){r(l.thigh,.02,0,l.side*.025);r(l.knee,-.055);r(l.ankle,.035);r(l.shoulder,.02,0,l.side*.13);r(l.elbow,.12);}
                    else if(land){r(l.thigh,.25+.35*impact,0,l.side*.05);r(l.knee,-.28-.72*impact);r(l.ankle,.06+.26*impact);r(l.shoulder,-.32,0,l.side*.14);r(l.elbow,.75);}
                    else {const a=sw*(.67+fast*.19)+.10,k=-.12-swing*(.92+fast*.17);r(l.thigh,a,0,l.side*.035);r(l.knee,k);r(l.ankle,Math.max(-.32,Math.min(.48,-a-k-.13)));r(l.shoulder,-sw*(.65+fast*.12),0,l.side*.105);r(l.elbow,.92+.17*sw);}
                    r(l.wrist,0,0,0);
                }
                // Grounded poses keep the lowest boot touching the floor. Airborne poses
                // only correct penetration, retaining visual tuck; crashes are unconstrained.
                if(!crash){const bottom=avatarSoleY(avatars[activeGender]);if(!air)hip.position.y+=(boardTimer>0&&gameState==='PLAYING'?.16:.012)-bottom;else if(bottom+playerY<.012)hip.position.y+=.012-bottom-playerY;}
                }else{
                    r(scarf,slide?-.48:air?-.50:idle?-.12:-.42-.13*Math.sin(t*.8),0,.09*Math.sin(t));
                    if(activeGender==='female')r(hairTail,slide?-.47:air?-.42:idle?.03*Math.sin(t):-.28+.13*Math.sin(t*2),0,-lean*.25);
                }
                const surface=gameState==='SHOP'||gameState==='START'?{y:0,ent:null}:surfaceAt(player.position.x,0,playerY+.04),ground=surface.y,above=Math.max(0,playerY-ground);
                const e=surface.ent, slope=e&&e.kind==='ramp'?Math.atan2(e.h,e.length):0;
                shadow.rotation.x=-Math.PI/2+slope;shadow.position.x=player.position.x;shadow.position.y=ground+.047;
                let fade=1;if(e){const side=e.width/2-Math.abs(player.position.x-e.mesh.position.x),long=e.length/2-Math.abs(e.mesh.position.z);
                    const nearZ=e.mesh.position.z>0?-.56:.56;
                    const h=surfaceHeight(e,player.position.x,0);
                    const joined=platforms.some(p=>p!==e&&p.lane===e.lane&&surfaceHeight(p,player.position.x,nearZ)!==null&&Math.abs(surfaceHeight(p,player.position.x,nearZ)-h)<.20);
                    const edge=Math.min(side,joined?1:long);fade=Math.max(0,Math.min(1,edge/.55));}
                shadow.material.opacity=.43*fade/(1+above*.65);shadow.scale.setScalar((giantTimer>0?1.45:1)/(1+above*.16));shadow.scale.y*=.72;
            }

            // ===== Shared geometry / persistent track =====
            const sharedGeometry=new Map();
            function geo(kind,...args){const key=kind+':'+args.join(',');if(!sharedGeometry.has(key))sharedGeometry.set(key,new THREE[kind](...args));return sharedGeometry.get(key);}
            // ===== 트랙 생성 & 초기화 =====
            const trackBatches=[];
            const trackMatrix=new THREE.Matrix4();
            function buildTrack(){
                const specs=[
                  [geo('BoxGeometry',LANE_WIDTH*3+1.4,.5,TRACK_SEGMENT_LENGTH),matFloor,[[0,-.25]]],
                  [geo('BoxGeometry',.08,.04,TRACK_SEGMENT_LENGTH),matLaneLine,[[-LANE_WIDTH/2,.01],[LANE_WIDTH/2,.01]]],
                  [geo('BoxGeometry',.28,.32,TRACK_SEGMENT_LENGTH),matEdgeNeon,[[-(LANE_WIDTH*1.5+.65),.14],[LANE_WIDTH*1.5+.65,.14]]],
                  [geo('BoxGeometry',.95,7.5,.95),matPillar,[[-(LANE_WIDTH*1.5+2.1),3.6],[LANE_WIDTH*1.5+2.1,3.6]]],
                  [geo('OctahedronGeometry',.38,0),matTorch,[[-(LANE_WIDTH*1.5+1.6),5.6],[LANE_WIDTH*1.5+1.6,5.6]]]
                ];
                for(const [geometry,material,offsets] of specs){const mesh=new THREE.InstancedMesh(geometry,material,TRACK_SEGMENT_COUNT*offsets.length);cartoonize(mesh);mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);mesh.frustumCulled=false;scene.add(mesh);trackBatches.push({mesh,offsets,foreground:material===matPillar||material===matTorch});}
            }
            let lastTrackSync18=null;function syncTrack(){const stamp=sideView30+'|'+trackSegments.map(seg=>seg.position.z).join('|');if(stamp===lastTrackSync18)return;lastTrackSync18=stamp;for(const {mesh,offsets,foreground} of trackBatches){let n=0;for(const seg of trackSegments)for(const [x,y] of offsets){if(sideView30&&foreground&&x>0)continue;trackMatrix.makeTranslation(x,y,seg.position.z);mesh.setMatrixAt(n++,trackMatrix);}mesh.count=n;mesh.instanceMatrix.needsUpdate=true;}}
            function initTrack(){if(!trackBatches.length)buildTrack();if(!trackSegments.length)for(let i=0;i<TRACK_SEGMENT_COUNT;i++)trackSegments.push({position:{z:0}});for(let i=0;i<TRACK_SEGMENT_COUNT;i++)trackSegments[i].position.z=12-i*TRACK_SEGMENT_LENGTH;syncTrack();}
            // Bounded star pool and reusable entity geometries.
            const starPool=[];let starCreated=0,starReused=0;
            const platformPool=new Map();let platformCreated=0,platformReused=0;
            function releaseEntity(ent){scene.remove(ent.mesh);if(ent.mark31)ent.mesh.remove(ent.mark31);if(ent.type==='star'&&starPool.length<128)starPool.push(ent.mesh);if(ent.type==='platform'){const i=platforms.indexOf(ent);if(i>=0)platforms.splice(i,1);let pool=platformPool.get(ent.key);if(!pool){pool=[];platformPool.set(ent.key,pool);}if(pool.length<6)pool.push(ent.mesh);}}
            function clearEntities(){while(entities.length)releaseEntity(entities.pop());clearFx();}
            // Fixed-size GPU particle pool. CPU uploads initial state only on emission;
            // the vertex shader advances the effect using a single clock uniform.
            const FX_CAP=512;let fxCursor=0,fxClock=0,fxEmitted=0;
            const fxGeo=new THREE.BufferGeometry();
            const fxPos=new Float32Array(FX_CAP*3),fxVel=new Float32Array(FX_CAP*3),fxColor=new Float32Array(FX_CAP*3),fxTiming=new Float32Array(FX_CAP*2);
            for(const [key,array,size] of [['position',fxPos,3],['aVelocity',fxVel,3],['aColor',fxColor,3],['aTiming',fxTiming,2]])fxGeo.setAttribute(key,new THREE.BufferAttribute(array,size).setUsage(THREE.DynamicDrawUsage));
            const fxMat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uTime:{value:0},uPixel:{value:1}},vertexShader:`
              uniform float uTime,uPixel;attribute vec3 aVelocity,aColor;attribute vec2 aTiming;varying vec3 vColor;varying float vFade;
              void main(){float age=uTime-aTiming.x;float life=aTiming.y;vColor=aColor;vFade=0.0;if(life<=0.0||age<0.0||age>=life){gl_Position=vec4(2.0,2.0,2.0,1.0);gl_PointSize=1.0;return;}
              vec3 p=position+aVelocity*age+vec3(0.0,-9.0*age*age,0.0);vec4 mv=modelViewMatrix*vec4(p,1.0);gl_Position=projectionMatrix*mv;vFade=1.0-age/life;gl_PointSize=clamp(120.0*uPixel*vFade/max(1.0,-mv.z),2.0,18.0*uPixel);}`,
              fragmentShader:`varying vec3 vColor;varying float vFade;void main(){vec2 p=abs(gl_PointCoord-.5);if(p.x+p.y>.53)discard;gl_FragColor=vec4(vColor,min(1.0,vFade*1.7));}`});
            const fxMesh=new THREE.Points(fxGeo,fxMat);fxMesh.frustumCulled=false;scene.add(fxMesh);
            function markFx(){for(const k of ['position','aVelocity','aColor','aTiming'])fxGeo.attributes[k].needsUpdate=true;}
            function clearFx(){fxTiming.fill(0);fxCursor=0;fxGeo.attributes.aTiming.needsUpdate=true;}
            const fxTint=new THREE.Color();
            function spawnParticles(pos,color,count,power){fxTint.setHex(color);for(let n=0;n<count;n++){const i=fxCursor;fxCursor=(fxCursor+1)%FX_CAP;const j=i*3,k=i*2;const a=Math.random()*Math.PI*2,spd=(.35+Math.random()*.85)*power;
                fxPos[j]=pos.x;fxPos[j+1]=pos.y;fxPos[j+2]=pos.z;fxVel[j]=Math.cos(a)*spd;fxVel[j+1]=(.4+Math.random()*.9)*power*.75;fxVel[j+2]=Math.sin(a)*spd;fxColor[j]=fxTint.r;fxColor[j+1]=fxTint.g;fxColor[j+2]=fxTint.b;fxTiming[k]=fxClock;fxTiming[k+1]=.45+Math.random()*.35;fxEmitted++;}markFx();}

            // ===== 엔티티 & 패턴 스포너 =====
            function addEntity(mesh, type, lane, zPos, extra) {
                mesh.position.x = LANES[lane];
                mesh.position.z = zPos;
                cartoonize(mesh);
                scene.add(mesh);
                const obj = Object.assign({ mesh: mesh, type: type, lane: lane, hit: false }, extra || {});
                entities.push(obj);
                return obj;
            }

            // ===== 11.5: original asset meshes, palette-baked for shared toon material =====

            const PROP15_DATA=JSON.parse(window.__RAS23.PROP15_DATA.join(""));delete window.__RAS23.PROP15_DATA;

            const PROP15_CACHE=new Map();
            const prop15Mat=new THREE.MeshToonMaterial({color:0xffffff,gradientMap:toonGradient,vertexColors:true});
            function prop15Geometry(key){let g=PROP15_CACHE.get(key);if(g)return g;const d=PROP15_DATA[key];const bytes=x=>Uint8Array.from(atob(x),c=>c.charCodeAt(0));g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(bytes(d.p).buffer),3));g.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(bytes(d.n).buffer),3));const rgb=bytes(d.c),linear=new Float32Array(rgb.length);for(let i=0;i<rgb.length;i++){const a=rgb[i]/255;linear[i]=a<=.04045?a/12.92:Math.pow((a+.055)/1.055,2.4);}g.setAttribute('color',new THREE.BufferAttribute(linear,3));g.computeBoundingSphere();PROP15_CACHE.set(key,g);return g;}
            function prop15(g,key,w,h,l,x=0,y=0,z=0){const o=new THREE.Mesh(prop15Geometry(key),prop15Mat);o.position.set(x,y,z);o.scale.set(w,h,l);g.add(o);return o;}
            function prop15Roof(g,kind,h,l){const w=2.20;const count=kind==='crate'?Math.max(1,Math.round(l/2.6)):kind==='container'?Math.max(1,Math.round(l/7)):Math.max(1,Math.round(l/8));const segment=l/count;const top=Math.min(.075,h*.10);for(let i=0;i<count;i++){const z=-l/2+segment*(i+.5);prop15(g,kind,w-.035,h-top+.012,segment-.045,0,0,z);}const cap=kind==='crate'?roofMat.wood:kind==='container'?roofMat.steel:roofMat.roof;propBox(g,cap,w,top,l,0,h-top/2,0);}
            // v0.1.31: lighting-independent pickup/action signage. Shared textures, no per-frame canvas work.
            const skillCoinMats26={jump:new THREE.MeshBasicMaterial({color:0x0078e8,toneMapped:false}),slide:new THREE.MeshBasicMaterial({color:0xa000e8,toneMapped:false})};
            const pickupBadges31=new Map();
            function badge31(label,kind){const key=kind+'|'+label;if(pickupBadges31.has(key))return pickupBadges31.get(key);const c=document.createElement('canvas');c.width=256;c.height=112;const ctx=c.getContext('2d');const colors={good:['#063c2a','#5dff9d'],bad:['#a00020','#ffda49'],jump:['#003b8d','#72e7ff'],slide:['#5d087c','#ffd0ff'],actionJump:['#072b68','#f9eb64'],actionSlide:['#8a2200','#ffe078']};const [bg,edge]=colors[kind];ctx.fillStyle='#090d16';ctx.fillRect(0,0,256,112);ctx.fillStyle=edge;ctx.fillRect(5,5,246,102);ctx.fillStyle=bg;ctx.fillRect(13,13,230,86);ctx.font='bold 43px system-ui, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#ffffff';ctx.fillText(label,128,57,218);const tex=new THREE.CanvasTexture(c);tex.encoding=THREE.sRGBEncoding;const mat=new THREE.SpriteMaterial({map:tex,depthTest:false,depthWrite:false,toneMapped:false,fog:false});pickupBadges31.set(key,mat);return mat;}
            function mark31(e,label,kind,y,w=1.7){const sp=new THREE.Sprite(badge31(label,kind));sp.position.set(0,y,0);sp.scale.set(w,w*112/256,1);sp.renderOrder=12;sp.visible=false;e.mesh.add(sp);e.mark31=sp;return e;}
            const powerLabels31={rocket:'＋ 로켓',board:'＋ 보드',shoes:'＋ 신발',gold2:'＋ 2배',key:'＋ 열쇠',cache:'＋ 보물',magnet:'＋ 자석',shield:'＋ 방패',giant:'＋ 거대',slow:'＋ 감속',double:'＋ 점수'};
            const badLabels31={ice:'! 빙결',confuse:'! 혼란',seal:'! 봉인',curse:'! 저주'};
            let skillStreak26=0,skillWindow26=0,skillNotice26=0,skillText26='';
            function resetSkillStreak26(){skillStreak26=skillWindow26=0;}
            function noticeSkill26(text){skillText26=text;skillNotice26=1.5;}
            function skillCoinEligible26(e,feet,slide,ground,giant,flying){return !e.skillAction||(!giant&&!flying&&(e.skillAction==='jump'?(!ground&&feet>.98):(ground&&slide)));}
            function skillCoin26(lane,z,action,value=2){const e=spawnStarLine(lane,z,1,action==='jump'?2.75:.58,2.6)[0];e.skillAction=action;e.coinValue=value;const m=e.mesh.children[0];m.material=skillCoinMats26[action];m.scale.set(.95,1.08,.34);return mark31(e,(action==='jump'?'↑':'↓')+' ×'+value,action,m.position.y+.75,1.48);}
            function spawnStarLine(lane, zStart, count, height, spacing) {
                const step = spacing || 2.5, result=[];
                for (let i = 0; i < count; i++) {
                    let g=starPool.pop();if(g){starReused++;}else{g=new THREE.Group();prop15(g,'coin',.67,.78,.22);starCreated++;}
                    g.position.set(0,0,0);g.rotation.set(0,0,0);g.visible=true;g.children[0].position.y=height;g.children[0].material=prop15Mat;g.children[0].scale.set(.67,.78,.22);
                    result.push(addEntity(g, 'star', lane, zStart - i * step));
                }return result;
            }

            const power9Colors={rocket:0x68cdef,board:0x65ddbb,shoes:0xf99c54,gold2:0xffcb4f,key:0xffd77a,cache:0xc28a52};
            const power9Mats=Object.fromEntries(Object.entries(power9Colors).map(([k,v])=>[k,toon(v)]));
            const power9Dark=toon(0x34435d),power9Light=toon(0xfff2ce);
            function power9Model(type){const g=new THREE.Group(),m=power9Mats[type];
                function part(k,args,mat,x,y,z,rx=0,rz=0){const o=new THREE.Mesh(geo(k,...args),mat);o.position.set(x,y,z);o.rotation.x=rx;o.rotation.z=rz;g.add(o);return o;}
                if(type==='rocket'){for(const x of [-.23,.23]){part('CylinderGeometry',[.18,.19,.69,12],m,x,0,0);part('ConeGeometry',[.18,.27,12],power9Light,x,.46,0);part('CylinderGeometry',[.13,.20,.15,12],power9Dark,x,-.41,0);}part('BoxGeometry',[.30,.40,.23],power9Dark,0,0,0);}
                else if(type==='board'){part('SphereGeometry',[1,16,10],m,0,0,0).scale.set(.46,.095,.69);part('BoxGeometry',[.53,.09,.70],power9Dark,0,.05,0);for(const x of [-.25,.25])part('BoxGeometry',[.07,.07,.75],power9Light,x,.11,0);}
                else if(type==='shoes'){for(const x of [-.24,.24]){part('SphereGeometry',[1,16,10],m,x,.02,0).scale.set(.19,.21,.34);part('BoxGeometry',[.34,.085,.57],power9Light,x,-.13,0);part('BoxGeometry',[.27,.065,.14],power9Dark,x,.14,-.06);}}
                else if(type==='gold2'){for(const x of [-.16,.16])part('CylinderGeometry',[.33,.33,.10,24],m,x,0,x,Math.PI/2);part('TorusGeometry',[.23,.035,6,20],power9Light,.16,0,.22);}
                else if(type==='key'){part('TorusGeometry',[.22,.075,8,20],m,0,.25,0);part('BoxGeometry',[.12,.54,.12],m,0,-.13,0);part('BoxGeometry',[.24,.10,.12],m,.09,-.34,0);}
                else if(type==='cache'){prop15(g,'chest',.92,.66,.72,0,-.35,0);}
                return g;
            }
            const activeBoard=power9Model('board');activeBoard.position.y=.035;activeBoard.visible=false;player.add(activeBoard);
            const activeRocket=power9Model('rocket');activeRocket.scale.setScalar(.74);activeRocket.position.set(0,1.45,.48);activeRocket.visible=false;player.add(activeRocket);
            const powerAura=new THREE.Mesh(geo('TorusGeometry',.86,.045,8,40),new THREE.MeshBasicMaterial({color:0xffcb4f,transparent:true,opacity:.78,depthWrite:false}));powerAura.rotation.x=-Math.PI/2;powerAura.position.y=.10;powerAura.visible=false;player.add(powerAura);
            function syncPowerVisuals(dt){const playing=gameState==='PLAYING',flying=playing&&rocketTimer>0;activeRocket.visible=flying;activeBoard.visible=playing&&boardTimer>0&&!flying&&!flightLanding;powerAura.visible=playing&&feverTimer>0&&!flying;powerAura.rotation.z+=dt*3;
                if(flying){jetpack.visible=false;backpack.visible=false;avatars[activeGender].cosmetics.wings.visible=false;}else if(activeRocketWas){applyCosmetics();}activeRocketWas=flying;
                if(!playing)return;powerFxIn-=dt;if(powerFxIn<=0&&(flying||feverTimer>0||boostTimer>0||boardTimer>0)){powerFxIn=.075;const p=player.position.clone();p.y+=flying?.95:.16;p.z+=.45;spawnParticles(p,flying?0x63dcff:feverTimer>0?0xffcf57:0x8ef6d4,3,3);}}
            let activeRocketWas=false;
            function spawnPowerup(lane, zPos, type) {
                const g = new THREE.Group();
                let mesh;
                if (power9Mats[type]) {
                    mesh=power9Model(type);
                } else if (type === 'magnet') {
                    mesh = new THREE.Mesh(geo('TorusGeometry',0.48, 0.16, 8, 16), matMagnet);
                } else if (type === 'shield') {
                    mesh = new THREE.Mesh(geo('IcosahedronGeometry',0.52, 0), matShield);
                } else if (type === 'giant') {
                    mesh = new THREE.Mesh(geo('DodecahedronGeometry',0.58, 0), matGiant);
                } else if (type === 'slow') {
                    mesh = new THREE.Mesh(geo('OctahedronGeometry',0.52, 0), matSlow);
                } else {
                    mesh = new THREE.Mesh(geo('BoxGeometry',0.68, 0.68, 0.68), matDouble);
                }
                mesh.position.y = 1.25;
                g.add(mesh);
                mark31(addEntity(g, type, lane, zPos),powerLabels31[type],'good',2.32,1.85);
            }

            function spawnObstacleLow(lane,zPos,baseY=0){const g=new THREE.Group();prop15(g,'barrier',2.15,.95,.56);g.position.y=baseY;return addEntity(g,'low',lane,zPos,{baseY});}
            function spawnObstacleHigh(lane,zPos,baseY=0){const g=new THREE.Group();for(const x of [-1.0,1.0]){propBox(g,roofMat.steelDark,.22,3.2,.38,x,1.6,0);propBox(g,roofMat.steel,.34,.16,.48,x,.08,0);}prop15(g,'barrier',2.25,1.45,.56,0,1.525,0);g.position.y=baseY;return addEntity(g,'high',lane,zPos,{baseY});}
            function spawnObstacleWall(lane,zPos){const g=new THREE.Group();prop15(g,'wall',2.15,3.8,1.2);return addEntity(g,'wall',lane,zPos);}
            function spawnRouteChariot(lane,z){
                const g=new THREE.Group();prop15(g,'chariot',1.9,1.35,3.6);
                const sign=new THREE.Group();propBox(sign,matChariotSpike,.22,.72,.20,0,3.05,0);propBox(sign,matChariotSpike,.22,.22,.20,0,2.48,0);g.add(sign);
                return addEntity(g,'chariot',lane,z,{routeCharge:true,warning:sign,warned:false});
            }
            function spawnMovingBarrier(zPos) {
                const g = new THREE.Group();
                const rail = new THREE.Mesh(geo('BoxGeometry',2.35, 0.14, 0.25), matRail);
                rail.position.y = 0.08;
                prop15(g,'barrier',1.75,1.6,.65,0,.15,0);
                // 고정 레일은 별도 추가
                const railGroup = new THREE.Group();
                railGroup.add(rail);
                const lane=Math.floor(patternRandom()*3);
                addEntity(railGroup, 'decor', lane, zPos);
                addEntity(g, 'moving', lane, zPos, {
                    movePhase: patternRandom() * Math.PI * 2,
                    moveSpeed: 2.1 + Math.min(currentPhase * 0.35, 1.2), baseY:.15, obstacleHeight:1.6
                });
            }

            // ===== YARU 4: physical rooftop surfaces (world units) =====
            // z increases as the world approaches the stationary runner. Ramp top rises toward -z.
            const roofMat={wood:toon(0xb98a52),woodDark:toon(0x70503a),steel:toon(0x527e91),steelDark:toon(0x344d62),roof:toon(0xc4d9d3),bus:toon(0xb96c38),glass:toon(0x304a63),rubber:toon(0x30333e),rim:toon(0xa8b8b9),mark:toon(0xf4cf6b),crate:toon(0xc39762)};
            const wedgeCache=new Map();
            function rampGeometry(w,h,l){const k=[w,h,l].join(':');if(!wedgeCache.has(k)){const a=w/2,b=l/2;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-a,0,b,a,0,b,-a,0,-b,a,0,-b,-a,h,-b,a,h,-b],3));g.setIndex([0,1,5,0,5,4,0,2,3,0,3,1,0,4,2,1,3,5,2,4,5,2,5,3]);g.computeVertexNormals();wedgeCache.set(k,g);}return wedgeCache.get(k);}
            function propBox(g,mat,w,h,l,x,y,z){const o=new THREE.Mesh(geo('BoxGeometry',w,h,l),mat);o.position.set(x,y,z);g.add(o);return o;}
            function platformModel(kind,h,l){const g=new THREE.Group(),w=2.20;
                if(kind==='ramp'){
                    const wedge=new THREE.Mesh(rampGeometry(w,h,l),roofMat.wood);g.add(wedge);
                    // Narrow bands lie flush with the slope; no raised invisible collider.
                    for(const x of [-.90,.90]){const stripe=propBox(g,roofMat.mark,.09,.018,Math.hypot(h,l)-.16,x,h/2+.025,0);stripe.rotation.x=Math.atan2(h,l);}
                    for(let j=1;j<5;j++){const u=j/5;const mark=propBox(g,roofMat.woodDark,1.70,.015,.08,0,h*u+.027,l/2-l*u);mark.rotation.x=Math.atan2(h,l);}
                }else{prop15Roof(g,kind,h,l);
                }return g;
            }
            function spawnPlatform(kind,lane,front,h,l){const key=[kind,h,l].join(':');const pool=platformPool.get(key);let g=pool&&pool.pop();if(g)platformReused++;else{g=platformModel(kind,h,l);platformCreated++;}g.position.set(0,0,0);g.rotation.set(0,0,0);g.visible=true;const e=addEntity(g,'platform',lane,front-l/2,{kind,h,length:l,key,width:2.20});platforms.push(e);return e;}
            function surfaceHeight(e,x,z,advance=0){if(Math.abs(x-e.mesh.position.x)>e.width/2)return null;const d=z-(e.mesh.position.z+advance);if(d < -e.length/2-1e-7||d > e.length/2+1e-7)return null;return e.kind==='ramp'?Math.max(0,Math.min(e.h,e.h*(.5-d/e.length))):e.h;}
            function surfaceAt(x,advance=0,ceiling=Infinity){let y=0,ent=null;for(const e of platforms){const h=surfaceHeight(e,x,0,advance);if(h!==null&&h<=ceiling+1e-7&&h>=y){y=h;ent=e;}}return {y,ent};}
            // v0.1.32 lab: continuous support sampling; platform contact remains solid after guard use.
            function advanceVertical(dt,dz,oldX){
                const endX=player.position.x, n=Math.max(1,Math.ceil(dt*120),Math.ceil(dz/.22),Math.ceil(Math.abs(endX-oldX)/.12));
                const step=dt/n, travel=dz/n;
                for(let i=0;i<n;i++){
                    const x0=oldX+(endX-oldX)*i/n,x1=oldX+(endX-oldX)*(i+1)/n,oldY=playerY;
                    const prev=surfaceAt(x0,travel*i,oldY+.055);
                    const next=surfaceAt(x1,travel*(i+1),oldY+Math.max(.055,travel*.27+.035));
                    if(isGrounded){
                        const rise=next.y-oldY, slope=prev.ent&&prev.ent.kind==='ramp'?prev.ent.h/prev.ent.length:0;
                        const sameRamp=next.ent&&next.ent===prev.ent&&next.ent.kind==='ramp';
                        const seam=prev.ent&&next.ent&&prev.ent.kind==='ramp'&&next.ent.lane===prev.ent.lane&&Math.abs(next.ent.h-prev.ent.h)<.001;
                        const start=next.ent&&next.ent.kind==='ramp'&&oldY<.055&&next.y<=travel*next.ent.h/next.ent.length+.035;
                        if(rise>=-.12&&(rise<=.055||((sameRamp||seam)&&rise<=travel*slope+.035)||start)){
                            playerY=next.y;playerVY=0;supportY=next.y;
                        }else{isGrounded=false;playerVY=0;supportY=0;}
                    }
                    if(!isGrounded){
                        const ny=playerY+playerVY*step+.5*GRAVITY*step*step;playerVY+=GRAVITY*step;
                        const landing=surfaceAt(x1,travel*(i+1),oldY+.035);
                        if(playerVY<=0&&ny<=landing.y){playerY=landing.y;playerVY=0;isGrounded=true;supportY=landing.y;}else playerY=Math.max(0,ny);
                    }
                    if(isGrounded&&supportY>.15)roofDistance+=travel*.55;
                }
                player.position.y=playerY;
            }
            function hitPlatform(e,oldZ){
                const z=e.mesh.position.z,half=e.length/2;
                const near=Math.min(oldZ,z)<=half+.28&&Math.max(oldZ,z)>=-half-.28;
                const dx=Math.abs(player.position.x-e.mesh.position.x);
                if(!near||z>half+1e-7||dx>e.width/2+.23)return false;
                const h=surfaceHeight(e,Math.max(e.mesh.position.x-e.width/2,Math.min(e.mesh.position.x+e.width/2,player.position.x)),Math.max(z-half,Math.min(z+half,0)));
                if(h===null||h<.08||playerY>=h-.065)return false;
                // A guard absorbs damage once, but never disables the solid surface.
                const protectedNow=invulnTimer>0||giantTimer>0||boostTimer>0||feverTimer>0;
                if(!protectedNow&&!e.hit){
                    if(!consumeGuard()){triggerGameOver();return true;}
                    invulnTimer=1.2;shakeIntensity=.45;sfx.playShieldBreak();spawnParticles(player.position.clone(),0x34d399,14,8);
                }
                e.hit=true;
                // Only resolve upwards when the feet are actually inside the footprint.
                // At the edge we retain guard state and resolve upon entry, not on empty air.
                const solid=surfaceHeight(e,player.position.x,0);
                if(solid!==null&&playerY<solid){playerY=solid;player.position.y=solid;playerVY=0;supportY=solid;isGrounded=true;}
                return false;
            }
            function spawnRoofRoute(front,kind,lane,first=false){const height=kind==='crate'?1.05:1.85;const rampLen=9,roofLen=kind==='crate'?8:24;spawnPlatform('ramp',lane,front,height,rampLen);spawnPlatform(kind,lane,front-rampLen,height,roofLen);spawnStarLine(lane,front-rampLen-2,kind==='crate'?3:(!first&&currentPhase>=3?5:8),height+1.0,2.6);if(!first&&kind!=='crate'&&currentPhase>=3)spawnStarLine(lane,front-rampLen-17,1,height+2.35,2.6);
                if(!first&&kind!=='crate'){const other=lane===0?1:lane===2?1:2;spawnPlatform(kind==='train'?'container':'train',other,front-rampLen-5,height,18);spawnStarLine(other,front-rampLen-7,5,height+1,2.6);}
                if(!first&&kind!=='crate'&&currentPhase>=3){const z=front-rampLen-17;spawnObstacleLow(lane,z,height);}
                platformPatterns++;platformReserve=Math.max(platformReserve,rampLen+roofLen+12);
            }

            // YARU 5: self-contained obstacle patterns. Every pattern leaves an alternate lane.
            let gimmickCount=0;const gimmickTypes=['steps','roofGap','roofGate','spring','stompBox','pendulum','slalom','treasure'];
            function reservePattern(length){platformReserve=Math.max(platformReserve,length+16);}
            function spawnSpring(lane,z){const g=new THREE.Group();prop15(g,'spring',1.75,.62,2.1);return addEntity(g,'jumpPad',lane,z,{spring:true});}
            function spawnStompBox(lane,z){const g=new THREE.Group();prop15(g,'stomp',1.65,.92,1.6);return addEntity(g,'stompBox',lane,z);}
            function pendulumContact(ent,x,y,slide){const angle=ent.angle||0,cx=ent.mesh.position.x+Math.sin(angle)*2.29,cy=3.35-Math.cos(angle)*2.29;return Math.abs(x-cx)<.82&&y<cy+.49&&y+(slide?1:2.20)>cy-.49;}
            function spawnPendulum(lane,z){const g=new THREE.Group();for(const x of [-1.03,1.03])propBox(g,roofMat.steelDark,.14,3.55,.24,x,1.775,0);propBox(g,roofMat.steelDark,2.2,.18,.25,0,3.48,0);const pivot=new THREE.Group();pivot.position.y=3.35;g.add(pivot);propBox(pivot,roofMat.steelDark,.10,1.80,.12,0,-.90,0);prop15(pivot,'pendulum',.98,.98,.98,0,-2.29,0);return addEntity(g,'pendulum',lane,z,{pivot,angle:0,phase:0});}
            function spawnGimmick(kind,z,lane){gimmickCount++;const other=(lane+1)%3;
                if(kind==='steps'){spawnPlatform('crate',lane,z,0.65,5);spawnPlatform('crate',lane,z-7,1.15,6);spawnPlatform('crate',lane,z-15,1.7,12);spawnStarLine(lane,z-18,3,2.7,2.6);reservePattern(29);}
                else if(kind==='roofGap'){spawnPlatform('ramp',lane,z,1.65,9);spawnPlatform('container',lane,z-9,1.65,12);spawnPlatform('train',lane,z-25,1.65,16);spawnStarLine(lane,z-12,3,2.65,2.6);spawnStarLine(lane,z-27,5,2.65,2.6);reservePattern(43);}
                else if(kind==='roofGate'){spawnPlatform('ramp',lane,z,1.65,9);spawnPlatform('bus',lane,z-9,1.65,29);spawnObstacleHigh(lane,z-22,1.65);spawnStarLine(lane,z-12,3,2.65,2.6);spawnStarLine(lane,z-22,2,2.2,2.5);spawnStarLine(lane,z-31,2,2.65,2.6);reservePattern(40);}
                else if(kind==='spring'){spawnSpring(lane,z);spawnStarLine(other,z-4,4,1,2.6);reservePattern(60);}
                else if(kind==='stompBox'){spawnStompBox(lane,z);spawnStarLine(other,z-3,4,1,2.6);reservePattern(14);}
                else if(kind==='pendulum'){spawnPendulum(lane,z);spawnStarLine(other,z-2,4,1,2.6);reservePattern(14);}
                else if(kind==='slalom'){for(let j=0;j<3;j++){const l=(lane+j)%3;spawnObstacleWall(l,z-j*58);spawnStarLine((l+1)%3,z-j*58,2,1,2.6);}reservePattern(121);}
                else if(kind==='treasure'){spawnPlatform('ramp',lane,z,1.25,8);spawnPlatform('container',lane,z-8,1.25,22);spawnStarLine(lane,z-10,10,2.25,1.9);spawnStarLine(other,z-5,5,1,3);reservePattern(32);}
            }
            // YARU 7: theme art is separate from the authoritative three-lane collision map.
            const WORLDS=[
              {name:'고대 유적',hint:'석문 · 덩굴 · 진자 함정',goal:600,sky:0xa6d9c7,fog:0xa6d9c7,floor:0x9b957c,line:0xe0d5ad,edge:0x517a60,ground:0x648c65,stone:0xb7b195,accent:0x3d8063,sun:0xffe8ab,roof:'crate',pool:['steps','pendulum','stompBox','treasure']},
              {name:'도심 철도',hint:'열차 · 차량 지붕 · 경사로',goal:800,sky:0xb5d8ed,fog:0xb5d8ed,floor:0x667b8a,line:0xe2dfbd,edge:0xe9aa55,ground:0x76869b,stone:0x7893ac,accent:0xc87150,sun:0xffefc8,roof:'train',pool:['roofGap','roofGate','slalom','treasure']},
              {name:'황금 사막',hint:'사암 계단 · 낙석형 장애물 · 보물',goal:1000,sky:0xf3c794,fog:0xf3c794,floor:0xc99c62,line:0xf4dfa9,edge:0xa56f44,ground:0xd9b578,stone:0xd9a361,accent:0x85624b,sun:0xfff0b1,roof:'crate',pool:['steps','treasure','pendulum','stompBox']},
              {name:'설원의 마을',hint:'눈덩이 · 설원 지붕 · 연속 이동',goal:1300,sky:0xb4dbe9,fog:0xb4dbe9,floor:0xa3bbc9,line:0xeefaff,edge:0x7497b5,ground:0xddebf0,stone:0xf4f8f8,accent:0x487b85,sun:0xfff3d5,roof:'crate',pool:['slalom','steps','spring','roofGap']},
              {name:'용암 지대',hint:'분출구 · 붕괴 타일 · 고지대',goal:1600,sky:0x8b5261,fog:0x8b5261,floor:0x655762,line:0xb08b82,edge:0xff9459,ground:0x8e4750,stone:0x4c4055,accent:0xf17c43,sun:0xffa760,roof:'crate',pool:['steps','roofGap','pendulum','spring']},
              {name:'하늘 왕국',hint:'공중 섬 · 스프링 · 연속 도약',goal:2000,sky:0x94b9e9,fog:0x94b9e9,floor:0xc3c5d8,line:0xf8ecd1,edge:0x8d9bbb,ground:0x819fc4,stone:0xe3e4ef,accent:0xa88cc4,sun:0xffeab9,roof:'crate',pool:['spring','roofGap','steps','treasure']},
              {name:'사이버 시티',hint:'광선 게이트 · 반전 · 고속 경로',goal:2500,sky:0x293557,fog:0x293557,floor:0x44506e,line:0x8ee1e4,edge:0x8e90eb,ground:0x35435e,stone:0x5a6087,accent:0x5bd4d5,sun:0xe6a1d7,roof:'container',pool:['roofGate','slalom','spring','roofGap']},
              {name:'수정 광산',hint:'수정벽 · 광산 수레형 전차 · 보물',goal:0,sky:0x535875,fog:0x535875,floor:0x6b607e,line:0xb0b9dd,edge:0x93b4d4,ground:0x4e4961,stone:0x777091,accent:0x72cfcc,sun:0xa6dde8,roof:'container',pool:['stompBox','treasure','pendulum','roofGap']}
            ];
            let selectedWorld=0,activeWorld=0;const worldBatches=new Map();
            function worldIndex(v){return Number.isInteger(v)&&v>=0&&v<WORLDS.length?v:0;}
            function cleanWorldRecords(raw){return WORLDS.map((_,i)=>{const r=Array.isArray(raw)?raw[i]:null;return {distance:Number.isSafeInteger(r?.distance)&&r.distance>=0?r.distance:0,score:Number.isSafeInteger(r?.score)&&r.score>=0?r.score:0,total:Math.max(Number.isSafeInteger(r?.total)&&r.total>=0?r.total:0,Number.isSafeInteger(r?.distance)&&r.distance>=0?r.distance:0)};});}
            const EXPLORATION_MULTIPLIER12=4;
            function worldUnlocked(i,records){return i===0||WORLDS.slice(0,i).every((w,j)=>records[j].distance>=w.goal||(records[j].total||0)>=w.goal*EXPLORATION_MULTIPLIER12);}
            function recordWorld(records,i,d,sc){const old=records[i];records[i]={distance:Math.max(old.distance,Math.floor(d)),score:Math.max(old.score,Math.floor(sc)),total:Math.min(Number.MAX_SAFE_INTEGER,(old.total||0)+Math.max(0,Math.floor(d)))};}
            function theme(){return WORLDS[activeWorld];}
            // 11.6: uploaded environment models, indexed and palette baked; art only.

            const WORLD16_DATA=JSON.parse(window.__RAS23.WORLD16_DATA.join(""));delete window.__RAS23.WORLD16_DATA;

            const world16Geometry=new Map();
            function world16Geo(key){let g=world16Geometry.get(key);if(g)return g;const d=WORLD16_DATA.models[key];const bytes=x=>Uint8Array.from(atob(x),c=>c.charCodeAt(0));const p=Float32Array.from(new Int16Array(bytes(d.p).buffer),v=>v/30000),n=Float32Array.from(new Int16Array(bytes(d.n).buffer),v=>v/32767),rgb=Float32Array.from(bytes(d.c),v=>{const a=v/255;return a<=.04045?a/12.92:Math.pow((a+.055)/1.055,2.4);});g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('normal',new THREE.BufferAttribute(n,3));g.setAttribute('color',new THREE.BufferAttribute(rgb,3));g.setIndex(new THREE.BufferAttribute(new Uint16Array(bytes(d.i).buffer),1));g.computeBoundingSphere();world16Geometry.set(key,g);return g;}
            const world16Mat=new THREE.MeshToonMaterial({color:0xffffff,gradientMap:toonGradient,vertexColors:true});
            const sceneryDummy=new THREE.Object3D();
            function buildWorldScenery(id){
                const w=WORLDS[id],groups=new Map();
                for(const [key,x,y,z,sx,sy,sz,ry] of WORLD16_DATA.layouts[id]){if(!groups.has(key))groups.set(key,{geometry:world16Geo(key),material:world16Mat,offsets:[],key});groups.get(key).offsets.push([x,y,z,sx,sy,sz,0,ry,0]);}
                if(id!==5)groups.set('ground',{key:'ground',geometry:geo('BoxGeometry',1,1,1),material:toon(w.ground),offsets:[[-14.65,-.66,0,20.6,1,20,0,0,0],[14.65,-.66,0,20.6,1,20,0,0,0]]});
                return Array.from(groups.values(),b=>{const mesh=new THREE.InstancedMesh(b.geometry,b.material,TRACK_SEGMENT_COUNT*b.offsets.length);mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);mesh.frustumCulled=false;scene.add(mesh);const fixed=['ground','rail','snowHouse','snowRoof','skyIsland','skyTree','skyArch'].includes(b.key);const variants=Array.from({length:TRACK_SEGMENT_COUNT},(_,si)=>b.offsets.map((o,j)=>{if(fixed)return [0,1];const margin=Math.max(0,10-Math.abs(o[2])-.5*(Math.abs(Math.sin(o[7]))*o[3]+Math.abs(Math.cos(o[7]))*o[5]));return [Math.min(.7,margin)*Math.sin(si*2.4+j*1.9),.88+.12*(.5+.5*Math.cos(si*1.7+j*2.2))];}));return {...b,mesh,variants};});
            }
            function setWorldArt(id){activeWorld=worldIndex(id);const w=theme();scene.background.setHex(w.sky);scene.fog.color.setHex(w.fog);scene.fog.density=activeWorld===7?.015:.0115;sunMat.color.setHex(w.sun);sunRing.visible=false;sunMesh.visible=activeWorld!==7;sunMesh.scale.setScalar(activeWorld===2?.75:.55);
                if(!worldBatches.has(activeWorld))worldBatches.set(activeWorld,buildWorldScenery(activeWorld));for(const [i,b] of worldBatches)for(const v of b)v.mesh.visible=i===activeWorld;
                if(trackBatches.length){trackBatches[0].mesh.material.color.setHex(w.floor);trackBatches[1].mesh.material.color.setHex(w.line);trackBatches[2].mesh.material.color.setHex(w.edge);trackBatches[3].mesh.visible=false;trackBatches[4].mesh.visible=false;}
                syncScenery();
            }
            let sideView30=false;let lastScenerySync18=null;function syncScenery(){const batch=worldBatches.get(activeWorld);if(!batch)return;const stamp=activeWorld+'|'+sideView30+'|'+trackSegments.map(seg=>seg.position.z).join('|');if(stamp===lastScenerySync18)return;lastScenerySync18=stamp;for(const b of batch){let n=0;for(let si=0;si<trackSegments.length;si++){const seg=trackSegments[si],z=seg.position.z;if(z>24)continue;for(let j=0;j<b.offsets.length;j++){const o=b.offsets[j],variant=b.variants[si][j];if(sideView30&&o[0]>0&&b.key!=='ground')continue;sceneryDummy.position.set(o[0],o[1],z+o[2]+variant[0]);sceneryDummy.scale.set(o[3]*variant[1],o[4]*variant[1],o[5]*variant[1]);sceneryDummy.rotation.set(o[6],o[7],o[8]);sceneryDummy.updateMatrix();b.mesh.setMatrixAt(n++,sceneryDummy.matrix);}}b.mesh.count=n;b.mesh.instanceMatrix.needsUpdate=true;}}
            function spawnWorldFeature(z,lane){const w=theme(),other=(lane+1)%3;
                // Every world variant uses existing tested collision classes; decorations do not collide.
                if(activeWorld===0){spawnGimmick('pendulum',z,lane);return;}
                if(activeWorld===1){spawnRoofRoute(z,'train',lane);return;}
                if(activeWorld===2){const g=new THREE.Group();const b=new THREE.Mesh(geo('DodecahedronGeometry',1,0),worldObstacleMaterial(w.stone));b.scale.set(1.03,.48,.55);b.position.y=.47;g.add(b);addEntity(g,'low',lane,z,{baseY:0,obstacleHeight:.95,contactHalf:1.03,contactDepth:1.15});spawnStarLine(other,z,4,1,2.6);return;}
                if(activeWorld===3){const g=new THREE.Group();const b=new THREE.Mesh(geo('SphereGeometry',.78,16,12),worldObstacleMaterial(0xeaf5fa));b.position.y=.79;g.add(b);addEntity(g,'moving',lane,z,{movePhase:patternRandom()*Math.PI*2,moveSpeed:2.1,baseY:.01,obstacleHeight:1.56,contactHalf:.78,contactDepth:1.38});spawnStarLine(other,z,4,1,2.6);return;}
                if(activeWorld===4){const g=new THREE.Group();prop15(g,'spikes',2.12,.91,.9);addEntity(g,'low',lane,z,{baseY:0,obstacleHeight:.91,contactDepth:1.05});spawnStarLine(other,z,4,1,2.6);return;}
                if(activeWorld===5){spawnGimmick('spring',z,lane);return;}
                if(activeWorld===6){const g=new THREE.Group();for(const x of [-1.04,1.04])propBox(g,worldObstacleMaterial(0x646c9b),.18,3.2,.35,x,1.6,0);propBox(g,worldObstacleMaterial(0xf25a72),2.15,1.45,.25,0,2.25,0);addEntity(g,'high',lane,z,{baseY:0});spawnStarLine(other,z,4,1,2.6);return;}
                spawnRouteChariot(lane,z);spawnStarLine(other,z,4,1,2.6);
            }
            const worldObstacleMats=new Map();function worldObstacleMaterial(c){if(!worldObstacleMats.has(c))worldObstacleMats.set(c,toon(c));return worldObstacleMats.get(c);}

            // YARU 6: conservative route proof, separate deterministic pattern RNG.
            // World units are distinct from the displayed distance (world distance * .55).
            const SPEED_CAP=68, LOOKAHEAD=115;
            const difficulty=[
                [0,24,64,'입문'],[100,26,64,'초급'],[300,29,63,'입체 경로'],
                [600,32,62,'중급'],[1000,35,61,'연속 도전'],[2000,39,60,'고급'],
                [3500,43,59,'상급'],[5000,46,58,'전문가'],[10000,46,56,'마스터']
            ];
            let routeSeed=1,routeTravel=0,routeAudit={accepted:0,rejected:0,fallback:0,last:[],lastEnd:0};
            function patternRandom(){routeSeed=(Math.imul(routeSeed,1664525)+1013904223)>>>0;return routeSeed/4294967296;}
            function int37(lo,hi){return lo+Math.floor(patternRandom()*(hi-lo+1));}
            function range37(lo,hi){return lo+(hi-lo)*patternRandom();}
            function pick37(pool){return pool[int37(0,pool.length-1)];}
            function shuffle37(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=int37(0,i);[a[i],a[j]]=[a[j],a[i]];}return a;}
            function initRoutes(seed){routeSeed=(seed>>>0)||1;routeTravel=0;routeAudit={accepted:0,rejected:0,fallback:0,last:[],lastEnd:0};}
            // v0.1.26: fixed-seed and competitive score modes retain their old course/economy.
            const difficulty26=[[0,24,64,'기본 조작 · 기술 코인'],[75,27,62,'돌진 장애물'],[170,30,60,'연속 회피'],[300,33,59,'복합 경로'],[500,36,58,'챌린지 구간'],[800,39,57,'고속 복합'],[1200,42,56,'전문가'],[1800,45,55,'극한 도전'],[2600,46,54,'마스터'],[3500,46,54,'마스터 II'],[4500,46,54,'마스터 III'],[6000,46,54,'그랜드 마스터'],[8000,46,54,'레전드'],[10000,46,54,'초월']];
            function newRoute26(){return !runMode.fixed&&!['time','gold'].includes(runMode.id);}
            function difficultyFor26(){return newRoute26()?difficulty26:difficulty;}
            function phaseAt30(d){return newRoute26()&&d>=12000?15+Math.floor((d-12000)/2000):tierAt(d)+1;}
            function phaseTitle30(p){return p>difficulty26.length?'무한 도전 · '+(p-14):difficultyFor26()[p-1][3];}
            let sidePlan30=null,nextSide30=1200,sideActive30=false,sideBlend30=0,sideFault30=false;
            let sideWarn36="",sideVelocity36=24;
            let debuff30='',debuffLeft30=0;
            const DEBUFF30={ice:{name:'빙결 · 이동 둔화',duration:3,color:0x0086ef},confuse:{name:'혼란 · 좌우 반전',duration:3,color:0xa600e8},seal:{name:'봉인 · 회피 보너스 정지',duration:4,color:0xf00045},curse:{name:'저주 · 코인 손실',duration:0,color:0xe43b00}};
            const hazardRed30=toon(0xef4659),hazardDark30=toon(0x4e3449),hazardWhite30=toon(0xffe0cb),birdBody30=toon(0x467f9c),birdWing30=toon(0x264967),birdBeak30=toon(0xf5b65e);
            const debuffMats30=Object.fromEntries(Object.entries(DEBUFF30).map(([k,v])=>[k,new THREE.MeshBasicMaterial({color:v.color,toneMapped:false})]));const debuffRing31=new THREE.MeshBasicMaterial({color:0xff142d,toneMapped:false});const sideJump31=new THREE.MeshBasicMaterial({color:0x0069d9,toneMapped:false});const sideSlide31=new THREE.MeshBasicMaterial({color:0xe94b00,toneMapped:false});
            function reset30(){sideWarn36='';sideVelocity36=24;sidePlan30=null;nextSide30=1200;sideActive30=false;sideBlend30=0;sideFault30=false;sideView30=false;debuff30='';debuffLeft30=0;}
            function debuffDirection30(){return reverseTimer>0||debuff30==='confuse'&&debuffLeft30>0;}
            function takeDebuff30(kind){if(debuffLeft30>0||reverseTimer>0||skillProtected26())return false;const d=DEBUFF30[kind];if(!d)return false;if(kind==='curse'){const loss=Math.min(starsCollected,Math.max(1,Math.min(12,Math.ceil(starsCollected*.12))));starsCollected-=loss;noticeSkill26('저주 · -'+loss+' 코인');}else{debuff30=kind;debuffLeft30=d.duration;noticeSkill26(d.name);}resetSkillStreak26();sfx.playWarning();return true;}
            function spawnDebuff30(kind,lane,z){const g=new THREE.Group(),m=debuffMats30[kind],core=new THREE.Mesh(geo('OctahedronGeometry',.56,0),m);core.position.y=1.25;g.add(core);const ring=new THREE.Mesh(geo('TorusGeometry',.77,.105,8,24),debuffRing31);ring.position.y=1.25;g.add(ring);propBox(g,hazardWhite30,.13,.43,.13,0,1.38,.48);propBox(g,hazardWhite30,.13,.13,.13,0,1.04,.48);return mark31(addEntity(g,'debuff30',lane,z,{debuffKind30:kind}),badLabels31[kind],'bad',2.38,1.95);}
            function debuffRow30(z,open,level,n){const risky=(open+1)%3;const keys=level>=5?['ice','confuse','seal','curse']:['ice','seal','curse'];spawnDebuff30(keys[n%keys.length],risky,z);spawnStarLine(open,z+8,4,1,3);spawnStarLine(risky,z+13,3,1,3);skillCoin26(risky,z-4,'jump',3);for(let j=0;j<6;j++)spawnStarLine(open,z-35-j*45,2,1,3);spawnStarLine(open,z-270,1,1,3);}
            function birdRow30(z,level,n,side=false){const open=n%2===0?0:2,lo=side?1:open===0?1:0,hi=side?1:lo+1;const g=new THREE.Group(),body=new THREE.Group();g.add(body);body.position.y=1.83;const b=new THREE.Mesh(geo('SphereGeometry',.55,12,8),birdBody30);b.scale.set(.52,.64,1.05);body.add(b);const head=new THREE.Mesh(geo('SphereGeometry',.26,10,8),birdBody30);head.position.set(0,.13,.53);body.add(head);const beak=new THREE.Mesh(geo('ConeGeometry',.15,.36,5),birdBeak30);beak.rotation.x=Math.PI/2;beak.position.set(0,.08,.83);body.add(beak);const wings=[];for(const sign of [-1,1]){const w=new THREE.Group();w.position.x=sign*.16;const wing=new THREE.Mesh(geo('SphereGeometry',1,10,6),birdWing30);wing.scale.set(.56,.09,.30);wing.position.x=sign*.43;w.add(wing);body.add(w);wings.push(w);}const e=addEntity(g,'bird30',lo,z,{bird30:body,wings30:wings,lo30:lo,hi30:hi,phase30:n*.73,sweepSpeed30:Math.min(3.1,2+Math.max(0,level-2)*.12),contactDepth:1.05});if(!side)spawnStarLine(open,z+6,4,1,3);return e;}
            function dropRow30(z,lane){const g=new THREE.Group(),rock=new THREE.Mesh(geo('DodecahedronGeometry',.70,1),roofMat.steelDark);rock.scale.set(1.10,.90,1);g.add(rock);rock.position.y=6;const mark=new THREE.Mesh(geo('TorusGeometry',.79,.095,8,28),hazardRed30);mark.rotation.x=-Math.PI/2;mark.position.y=.07;g.add(mark);const center=new THREE.Mesh(geo('CylinderGeometry',.62,.62,.045,20),hazardDark30);center.position.y=.035;g.add(center);const e=addEntity(g,'drop30',lane,z,{rock30:rock,mark30:mark,contactDepth:1.18});return e;}
            function stepHazard30(e,dt){if(e.type==='bird30'){e.phase30+=dt*e.sweepSpeed30;const f=.5+.5*Math.sin(e.phase30);e.mesh.position.x=LANES[e.lo30]+(LANES[e.hi30]-LANES[e.lo30])*f;e.bird30.position.y=1.86+.12*Math.sin(e.phase30*1.8);for(let i=0;i<2;i++)e.wings30[i].rotation.z=(i?1:-1)*(.24+.54*Math.sin(e.phase30*8));}else if(e.type==='drop30'){const z=e.mesh.position.z,t=Math.max(0,Math.min(1,(z+42)/28));e.rock30.position.y=.68+5.4*(1-t*t);e.mark30.visible=z<0;e.rock30.rotation.z=t*.32;}}
            function contactHazard30(e,dx,y,slide,giant){const top=y+(slide?1:2.2)*(giant?1.7:1);if(e.type==='bird30'){const h=e.bird30.position.y;return dx<1.10+(giant?.2:0)&&y<h+.38&&top>h-.38;}if(e.type==='drop30'){const h=e.rock30.position.y;return dx<1.08+(giant?.2:0)&&y<h+.61&&top>h-.61;}return false;}
            // Isolated side-run lab: shared assets/physics, single longitudinal track.
            const SIDE32_TRANSITION=.86, SIDE32_CAP=52, SIDE36_WARN=3;
            function sideSpeed32(speed,mult){return Math.min(SIDE32_CAP,Math.max(42,speed*1.12)*mult);}
            function sidePace36(speed,mult,b){const t=b*b*(3-2*b),v=Math.min(SPEED_CAP,speed*mult);return v+(sideSpeed32(speed,mult)-v)*t;}
            function sideWarning36(plan,active,travel,velocity){if(!plan)return null;const remain=(active?plan.end:plan.start)-travel;if(remain<=0)return null;return {direction:active?'long':'side',seconds:Math.max(1,Math.ceil(remain/Math.max(1,velocity))),ready:remain<=velocity*SIDE36_WARN};}
            // Side course uses intended arrival positions, including independent obstacle speeds.
            function sideArrival35(z,ratio=0,start=48){const d=-z;return d>start?d-start+start/(1+ratio):d/(1+ratio);}
            function sideSpawnZ35(arrival,ratio=0,start=48){return -(arrival+start*ratio/(1+ratio));}
            function sideRows30(z,level,n){
                const count=int37(4,level>=8?9:7);let cursor=-z+int37(0,28);
                const paceMat35={jump:sideJump31,slide:sideSlide31};
                function make(kind,at,group,motion=null){
                    let e,action='jump',base=0,ratio=0;
                    if(kind==='roof'){base=1.65;const len=pick37([26,28,30]),roof=pick37([theme().roof,theme().roof,'bus','container','train']);spawnPlatform('ramp',1,-at,base,9);spawnPlatform(roof,1,-at-9,base,len);const onRoof=at+int37(19,22);if(patternRandom()<.35){e=spawnObstacleHigh(1,-onRoof,base);action='slide';}else e=spawnObstacleLow(1,-onRoof,base);}
                    else if(kind==='spring'){e=spawnSpring(1,-at);action='spring';}
                    else if(kind==='low'||kind==='lowPair')e=spawnObstacleLow(1,-at);
                    else if(kind==='high'){e=spawnObstacleHigh(1,-at);action='slide';}
                    else if(kind==='bird'){e=birdRow30(-at,level,int37(0,9999),true);e.phase30=range37(0,Math.PI*2);e.sweepSpeed30=range37(1.6,3.1);action='slide';}
                    else if(kind==='drop'){e=dropRow30(-at,1);}
                    else if(kind==='fast'||kind==='slow'||kind==='rollPair'){
                        ratio=motion??(kind==='fast'?range37(.25,.58):range37(-.25,-.08));e=spawnTrap23(pick37(['stoneRoll','spikeRoll']),1,sideSpawnZ35(at,ratio));e.sideMotion35=ratio;
                    }else{e=spawnTrap23(kind,1,-at);if(kind==='laserBar')action='slide';}
                    if(e.trap23)e.phase23=range37(0,Math.PI*2);e.sideRow30=action;e.sideKind35=kind;e.sideGroup32=group;if(action!=='spring')e.skillHazard26=action;
                    // Preserve the original models. Expose the gate/barrier face in the side view.
                    if(e.type==='low'||e.type==='high'){
                        e.mesh.rotation.y=Math.PI/2;e.contactDepth=1.32;
                        const y=e.type==='low'?.83:1.65;
                        propBox(e.mesh,paceMat35[action],2.13,.12,.58,0,y,0);
                    }
                    // Side-facing signs distinguish timing and action, not just colour.
                    const label=ratio>0?'↑ 돌진':ratio<0?'↑ 느림':kind==='laserBar'?'↓ 이동 레이저':kind==='bird'?'↓ 비행 장애물':kind==='drop'?'↑ 낙하물':kind==='spring'?'↑ 스프링':action==='jump'?'↑ 점프':'↓ 슬라이드';
                    if(kind!=='rollPair')mark31(e,label,action==='slide'?'actionSlide':'actionJump',base+(action==='slide'?3.55:2.35),3.3);
                    if(action!=='spring'&&kind!=='lowPair'&&kind!=='rollPair'){
                        const c=skillCoin26(1,ratio? -at:e.mesh.position.z,action,kind==='fast'?3:2);c.mesh.position.y=base;
                    }
                    return e;
                }
                let previous='';
                for(let j=0;j<count;j++){
                    const start=entities.length;let at=cursor;
                    const special=patternRandom();
                    const simple=['low','high','fast','slow','floorSpike','laserBar',...(level>=2?['bird','drop']:[])];let first=pick37([...simple,'roof','spring'].filter(k=>k!==previous));previous=first;
                    let pat=[first];
                    if(first!=='roof'&&first!=='spring'){
                        const length=int37(1,level>=4?4:3);
                        for(let k=1;k<length;k++)pat.push(pick37(simple));
                        if(first==='low'&&special<.25)pat.splice(1,0,'lowPair');
                        if(level>=2&&(first==='fast'||first==='slow')&&special<.50)pat.splice(1,0,'rollPair');
                    }
                    let prior=null;
                    for(let k=0;k<pat.length;k++){
                        const kind=pat[k];
                        if(k){const min=prior.sideRow30==='slide'?25:kind==='high'||kind==='laserBar'||kind==='bird'?32:44;at+=kind==='lowPair'?4:kind==='rollPair'?range37(.2,1.4):min+int37(0,12);}
                        prior=make(kind,at,j,kind==='rollPair'?(prior.sideMotion35>0?range37(-.25,-.08):range37(.25,.58)):null);
                    }
                    for(const part of entities.slice(start))part.sideGroup32=j;
                    const tail=at+(first==='roof'?39:first==='spring'?54:0);
                    spawnStarLine(1,-tail-int37(9,15),int37(2,5),1,range37(2.4,3.4));
                    cursor=tail+int37(first==='spring'?70:56,first==='spring'?94:80);
                }
            }

            function sideProof30(batch){
                const rows=batch.filter(e=>e.sideRow30),haz=batch.filter(e=>hazardTypes.has(e.type));
                if(!rows.length||haz.some(e=>e.lane!==1||!Number.isInteger(e.sideGroup32)))return null;
                const ids=[...new Set(rows.map(e=>e.sideGroup32))];
                const groups=ids.map(id=>{const parts=haz.filter(e=>e.sideGroup32===id).map(hazardInterval),spring=rows.some(e=>e.sideGroup32===id&&e.sideRow30==='spring');return {lane:1,start:Math.min(...parts.map(p=>p.start)),end:Math.max(...parts.map(p=>p.end))+(spring?SIDE32_CAP*1.12:0)};}).sort((a,b)=>a.start-b.start);
                if(groups.some((g,i)=>!Number.isFinite(g.start)||!Number.isFinite(g.end)||(i&&g.start-groups[i-1].end<39)))return null;
                for(const id of ids){const r=rows.filter(e=>e.sideGroup32===id).sort((a,b)=>sideArrival35(a.mesh.position.z,a.sideMotion35||0)-sideArrival35(b.mesh.position.z,b.sideMotion35||0));if(r.length>5)return null;for(let i=1;i<r.length;i++){const a=r[i-1],b=r[i],gap=sideArrival35(b.mesh.position.z,b.sideMotion35||0)-sideArrival35(a.mesh.position.z,a.sideMotion35||0);const min=a.sideRow30==='slide'?24:b.sideRow30==='slide'?31:43;if(b.sideKind35==='rollPair'){if(!a.sideMotion35||a.sideMotion35*b.sideMotion35>=0||gap<0||gap>1.5)return null;}else if(b.sideKind35==='lowPair'?a.sideRow30!=='jump'||gap<3.9||gap>4.1:gap<min)return null;}}
                return groups;
            }
            function spawnAllowed31(){return !sidePlan30&&!sideActive30&&sideBlend30<=.001;}
            function sideTick30(dt){
                if(sidePlan30){const t=routeTravel;
                    if(!sideActive30&&t>=sidePlan30.start){sideWarn36='';sideActive30=true;sideFault30=false;currentLane=1;targetX=0;noticeSkill26('SIDE RUN · W/Space 점프 · S 슬라이드');sfx.playPhaseUp();}
                    if(sideActive30&&t>=sidePlan30.end){sideWarn36='';sideActive30=false;sidePlan30=null;nextSide30=distance+int37(650,1200);if(!sideFault30){awardCoins(8,0);noticeSkill26('SIDE RUN 완료 · +8 코인');}else noticeSkill26('SIDE RUN 완료');}
                }
                sideBlend30=Math.max(0,Math.min(1,sideBlend30+(sideActive30?1:-1)*dt/SIDE32_TRANSITION));
            }
            // Camera is solved from the avatar screen anchor, not a fixed world pivot.
            function sideFrame32(b,camX,camY,targetY,fov,aspect,elevation,px=0,feet=0,scale=1){
                const t=b*b*(3-2*b),mix=(a,b)=>a+(b-a)*t;
                const tanV=Math.tan(fov*Math.PI/360),tanH=tanV*Math.max(.25,aspect);
                const anchor=[px,feet+1.15*scale,0];
                const base=[camX,camY,8.5],aim=[camX*.55,targetY,-10];
                const sub=(a,b)=>a.map((v,i)=>v-b[i]),dot=(a,b)=>a.reduce((v,x,i)=>v+x*b[i],0);
                const unit=a=>{const n=Math.hypot(...a);return a.map(v=>v/n);};
                const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
                const f0=unit(sub(aim,base)),r0=unit(cross(f0,[0,1,0])),u0=cross(r0,f0),rel=sub(anchor,base);
                const d0=Math.max(.5,dot(rel,f0));
                const nx0=dot(rel,r0)/(d0*tanH),ny0=dot(rel,u0)/(d0*tanV);
                const yaw=mix(Math.atan2(-f0[0],-f0[2]),Math.PI/2),pitch=mix(Math.asin(-f0[1]),.075);
                const f=[-Math.sin(yaw)*Math.cos(pitch),-Math.sin(pitch),-Math.cos(yaw)*Math.cos(pitch)],r=unit(cross(f,[0,1,0])),u=cross(r,f);
                // Use less horizontal world span on narrow screens, without stretching canvas.
                const width=Math.max(24,aspect*14.2);
                const sideDepth=Math.max(width/(2*tanH),12.6/(2*tanV));
                const nx=mix(Math.max(-.62,Math.min(.62,nx0)),-.60),ny=mix(Math.max(-.54,Math.min(.45,ny0)),-.24);
                let d=mix(d0,sideDepth);
                // Fit conservative avatar bounds, including giant/airborne states, with a roll margin.
                for(const xx of [-.70,.70])for(const yy of [-1.15,1.45])for(const zz of [-.65,.65]){
                    const v=[xx*scale,yy*scale,zz*scale],q=dot(v,f),h=dot(v,r),k=dot(v,u);
                    for(const sign of [-1,1])d=Math.max(d,(sign*h-.88*tanH*q)/(tanH*(.88-sign*nx)),(sign*k-.88*tanV*q)/(tanV*(.88-sign*ny)),.5-q);
                }
                const c=anchor.map((v,i)=>v-d*f[i]-nx*d*tanH*r[i]-ny*d*tanV*u[i]);
                const target=c.map((v,i)=>v+d*f[i]);
                return {x:c[0],y:c[1],z:c[2],tx:target[0],ty:target[1],tz:target[2],t};
            }
            function sideHUD30(){
                const h=$('side-hud30'),d=$('debuff-hud30'),w=$('side-warning36'),cue=$('side-action36');
                const warning=sideWarning36(sidePlan30,sideActive30,routeTravel,sideVelocity36);
                const entering=warning?.direction==='side'&&(warning.ready||sideWarn36==='side'),exiting=!sideActive30&&sideBlend30>.02;
                w.hidden=!(warning&&(warning.ready||sideWarn36===warning.direction));
                if(!w.hidden){const side=warning.direction==='side';$('side-warning-title36').textContent=side?'곧 횡이동으로 변경 됩니다!':'곧 종이동으로 변경 됩니다!';$('side-warning-keys36').textContent=side?'W / SPACE 점프 · S 슬라이딩':'A / D 좌우 이동 · W / SPACE 점프';$('side-warning-time36').textContent=warning.seconds+'초';}
                h.hidden=!(sideActive30||entering||exiting);d.hidden=debuffLeft30<=0;
                if(!d.hidden)d.textContent='⚠ '+DEBUFF30[debuff30].name+' '+debuffLeft30.toFixed(1)+'s';
                cue.hidden=!sideActive30||sideBlend30<.85;
                if(h.hidden)return;
                if(entering){h.textContent='SIDE RUN 준비';return;}
                if(exiting){h.textContent='정면 복귀 · A/D 좌우 이동';return;}
                h.textContent='SIDE RUN · W / SPACE 점프 · S 슬라이딩';
                if(cue.hidden)return;
                const next=entities.filter(e=>e.sideRow30&&!e.hit&&!e.skillDone26&&e.mesh.position.z<-.25).map(e=>({e,d:sideArrival35(e.mesh.position.z,e.sideMotion35||0)})).sort((a,b)=>a.d-b.d).slice(0,2);
                if(!next.length||next[0].d/Math.max(1,sideVelocity36)>3.2){cue.hidden=true;return;}
                const {e,d:gap}=next[0],action=e.sideRow30,slide=action==='slide';
                cue.dataset.action=slide?'slide':'jump';
                $('side-action-icon36').textContent=slide?'↓':'↑';
                $('side-action-title36').textContent=action==='spring'?'스프링':slide?'슬라이딩':'점프';
                $('side-action-key36').textContent=action==='spring'?'자동 도약':slide?'S / ↓':'W / SPACE / ↑';
                $('side-action-time36').textContent=Math.max(0,gap*.55).toFixed(0)+'m';
                $('side-action-next36').textContent=next[1]?(next[1].e.sideKind35==='rollPair'&&next[1].d-gap<1.6?'동시 접근 · 한 번에 점프':'다음: '+(next[1].e.sideRow30==='slide'?'↓ 슬라이딩':next[1].e.sideRow30==='spring'?'↑ 스프링':'↑ 점프')):'';
            }


            function tierAt(d){const table=difficultyFor26();let i=0;while(i+1<table.length&&d>=table[i+1][0])i++;return i;}
            function paceAt(d){const table=difficultyFor26(),i=tierAt(d),a=table[i],b=table[i+1];return b?a[1]+(b[1]-a[1])*Math.max(0,Math.min(1,(d-a[0])/(b[0]-a[0]))):a[1];}

            const TRAPS23=['spikeRoll','floorSpike','laserBar','stoneRoll'];
            function spawnTrap23(kind,lane,z){const g=new THREE.Group(),moving=new THREE.Group();g.add(moving);let phase=0;
                if(kind==='spikeRoll'){moving.position.y=.60;const drum=new THREE.Mesh(geo('CylinderGeometry',.32,.32,1.84,12),roofMat.wood);drum.rotation.z=Math.PI/2;moving.add(drum);for(let i=0;i<8;i++){const a=i*Math.PI/4;for(const x of [-.68,0,.68]){const spike=new THREE.Mesh(geo('ConeGeometry',.10,.28,5),roofMat.steel);spike.position.set(x,Math.cos(a)*.40,Math.sin(a)*.40);spike.rotation.x=a;moving.add(spike);}}}
                else if(kind==='floorSpike'){propBox(g,roofMat.steelDark,2.12,.11,2.0,0,.055,0);for(const x of [-.63,0,.63])for(const zz of [-.62,0,.62]){const a=new THREE.Mesh(geo('ConeGeometry',.16,.78,6),matHazard);a.position.set(x,.39,zz);moving.add(a);}}
                else if(kind==='laserBar'){for(const x of [-.96,.96])propBox(g,roofMat.steelDark,.15,2.85,.26,x,1.425,0);propBox(moving,matHazard,1.8,.21,.25,0,0,0);moving.position.y=1.82;}
                else {const a=new THREE.Mesh(geo('DodecahedronGeometry',.76,1),roofMat.steelDark);moving.add(a);moving.position.y=.78;}
                return addEntity(g,kind,lane,z,{trap23:moving,phase23:phase});}
            function chargingRoll26(kind,lane,z,level){const e=spawnTrap23(kind,lane,z);e.charge26=level>=4?.48:.35;e.chargeStart26=48;e.skillHazard26='jump';const sign=new THREE.Group();propBox(sign,matChariotSpike,.18,.65,.19,0,2.7,0);propBox(sign,matChariotSpike,.18,.19,.19,0,2.18,0);e.mesh.add(sign);e.warning26=sign;return e;}
            function rollAdvance26(z,dz,ratio,start=48){const before=Math.min(dz,Math.max(0,-start-z));return dz+(dz-before)*ratio;}
            function skillProtected26(){return rocketTimer>0||flightLanding||giantTimer>0||boostTimer>0||feverTimer>0||invulnTimer>0;}
            function perfectPass26(e,oldZ,newZ,dx,depth){if(!e.skillHazard26||e.hit||e.skillDone26||debuff30==='seal'&&debuffLeft30>0)return;
                if(oldZ<=0&&newZ>=0)e.skillAtCenter26=dx<.82&&!skillProtected26()&&(e.skillHazard26==='slide'?isSliding:!isGrounded&&playerY>.85);
                if(oldZ<=depth&&newZ>depth){e.skillDone26=true;if(!e.skillAtCenter26||skillProtected26()||dx>=.95)return;skillStreak26=skillWindow26>0?skillStreak26+1:1;skillWindow26=10;const n=skillStreak26%3===0?2:1;awardCoins(n,0);score+=35*n;sfx.playStar(Math.min(5,skillStreak26+1));noticeSkill26('퍼펙트 회피 ×'+skillStreak26+' · +'+n+' 코인');spawnParticles(player.position.clone().add(new THREE.Vector3(0,1,0)),0x7df8d5,8,5);}}
            // Rows always leave a no-action lane. Bonus lanes never need to be entered.
            function skillRow26(z,level,open,action,value=2){const lane=(open+1+Math.floor(patternRandom()*2))%3,other=3-open-lane;
                const e=action==='jump'?spawnObstacleLow(lane,z):spawnObstacleHigh(lane,z);e.skillHazard26=action;skillCoin26(lane,z,action,value);
                if(level>=2)spawnObstacleWall(other,z);spawnStarLine(open,z+3,3,1,2.6);}
            function rollRow26(z,level,open){const lane=(open+1)%3,other=(open+2)%3;chargingRoll26(patternRandom()<.5?'stoneRoll':'spikeRoll',lane,z,level);if(level>=3)spawnObstacleHigh(other,z);spawnStarLine(open,z+3,3,1,2.6);}
            function candidate26(level,z,l,r){
                if(distance>=nextSide30&&!sidePlan30&&!sideActive30){sideRows30(z,level,routeAudit.accepted);return;}
                z-=int37(0,25);
                if(r<.10){spawnStarLine(l,z,int37(5,10),1,range37(2.5,4.2));return;}
                if(r<.18){const pool=runMode.noGuard?['shoes','gold2','magnet','slow','double']:['board','shoes','gold2','rocket','key','magnet','shield','giant','slow','double'];const k=pick37(pool);spawnPowerup(l,z,k);if(k==='key')spawnPowerup(l,z-int37(20,30),'cache');spawnStarLine(l,z-5,int37(3,6),1,range37(2.4,3.4));return;}
                if(r<.28){spawnRoofRoute(z,pick37([theme().roof,theme().roof,'crate','container','train','bus']),l);return;}
                if(r<.39){spawnGimmick(pick37([...theme().pool,...gimmickTypes]),z,l);return;}
                if(r<.44){spawnWorldFeature(z,l);return;}
                if(level>=2&&r<.49){const e=birdRow30(z,level,int37(0,9999));e.phase30=range37(0,Math.PI*2);e.sweepSpeed30=range37(1.6,3.1);return;}
                if(level>=1&&r<.55){spawnLegacyPattern(z);return;}
                const count=int37(1,level>=7?5:level>=2?3:2);let at=-z,open=l;
                for(let j=0;j<count;j++){
                    if(j){if(patternRandom()<.55)open=pick37([0,1,2].filter(k=>Math.abs(k-open)<=1));at+=int37(52,82);}
                    const lanes=shuffle37([0,1,2].filter(k=>k!==open));const n=level>=2&&patternRandom()<.78?2:1;
                    const motionPair=level>=2&&n===2&&patternRandom()<.30;
                    for(let k=0;k<n;k++){
                        const lane=lanes[k],a=at+int37(-3,3),kind=motionPair?'roll':pick37(level>=3?['low','high','wall','roll','floorSpike','laserBar','drop','moving','debuff']:['low','high','wall','roll','floorSpike']);let e;
                        if(kind==='roll'){const ratio=motionPair?(k?range37(.25,.58):range37(-.25,-.08)):range37(-.25,.58);e=spawnTrap23(pick37(['stoneRoll','spikeRoll']),lane,sideSpawnZ35(a,ratio));e.sideMotion35=ratio;e.skillHazard26='jump';e.phase23=range37(0,Math.PI*2);mark31(e,ratio>.15?'↑ 돌진':ratio<-.08?'↑ 느림':'↑ 점프','actionJump',2.35,2.5);}
                        else if(kind==='drop')e=dropRow30(-a,lane);
                        else if(kind==='debuff')e=spawnDebuff30(pick37(level>=5?['ice','confuse','seal','curse']:['ice','seal','curse']),lane,-a);
                        else if(kind==='moving'){e=spawnObstacleLow(lane,-a);e.type='moving';e.movePhase=range37(0,Math.PI*2);e.moveSpeed=range37(1.4,3.0);e.obstacleHeight=.95;e.contactHalf=1.075;}
                        else if(kind==='low'||kind==='high'){e=kind==='low'?spawnObstacleLow(lane,-a):spawnObstacleHigh(lane,-a);e.skillHazard26=kind==='low'?'jump':'slide';if(patternRandom()<.65)skillCoin26(lane,-a,e.skillHazard26,int37(2,level>=4?4:3));}
                        else if(kind==='wall')e=spawnObstacleWall(lane,-a);
                        else e=spawnTrap23(kind,lane,-a);
                    }
                    spawnStarLine(open,-at+int37(3,7),int37(2,5),1,range37(2.4,3.5));
                }
            }
            function trapStep23(e,dt){e.phase23+=dt;const o=e.trap23,t=e.phase23;if(e.type==='spikeRoll')o.rotation.x=t*5;else if(e.type==='floorSpike')o.position.y=-.73+.73*Math.max(0,Math.min(1,(e.mesh.position.z+17)/9));else if(e.type==='laserBar')o.position.y=1.83+.22*Math.sin(t*2.2);else o.rotation.x=t*3.5;}
            function trapContact23(e,x,y,slide){if(Math.abs(x-e.mesh.position.x)>1.02)return false;const top=y+(slide?1:2.2);if(e.type==='laserBar'){const h=e.trap23.position.y;return y<h+.13&&top>h-.13;}const h=e.type==='floorSpike'?Math.max(0,.78+e.trap23.position.y):e.type==='spikeRoll'?1.30:1.54;return h>.06&&y<h&&top>0;}
            function trapPattern23(z,level,lane){const count=level>=4?3:2;let open=lane;for(let j=0;j<count;j++){const row=z-j*58,blocked=(open+1)%3;const kind=TRAPS23[Math.floor(patternRandom()*TRAPS23.length)];if(newRoute26()&&['stoneRoll','spikeRoll'].includes(kind))chargingRoll26(kind,blocked,row,level);else spawnTrap23(kind,blocked,row);if(level>=2||runMode.id==='hard'){const second=(open+2)%3;if(j%3===0)spawnObstacleLow(second,row);else if(j%3===1)spawnObstacleHigh(second,row);else spawnObstacleWall(second,row);}spawnStarLine(open,row+3,3,1,2.6);open=(open+1+Math.floor(patternRandom()*2))%3;}}

            const hazardTypes=new Set(['bird30','drop30','debuff30','platform','low','high','wall','moving','chariot','crackedTile','stompBox','pendulum','swapGate','jumpPad','boostPad',...TRAPS23]);
            function hazardInterval(e){
                if(!hazardTypes.has(e.type))return null;
                if(e.sideMotion35){const depth=collisionDepth25(e),r=e.sideMotion35;return {start:sideArrival35(e.mesh.position.z+depth,r),end:sideArrival35(e.mesh.position.z-depth,r),mask:1<<e.lane};}
                const half=e.type==='platform'?e.length/2+.65:e.type==='chariot'?3.3:e.type==='crackedTile'?3.0:2.0;
                return {start:-e.mesh.position.z-half-(e.charge26?20:e.type==='chariot'&&e.routeCharge?20:0),end:-e.mesh.position.z+half,mask:e.type==='bird30'?((1<<e.lo30)|(1<<e.hi30)):(1<<e.lane)};
            }
            // Overlapping longitudinal hazards must have a common safe lane. Between
            // groups, a conservative time budget permits two genuine lane inputs.
            // All routes avoid even optional gates/pads; no shield, jump or buff required.
            function certify(batch){
                if(batch.some(e=>e.sideRow30))return sideProof30(batch);
                const intervals=batch.map(hazardInterval).filter(Boolean).sort((a,b)=>a.start-b.start);
                const groups=[];
                for(const x of intervals){const g=groups[groups.length-1];if(g&&x.start<=g.end){g.end=Math.max(g.end,x.end);g.mask|=x.mask;}else groups.push({...x});}
                let paths=[0,1,2].map(l=>({lane:l,path:[]}));let end=null;
                for(const g of groups){const next=[];for(let l=0;l<3;l++){if(g.mask&(1<<l))continue;
                    const prior=paths.find(p=>p.lane===l)||paths.find(p=>end===null||g.start-end>=SPEED_CAP*(.25+.25*Math.abs(p.lane-l)));
                    if(prior)next.push({lane:l,path:[...prior.path,{lane:l,start:g.start,end:g.end}]});}
                    if(!next.length)return null;paths=next;end=g.end;
                }
                return paths[0].path;
            }
            function spawnBasicRow(z,level,open){
                const closed=[0,1,2].filter(l=>l!==open);if(level===0)closed.splice(Math.floor(patternRandom()*2),1);
                for(const l of closed){const r=patternRandom();if(level===0||r<.36)spawnObstacleLow(l,z);else if(r<.72)spawnObstacleHigh(l,z);else spawnObstacleWall(l,z);}
                spawnStarLine(open,z+3,4,1,2.6);
            }
            function buildCandidate(){
                const level=tierAt(distance),z=-LOOKAHEAD,l=Math.floor(patternRandom()*3),r=patternRandom();
                if(runMode.practice&&practiceKind!=='mixed'){if(practiceKind==='roof')spawnRoofRoute(z,theme().roof,l);else spawnGimmick(practiceKind,z,l);return;}
                if(newRoute26()){candidate26(level,z,l,r);return;}
                if(platformPatterns===0){spawnRoofRoute(-66,theme().roof,1,true);return;}
                if(!runMode.fixed&&!runMode.practice&&(level>=1||runMode.id==='hard')&&r<(level>=4?.48:.37)){trapPattern23(z,Math.max(level,runMode.id==='hard'?2:1),l);return;}
                if(level===0){spawnBasicRow(z,0,l);return;}
                if(level>=4&&r<(.20+.035*(level-4))){let open=l;for(let row=0;row<(level>=7?3:2);row++){spawnBasicRow(z-row*58,level,open);open=(open+1+Math.floor(patternRandom()*2))%3;}return;}
                if(level>=1&&r<.19){spawnWorldFeature(z,l);return;}
                if(level>=2&&r<.39){const pool=theme().pool;spawnGimmick(pool[Math.floor(patternRandom()*pool.length)],z,l);return;}
                if(level>=2&&r<.54){const kinds=[theme().roof,theme().roof,'crate','container'];spawnRoofRoute(z,kinds[Math.floor(patternRandom()*kinds.length)],l);return;}
                if(level>=1&&r<.66){const pool=level>=2?['rocket','board','shoes','gold2','key']:['board','shoes','gold2'];const kind=pool[Math.floor(patternRandom()*pool.length)];spawnPowerup(l,z,kind);if(kind==='key'){spawnPowerup(l,z-22,'cache');spawnStarLine(l,z-7,4,1,3);}return;}
                if(r<.82){spawnLegacyPattern();return;}
                spawnBasicRow(z,level,l);
            }
            function spawnPattern(){
                const before=entities.length, savedPatterns=platformPatterns,savedGimmicks=gimmickCount;
                let batch,proof=null;
                for(let attempt=0;attempt<4;attempt++){
                    platformReserve=0;buildCandidate();if(runMode.noGuard){for(let i=entities.length-1;i>=before;i--){const e=entities[i];if((runMode.fixed&&['magnet','shield','giant','slow','double','rocket','board','shoes','gold2','key','cache','boostPad'].includes(e.type))||(!runMode.fixed&&['shield','giant','rocket','board','boostPad'].includes(e.type))){releaseEntity(e);entities.splice(i,1);}}}batch=entities.slice(before);proof=certify(batch);
                    if(proof!==null)break;
                    routeAudit.rejected++;while(entities.length>before)releaseEntity(entities.pop());platformPatterns=savedPatterns;gimmickCount=savedGimmicks;
                }
                if(proof===null){routeAudit.fallback++;spawnStarLine(1,-LOOKAHEAD,5,1,3);batch=entities.slice(before);proof=[];}
                const sideBatch31=batch.some(e=>e.sideRow30);const gap=sideBatch31?int37(120,150):newRoute26()?int37(54,82):runMode.fixed?difficulty[tierAt(distance)][2]:Math.max(54,difficultyFor26()[tierAt(distance)][2]-7);
                // If a charging enemy would reach early, shift the entire pattern back.
                // Maintain the previous committed exit window, even with speed buffs.
                if((routeAudit.accepted>0||sideBatch31)&&proof.length){const shift=Math.max(0,routeAudit.lastEnd-routeTravel+gap-proof[0].start,sideBatch31?86+SPEED_CAP*SIDE36_WARN+8-proof[0].start:0);if(shift>0){for(const e of batch)e.mesh.position.z-=shift;proof=certify(batch);}}
                let far=0;
                for(const e of batch){const h=hazardInterval(e);far=Math.max(far,h?h.end:-e.mesh.position.z+2);
                    if(e.type==='jumpPad')far=Math.max(far,-e.mesh.position.z+SPEED_CAP*1.12+3);}
                // New rows start after the previous actual tail, not after a random timer.
                // +4 includes the leading footprint of the next candidate.
                platformReserve=Math.max(0,far+gap+4-LOOKAHEAD);
                routeAudit.accepted++;routeAudit.last=proof.map(g=>({lane:g.lane,start:routeTravel+g.start,end:routeTravel+g.end}));routeAudit.lastEnd=routeTravel+far;
                for(const e of batch)e.routeId=routeAudit.accepted;
                if(batch.some(e=>e.sideRow30)){sidePlan30={start:routeTravel+proof[0].start-86,end:routeTravel+Math.max(far,proof[proof.length-1].end)+52};nextSide30=Infinity;}

            }
            const crackPitMat25=toon(0x262b37);
            function spawnLegacyPattern(zBase=-115) {
                // First run shows the new mechanic immediately. Later routes never start
                // on top of an already queued pattern; reserve longitudinal space.
                if(platformPatterns===0&&zBase===-115){spawnRoofRoute(-66,'container',1,true);return;}
                if(currentPhase>=3&&patternRandom()<.42){const pool=currentPhase===2?gimmickTypes.filter(k=>k!=='pendulum'&&k!=='slalom'):gimmickTypes;spawnGimmick(pool[Math.floor(patternRandom()*pool.length)],zBase,Math.floor(patternRandom()*3));return;}
                // Prevent overlapping long sequences. Longest legacy pattern reserves 30 units.
                reservePattern(30);
                if(currentPhase>=3&&patternRandom()<.30&&!entities.some(e=>e.mesh.position.z < -98 && e.mesh.position.z > -165)){const kinds=['crate','container','bus','train'];spawnRoofRoute(zBase,kinds[Math.floor(patternRandom()*kinds.length)],Math.floor(patternRandom()*3));return;}

                // Phase 2+: 무너지는 균열 타일
                if (currentPhase >= 2 && patternRandom() < 0.26) {
                    const crackLane = Math.floor(patternRandom() * 3);
                    const g = new THREE.Group();
                    const tile = new THREE.Mesh(geo('BoxGeometry',2.25, 0.25, 4.8), matCrackedTile);
                    tile.position.y = 0.02;
                    const c1 = new THREE.Mesh(geo('BoxGeometry',2.0, 0.016, 0.14), matCrackedLine);
                    c1.position.set(0, 0.153, 0.5);
                    c1.rotation.y = 0.45;
                    const c2 = new THREE.Mesh(geo('BoxGeometry',1.8, 0.016, 0.14), matCrackedLine);
                    c2.position.set(0, 0.153, -0.7);
                    c2.rotation.y = -0.5;
                    const slab=new THREE.Group();slab.add(tile,c1,c2);g.add(slab);
                    const pit=new THREE.Mesh(geo('BoxGeometry',2.25,.025,4.8),crackPitMat25);pit.position.y=.024;pit.visible=false;g.add(pit);
                    addEntity(g,'crackedTile',crackLane,zBase,{falling:false,fallVY:0,slab,pit});
                    spawnStarLine(crackLane, zBase, 1, 2.6, 2.0);
                    return;
                }

                // Phase 3+: 돌진 경고 전차
                if (currentPhase >= 3 && patternRandom() < 0.26) {
                    const cLane = Math.floor(patternRandom() * 3);
                    spawnRouteChariot(cLane,zBase);
                    return;
                }

                // Phase 4+: 반전/미러 게이트
                if (currentPhase >= 4 && (runMode.fixed||reverseTimer <= 0) && patternRandom() < 0.22) {
                    const gLane = Math.floor(patternRandom() * 3);
                    const g = new THREE.Group();
                    const fL = new THREE.Mesh(geo('BoxGeometry',0.28, 3.6, 0.35), matSwapFrame);
                    fL.position.set(-1.1, 1.8, 0);
                    const fR = new THREE.Mesh(geo('BoxGeometry',0.28, 3.6, 0.35), matSwapFrame);
                    fR.position.set(1.1, 1.8, 0);
                    const fT = new THREE.Mesh(geo('BoxGeometry',2.5, 0.32, 0.38), matSwapFrame);
                    fT.position.set(0, 3.6, 0);
                    const portal = new THREE.Mesh(geo('PlaneGeometry',2.0, 3.4), matSwapGate);
                    portal.position.set(0, 1.75, 0);
                    g.add(fL, fR, fT, portal);
                    addEntity(g, 'swapGate', gLane, zBase);
                    spawnStarLine(gLane, zBase - 4, 4, 1.1, 2.8);
                    return;
                }

                // Phase 2+: 리듬 콤보 패턴 (점프 -> 슬라이딩 -> 옆 레인 이동)
                if (currentPhase >= 2 && patternRandom() < 0.24) {
                    const lane = Math.floor(patternRandom() * 3);
                    const nextLane = (lane + (patternRandom() < 0.5 ? 1 : 2)) % 3;
                    spawnObstacleLow(lane, zBase);
                    spawnStarLine(lane, zBase, 1, 2.4, 2.0);
                    spawnObstacleHigh(lane, zBase - 34);
                    spawnStarLine(lane, zBase - 34, 2, 0.55, 2.0);
                    spawnObstacleWall(lane, zBase - 68);
                    spawnStarLine(nextLane, zBase - 65, 4, 1.0, 2.6);
                    return;
                }

                const roll = patternRandom();

                // 이동 장벽 (Phase 2+에서 더 자주)
                if (roll < (currentPhase >= 2 ? 0.24 : 0.14)) {
                    spawnMovingBarrier(zBase);
                    return;
                }

                // 점프 패드 / 부스트 패드
                if (roll < 0.34) {
                    const padLane = Math.floor(patternRandom() * 3);
                    if (patternRandom() < 0.55) {
                        const pad = new THREE.Mesh(geo('BoxGeometry',1.9, 0.22, 2.6), matJumpPad);
                        pad.position.y = 0.11;
                        addEntity(pad, 'jumpPad', padLane, zBase,{contactDepth:1.65});
                        // Bonus arc is emitted on takeoff at the actual running speed.
                        reservePattern(60);
                    } else {
                        const pad = new THREE.Mesh(geo('BoxGeometry',1.9, 0.22, 3.2), matBoostPad);
                        pad.position.y = 0.11;
                        addEntity(pad, 'boostPad', padLane, zBase,{contactDepth:1.95});
                    }
                    return;
                }

                // 파워업 아이템 스폰
                if (roll < 0.52) {
                    const lane = Math.floor(patternRandom() * 3);
                    const pool = ['magnet', 'shield', 'giant', 'slow', 'double'];
                    const pType = pool[Math.floor(patternRandom() * pool.length)];
                    spawnPowerup(lane, zBase, pType);
                    const other = (lane + 1 + Math.floor(patternRandom() * 2)) % 3;
                    spawnObstacleLow(other, zBase);
                    return;
                }

                // 기본 3레인 장애물 조합
                const openLane = Math.floor(patternRandom() * 3);
                for (let l = 0; l < 3; l++) {
                    if (l === openLane) {
                        spawnStarLine(l, zBase + 2, 3, 1.0, 2.8);
                    } else {
                        const t = patternRandom();
                        if (t < 0.38) spawnObstacleLow(l, zBase);
                        else if (t < 0.72) spawnObstacleHigh(l, zBase);
                        else spawnObstacleWall(l, zBase);
                    }
                }
            }

            // ===== DOM 참조 =====
            const elHud = document.getElementById('hud');
            const elStart = document.getElementById('start-screen');
            const elGameOver = document.getElementById('gameover-screen');
            const elScore = document.getElementById('hud-score');
            const elStars = document.getElementById('hud-stars');
            const elDist = document.getElementById('hud-dist');
            const elHudPhase = document.getElementById('hud-phase');
            const elComboBadge = document.getElementById('combo-badge');
            const elCombo = document.getElementById('hud-combo');
            const elFeverBadge = document.getElementById('fever-badge');
            const elFeverText = document.getElementById('fever-text');
            const elFeverBar = document.getElementById('fever-bar');
            const elReverseBadge = document.getElementById('reverse-badge');

            const elSlowVignette = document.getElementById('slow-vignette');
            const elFeverVignette = document.getElementById('fever-vignette');
            const elReverseVignette = document.getElementById('reverse-vignette');

            const elPhaseBanner = document.getElementById('phase-banner');
            const elPhaseBannerTitle = document.getElementById('phase-banner-title');
            const elPhaseBannerSub = document.getElementById('phase-banner-sub');

            const elBuffReverse = document.getElementById('buff-reverse');
            const elBuffReverseBar = document.getElementById('buff-reverse-bar');
            const elBuffGiant = document.getElementById('buff-giant');
            const elBuffGiantBar = document.getElementById('buff-giant-bar');
            const elBuffSlow = document.getElementById('buff-slow');
            const elBuffSlowBar = document.getElementById('buff-slow-bar');
            const elBuffDouble = document.getElementById('buff-double');
            const elBuffDoubleBar = document.getElementById('buff-double-bar');
            const elBuffMagnet = document.getElementById('buff-magnet');
            const elBuffMagnetBar = document.getElementById('buff-magnet-bar');
            const elBuffBoost = document.getElementById('buff-boost');
            const elBuffBoostBar = document.getElementById('buff-boost-bar');
            const elBuffShield = document.getElementById('buff-shield');

            const elStartBest = document.getElementById('start-best-score');
            const elGoScore = document.getElementById('go-score');
            const elGoBest = document.getElementById('go-best');
            const elGoDist = document.getElementById('go-dist');
            const elGoStars = document.getElementById('go-stars');
            const elGoNewRecord = document.getElementById('go-new-record');

            elStartBest.textContent = bestScore.toLocaleString();
            // ===== YARU 8: modular wardrobe, shared ownership, separate outfits =====
            const categories=[['skin','세트','M5 8l4-4 3 3 3-3 4 4-3 4v8H8v-8z'],['hair','헤어','M5 19V10a7 7 0 0114 0v9M5 11q5 0 9-6l5 6'],['upper','상의','M8 4l4 3 4-3 5 5-4 4v7H7v-7L3 9z'],['lower','하의','M7 4h10l2 16h-6l-1-9-1 9H5z'],['shoes','신발','M4 5h7v7l8 3 2 5H3v-6z'],['head','모자','M4 16h16M7 16V9a5 5 0 0110 0v7M2 16q10 6 20 0'],['back','등 장식','M7 8V6a5 5 0 0110 0v2M6 8h12l2 12H4zM8 14h8'],['face','안경','M2 10h20M3 10v5q4 4 8 0v-5M13 10v5q4 4 8 0v-5'],['neck','스카프','M5 7q7 5 14 0v5q-7 5-14 0zM13 15l-1 6 5-2 1-6']];
            const slots=categories.map(c=>c[0]);
            const catalog=[
              {id:'trail',kind:'skin',name:'유적 탐험가',desc:'청록 탐험복 세트',cost:0,colors:[0x277f78,0x23354a,0xf9cb62,0x342738,0x99623b]},
              {id:'ember',kind:'skin',name:'불꽃 질주자',desc:'버밀리언 탐험복 세트',cost:100,colors:[0xc64a40,0x342c43,0xffb94e,0x292436,0x79423c]},
              {id:'forest',kind:'skin',name:'숲의 수호자',desc:'숲빛 탐험복 세트',cost:220,colors:[0x5c8551,0x354b46,0x9de0a8,0x765337,0x6a8b54]},
              {id:'moon',kind:'skin',name:'달빛 모험가',desc:'보랏빛 탐험복 세트',cost:420,colors:[0x7562b7,0x293457,0xa7dcf7,0xc2c5d8,0x555d8e]},
              {id:'hair_default',kind:'hair',name:'기본 헤어',desc:'세트의 기본 헤어',cost:0},
              {id:'hair_short',kind:'hair',name:'스포츠 헤어',desc:'새로운 스포츠 헤어 모델',cost:120,color:0x3b2e2c},
              {id:'hair_swept',kind:'hair',name:'실버 스타일',desc:'은빛 헤어 모델',cost:280,color:0xc4d0db},
              {id:'upper_default',kind:'upper',name:'기본 상의',desc:'세트 기본 상의',cost:0},
              {id:'upper_vest',kind:'upper',name:'탐험 조끼',desc:'포켓과 짙은 조끼',cost:240,color:0x637e4d},
              {id:'upper_jacket',kind:'upper',name:'레이서 재킷',desc:'남녀별 후디·레이서 재킷',cost:420,color:0xb74739},
              {id:'lower_default',kind:'lower',name:'기본 하의',desc:'세트 기본 바지',cost:0},
              {id:'lower_cargo',kind:'lower',name:'카고 팬츠',desc:'측면 포켓 장착',cost:180,color:0x617455},
              {id:'lower_guard',kind:'lower',name:'트레일 팬츠',desc:'무릎 보호대 장착',cost:360,color:0x4e607a},
              {id:'shoes_default',kind:'shoes',name:'기본 부츠',desc:'기본 탐험 부츠',cost:0},
              {id:'shoes_sport',kind:'shoes',name:'스프린터',desc:'밝은 스트라이프 운동화',cost:160,color:0xd9e6e8},
              {id:'shoes_hike',kind:'shoes',name:'하이킹 부츠',desc:'발목 보호 장식',cost:320,color:0x684334},
              {id:'head_band',kind:'head',name:'기본 머리띠',desc:'세트 기본 머리띠',cost:0},
              {id:'head_none',kind:'head',name:'장식 없음',desc:'헤어만 표시',cost:0},
              {id:'ranger',kind:'head',name:'탐험가 모자',desc:'기존 챙 넓은 모자',cost:75},
              {id:'head_cap',kind:'head',name:'러너 캡',desc:'스포츠 캡',cost:180},
              {id:'head_crown',kind:'head',name:'황금 왕관',desc:'황금빛 포인트 왕관',cost:850},
              {id:'back_pack',kind:'back',name:'기본 배낭',desc:'모험가 기본 배낭',cost:0},
              {id:'back_none',kind:'back',name:'장식 없음',desc:'등 장식 해제',cost:0},
              {id:'rocket',kind:'back',name:'쌍발 로켓팩',desc:'외형 전용 · 비행 능력 없음',cost:300},
              {id:'back_wings',kind:'back',name:'은빛 날개',desc:'장식용 날개 · 비행 능력 없음',cost:1200},
              {id:'face_none',kind:'face',name:'장식 없음',desc:'기본 얼굴',cost:0},
              {id:'face_glasses',kind:'face',name:'블루 선글라스',desc:'푸른 렌즈',cost:130},
              {id:'face_goggles',kind:'face',name:'황금 고글',desc:'탐험가 고글',cost:310},
              {id:'neck_default',kind:'neck',name:'기본 스카프',desc:'세트 기본 스카프',cost:0},
              {id:'neck_none',kind:'neck',name:'장식 없음',desc:'스카프 해제',cost:0},
              {id:'neck_red',kind:'neck',name:'레드 스카프',desc:'붉은 스카프',cost:100,color:0xd55350},
              {id:'neck_ice',kind:'neck',name:'아이스 스카프',desc:'하늘빛 스카프',cost:190,color:0xa4dce9},
              {id:'neck_journal',kind:'neck',name:'개척자의 스카프',desc:'누적 5km 업적 전용 보상',cost:0,exclusive:true,color:0xe3a544},
              {id:'hair_punk',kind:'hair',name:'록스타 헤어',desc:'높게 솟은 모히칸',cost:350,color:0xa14559},
              {id:'hair_wave',kind:'hair',name:'웨이브 헤어',desc:'개성 있는 볼륨 헤어',cost:460,color:0x865540},
              {id:'upper_formal',kind:'upper',name:'클래식 의상',desc:'남녀별 새로운 실루엣',cost:540,color:0x587196},
              {id:'face_round',kind:'face',name:'레트로 안경',desc:'둥근 테 안경',cost:180},
              {id:'face_sport',kind:'face',name:'스포츠 안경',desc:'슬림한 스포츠 프레임',cost:250},
              {id:'face_star',kind:'face',name:'파티 안경',desc:'개성 있는 파티 프레임',cost:390},
              {id:'face_pixel',kind:'face',name:'픽셀 안경',desc:'레트로 픽셀 스타일',cost:320},
              {id:'face_ski',kind:'face',name:'스노우 고글',desc:'설원 스타일 고글',cost:460},
              {id:'face_classic',kind:'face',name:'클래식 안경',desc:'일상 스타일 프레임',cost:150},
              {id:'neck_mint',kind:'neck',name:'민트 반다나',desc:'작은 목 장식',cost:230,color:0x65c8b1},
              {id:'neck_rose',kind:'neck',name:'로즈 스카프',desc:'길게 늘어진 스카프',cost:280,color:0xd77c9a},
{"id":"style24_ocean","kind":"skin","name":"오션 브리즈","desc":"청량한 바다색 탐험복","cost":120,"colors":[2656930,2313061,16111258,4075564,5410457]},
{"id":"style24_peach","kind":"skin","name":"피치 선셋","desc":"복숭아빛과 코랄 탐험복","cost":150,"colors":[14255222,5787241,16769190,6503739,10578793]},
{"id":"style24_urban","kind":"skin","name":"시티 나이트","desc":"차콜과 라임 포인트","cost":280,"colors":[4279388,2501949,13034861,2893611,5399662]},
{"id":"style24_snow","kind":"skin","name":"스노우 데이","desc":"크림과 아이스 블루 탐험복","cost":330,"colors":[14149353,6520986,8835295,7230804,10663108]},
{"id":"style24_berry","kind":"skin","name":"베리 블룸","desc":"베리와 라벤더 조합","cost":390,"colors":[10050697,4864869,15190002,4927305,10255780]},
{"id":"style24_desert","kind":"skin","name":"사막의 별","desc":"모래빛과 황금 포인트","cost":520,"colors":[12886380,6248777,16043621,5389362,10187851]},
{"id":"style24_aqua","kind":"neck","name":"아쿠아 스카프","desc":"맑은 청록색 목 장식","cost":85,"color":4177085},
{"id":"style24_lemon","kind":"neck","name":"레몬 스카프","desc":"산뜻한 레몬색 목 장식","cost":95,"color":15849053},
{"id":"style24_plum","kind":"neck","name":"플럼 스카프","desc":"차분한 자두색 목 장식","cost":145,"color":10183323},
{"id":"style24_royal","kind":"skin","name":"로열 컬렉터","desc":"외형 35종 수집 업적 보상","cost":0,"exclusive":true,"colors":[3755411,2370378,16043382,4470346,6581165]},
{"id":"style24_aurora","kind":"skin","name":"오로라 컬렉터","desc":"외형 50종 수집 업적 보상","cost":0,"exclusive":true,"colors":[4892577,5327492,15263665,11978455,8231867]}
];
            const byId=new Map(catalog.map(c=>[c.id,c]));const defaultOutfit={skin:'trail',hair:'hair_default',upper:'upper_default',lower:'lower_default',shoes:'shoes_default',head:'head_band',back:'back_pack',face:'face_none',neck:'neck_default'};
            const freeIds=catalog.filter(c=>c.cost===0&&!c.exclusive).map(c=>c.id);
            const saveKey='temple_cartoon_cosmetics_v1';let saveError=false;
            function cleanOutfit(raw,owned){const out={...defaultOutfit};if(!raw||typeof raw!=='object')return out;
                for(const kind of slots){const id=raw[kind];if(owned.includes(id)&&byId.get(id)?.kind===kind)out[kind]=id;}
                if(!Object.prototype.hasOwnProperty.call(raw,'head')&&raw.gear==='ranger'&&owned.includes('ranger'))out.head='ranger';
                if(!Object.prototype.hasOwnProperty.call(raw,'back')&&raw.gear==='rocket'&&owned.includes('rocket'))out.back='rocket';return out;}
            // YARU 10: journal data, settlement, claims (KST calendar; only finished runs).
            const JOURNAL_KEYS=['distance','coins','runs','roof','power','treasure','jumps'];
            const JOURNAL_ICONS={distance:'M3 19h18M4 15l5-6 4 3 7-8M15 4h5v5',coins:'M12 3c5 0 9 2 9 5s-4 5-9 5-9-2-9-5 4-5 9-5zM3 8v5c0 3 4 5 9 5s9-2 9-5V8M3 13v3c0 3 4 5 9 5s9-2 9-5v-3',runs:'M5 20V4h13l-3 5 3 5H5',roof:'M2 13l10-9 10 9M5 11v9h14v-9M8 16h8',power:'M13 2L4 14h7l-1 8 10-12h-7z',treasure:'M3 8l3-4h12l3 4v12H3zM3 10h18M10 9h4v5h-4z',jumps:'M3 20h18M5 15q7-17 14 0M15 11l4 4 3-5',best:'M12 3l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z',world:'M12 2a10 10 0 100 20 10 10 0 000-20zM2 12h20M12 2q-9 10 0 20M12 2q9 10 0 20',owned:'M5 8l4-4 3 3 3-3 4 4-3 4v8H8v-8z'};
            const DAILY_GROUPS=[
              [{key:'distance',name:'오늘도 질주',goal:600,gold:60},{key:'distance',name:'길 위의 모험',goal:900,gold:85}],
              [{key:'coins',name:'반짝이는 길',goal:30,gold:65},{key:'coins',name:'황금 발자국',goal:45,gold:85}],
              [{key:'runs',name:'100m 이상 3회 도전',goal:3,gold:45},{key:'jumps',name:'가볍게 도약',goal:12,gold:45},{key:'power',name:'힘찬 질주',goal:4,gold:55}]
            ];
            const ACHIEVEMENTS=[
              {id:'first',key:'runs',name:'첫 100m 달리기',goal:1,gold:30}, {id:'best600',key:'best',name:'유적의 질주자',goal:600,gold:80,title:'유적의 질주자'},
              {id:'distance5k',key:'distance',name:'길을 개척하는 자',goal:5000,gold:250,title:'길의 개척자',item:'neck_journal'}, {id:'coins300',key:'coins',name:'황금 수집가',goal:300,gold:180,title:'황금 수집가'},
              {id:'roof500',key:'roof',name:'지붕 위의 모험가',goal:500,gold:150,title:'지붕 위의 모험가'}, {id:'power25',key:'power',name:'질주 전문가',goal:25,gold:120},
              {id:'treasure5',key:'treasure',name:'보물 사냥꾼',goal:5,gold:200,title:'보물 사냥꾼'}, {id:'world4',key:'world',name:'세계 여행자',goal:4,gold:200,title:'세계 여행자'},
              {id:'owned15',key:'owned',name:'스타일 수집가',goal:15,gold:100,title:'스타일 수집가'}, {id:'best2500',key:'best',name:'전설의 러너',goal:2500,gold:350,title:'전설의 러너'},
{"id":"style24_25","key":"owned","name":"첫 번째 스타일 컬렉션","goal":25,"gold":75},
{"id":"style24_35","key":"owned","name":"로열 스타일 컬렉터","goal":35,"gold":120,"title":"로열 컬렉터","item":"style24_royal"},
{"id":"style24_50","key":"owned","name":"오로라 스타일 컬렉터","goal":50,"gold":200,"title":"오로라 컬렉터","item":"style24_aurora"}
];
            function journalDay(now=Date.now()){return new Date(now+9*3600000).toISOString().slice(0,10);}
            function validJournalDay(s){if(typeof s!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(s))return false;const t=Date.parse(s+'T00:00:00Z');return Number.isFinite(t)&&new Date(t).toISOString().slice(0,10)===s;}
            function jnum(n){return Number.isSafeInteger(n)&&n>=0?n:0;}
            function jstats(raw){return Object.fromEntries(JOURNAL_KEYS.map(k=>[k,jnum(raw?.[k])]));}
            function jadd(a,b){return Math.min(Number.MAX_SAFE_INTEGER,a+b);}
            function dailyTasks(day){const n=Math.floor(Date.parse(day+'T00:00:00Z')/86400000);return DAILY_GROUPS.map((g,i)=>({...g[((n+i)%g.length+g.length)%g.length],id:'daily'+i}));}
            function normalizeJournal(raw,day=journalDay()){
              const r=raw&&typeof raw==='object'?raw:{},keep=validJournalDay(r.day)&&r.day>=day;
              const ach=[...new Set(Array.isArray(r.ach)?r.ach.filter(id=>ACHIEVEMENTS.some(a=>a.id===id)):[])];
              return {day:keep?r.day:day,daily:keep?jstats(r.daily):jstats(),dailyClaimed:keep?[...new Set(Array.isArray(r.dailyClaimed)?r.dailyClaimed.filter(id=>['daily0','daily1','daily2'].includes(id)):[])]:[],total:jstats(r.total),ach,title:ACHIEVEMENTS.some(a=>a.title===r.title&&a.title&&ach.includes(a.id))?r.title:''};
            }
            function rollJournal(j,day=journalDay()){if(day>j.day){j.day=day;j.daily=jstats();j.dailyClaimed=[];return true;}return false;}
            function recordJournal(j,run,day=journalDay()){rollJournal(j,day);for(const k of JOURNAL_KEYS){const n=jnum(run[k]);j.total[k]=jadd(j.total[k],n);j.daily[k]=jadd(j.daily[k],n);}}
            function journalValue(p,t,daily=false){if(daily)return p.journal.daily[t.key]||0;if(t.key==='best')return Math.max(0,...p.worldRecords.map(r=>r.distance));if(t.key==='world')return WORLDS.filter((_,i)=>worldUnlocked(i,p.worldRecords)).length;if(t.key==='owned')return p.owned.filter(id=>byId.has(id)).length;return p.journal.total[t.key]||0;}
            function journalClaim(p,kind,id,day=journalDay()){
              rollJournal(p.journal,day);if(kind!=='daily'&&kind!=='ach')return false;const daily=kind==='daily';if(daily&&p.journal.day!==day)return false;const list=daily?dailyTasks(p.journal.day):ACHIEVEMENTS,t=list.find(x=>x.id===id),claimed=daily?p.journal.dailyClaimed:p.journal.ach;
              if(!t||claimed.includes(id)||journalValue(p,t,daily)<t.goal)return false;
              claimed.push(id);p.gold=jadd(p.gold,t.gold);if(t.item&&!p.owned.includes(t.item))p.owned.push(t.item);return true;
            }
            let runJournal={power:0,treasure:0,jumps:0};
            const MODES=[['endless','∞','무한 질주','한 판 목표 또는 목표 거리 4배 누적으로 다음 월드 해금'],['time','◷','타임어택','180초 생존하며 점수 도전'],['gold','◆','골드 러쉬','골드 점수 경쟁 · 10m당 1점, 코인당 2점 (기존 기록 기준)'],['hard','♜','하드코어','무적·보호막 없이 실력 경쟁'],['tour','⚑','월드 투어','한 판 목표에 도전 · 누적 탐험으로도 다음 월드 해금'],['daily','☀','일일 도전','한국시간 날짜별 동일 시드 · W1'],['practice','↻','연습','기믹 반복 · 보상 및 기록 없음'],['ghost','♙','고스트','같은 시드로 나의 최고 거리와 경쟁']];
            const modeIds=new Set(MODES.map(m=>m[0]));
            function modeSeed(text){let h=2166136261;for(const c of text)h=Math.imul(h^c.charCodeAt(0),16777619);return (h>>>0)||1;}
            function cleanModeData(raw){const p=raw&&typeof raw==='object'?raw:{},records={},ghosts={};for(const [k,v] of Object.entries(p.records||{}).slice(-100)){if(!/^(time|gold|hard|tour|ghost):[0-7]$|^daily:\d{4}-\d{2}-\d{2}$/.test(k)||!v||typeof v!=='object')continue;records[k]={score:jnum(v.score),distance:jnum(v.distance),gold:jnum(v.gold),value:jnum(v.value),complete:!!v.complete};}for(let i=0;i<8;i++){const g=p.ghosts?.[i];if(!g||g.seed!==modeSeed('ghost11:'+i)||!Array.isArray(g.trace)||g.trace.length<2||g.trace.length>3600)continue;let last=-1;const trace=[];for(const a of g.trace){if(!Array.isArray(a)||a.length!==5||!a.every(Number.isFinite)||a[0]<=last||a[0]<0||a[0]>720||Math.abs(a[1])>3||a[2]<0||a[2]>30||a[3]<0||a[3]>20000||!Number.isInteger(a[4])||a[4]<0||a[4]>2){trace.length=0;break;}last=a[0];trace.push(a);}if(trace.length>1)ghosts[i]={seed:g.seed,distance:jnum(g.distance),trace};}return {selected:modeIds.has(p.selected)?p.selected:'endless',records,ghosts};}
            function modeRules(id,world,day){return {id,world:id==='daily'?0:world,seed:id==='daily'?modeSeed('daily11:'+day):id==='ghost'?modeSeed('ghost11:'+world):null,key:id==='daily'?'daily:'+day:id+':'+world,practice:id==='practice',noGuard:['hard','daily','ghost'].includes(id),fixed:['daily','ghost'].includes(id),time:id==='time'?180:0};}
            function modeResult(r,d,score,gold,complete){return {distance:Math.floor(d),score:Math.floor(score),gold:Math.floor(gold),value:Math.floor(r.id==='gold'?gold:r.id==='hard'||r.id==='tour'||r.id==='ghost'?d:score),complete:!!complete};}
            function recordMode(data,r,result){if(r.practice||r.id==='endless'||r.id==='time'&&!result.complete)return false;const old=data.records[r.key];if(!old||result.value>old.value||(result.value===old.value&&result.complete&&!old.complete)){data.records[r.key]=result;const keys=Object.keys(data.records);if(keys.length>100){for(const k of keys.slice(0,keys.length-100))delete data.records[k];}return true;}return false;}
            function ghostSample(trace,t){if(!trace||trace.length<2||t<trace[0][0]||t>trace[trace.length-1][0])return null;let lo=0,hi=trace.length-1;while(hi-lo>1){const m=(lo+hi)>>1;if(trace[m][0]<=t)lo=m;else hi=m;}const a=trace[lo],b=trace[hi],f=(t-a[0])/(b[0]-a[0]);return [a[1]+(b[1]-a[1])*f,a[2]+(b[2]-a[2])*f,a[3]+(b[3]-a[3])*f,a[4]];}
            // YARU 25: per-world one-run contracts, cosmetic economy only.
            function cleanContracts25(raw){return WORLDS.map((_,i)=>Number.isInteger(raw?.[i])?Math.max(0,Math.min(3,raw[i])):0);}
            function contractNext25(p,r){if(!['endless','tour'].includes(r.id)||!Number.isInteger(r.world)||r.world<0||r.world>=WORLDS.length||!worldUnlocked(r.world,p.worldRecords))return null;const w=r.world,i=p.worldContracts[w];if(i>=3)return null;const goals=[{key:'distance',goal:Math.max(100,Math.round(worldGoal12(w)*.5/50)*50),unit:'m',label:'거리',gold:45+15*w},{key:'coins',goal:15+5*w,unit:'개',label:'코인',gold:60+20*w},{key:'combo',goal:5+w,unit:'연속',label:'코인 콤보',gold:85+25*w}];return {...goals[i],world:w,index:i};}
            function contractValue25(t,stats){return Math.max(0,Math.min(t.goal,Math.floor(stats[t.key]||0)));}
            function contractLabel25(t){return t.label+' '+t.goal+t.unit;}
            function contractSettle25(p,r,t,stats){const expected=contractNext25(p,r);if(!t||!expected||t.world!==expected.world||t.index!==expected.index||contractValue25(expected,stats)<expected.goal)return 0;p.worldContracts[t.world]++;return expected.gold;}
            let contractRun25=null,contractCombo25=0,contractAnnounced25=false;
            function contractStats25(){return {distance,coins:starsCollected,combo:contractCombo25};}
            function contractHome25(){const t=contractNext25(profile,{id:profile.modes.selected,world:selectedWorld}),label=$('mode-open').querySelector('small');label.textContent=t?'미션 '+(t.index+1)+'/3 · '+contractLabel25(t)+' · +'+t.gold+'G':['endless','tour'].includes(profile.modes.selected)&&profile.worldContracts[selectedWorld]===3?'월드 미션 3/3 완료':'게임 모드';}
            function contractHUD25(){const t=contractRun25;if(!t)return;const v=contractValue25(t,contractStats25()),done=v>=t.goal,el=$('mode-hud');el.textContent=(done?'✓ 미션 달성 · +'+t.gold+'G 정산 예정':'⚑ '+t.label+' '+v+'/'+t.goal+t.unit+' · +'+t.gold+'G')+(runMode.id==='tour'?' · '+Math.floor(distance)+'/'+worldGoal12(activeWorld)+'m':'');el.classList.toggle('contract-done',done);if(done&&!contractAnnounced25){contractAnnounced25=true;sfx.playPowerup();}}
            function contractResult25(t,bonus,failed){const el=$('go-contract');el.hidden=!t;if(!t)return;const v=contractValue25(t,contractStats25());el.classList.toggle('contract-win',bonus>0&&!failed);const next=contractNext25(profile,runMode);el.textContent=failed?'미션 저장 실패 · 다음 판에 다시 도전':bonus?'✓ 미션 '+(t.index+1)+'/3 완료 · +'+bonus+' G'+(next?' · 다음: '+contractLabel25(next):' · 월드 미션 완주!'):'미션 '+(t.index+1)+'/3 · '+t.label+' '+v+'/'+t.goal+t.unit+' · 다음 판에 재도전';}
            function normalizeProfile(raw){const p=raw&&typeof raw==='object'?raw:{};const owned=[...new Set(['none',...freeIds,...(Array.isArray(p.owned)?p.owned.filter(id=>byId.has(id)):[])])];
                const out={version:6,worldContracts:cleanContracts25(p.worldContracts),worldBonusClaimed:[...new Set(Array.isArray(p.worldBonusClaimed)?p.worldBonusClaimed.filter(i=>Number.isInteger(i)&&i>=0&&i<WORLDS.length):[])],modes:cleanModeData(p.modes),journal:normalizeJournal(p.journal),world:worldIndex(p.world),worldRecords:cleanWorldRecords(p.worldRecords),gold:Number.isSafeInteger(p.gold)&&p.gold>=0?p.gold:0,owned,gender:p.gender==='female'?'female':'male',outfits:{},presets:{},pets:cleanPets23(p.pets)};
                for(const g of ['male','female']){out.outfits[g]=cleanOutfit(p.outfits?.[g]||(g==='male'?p:null),owned);out.presets[g]=Array.from({length:3},(_,i)=>p.presets?.[g]?.[i]&&typeof p.presets[g][i]==='object'?cleanOutfit(p.presets[g][i],owned):null);}
                for(const a of ACHIEVEMENTS)if(a.item&&out.journal.ach.includes(a.id)&&!out.owned.includes(a.item))out.owned.push(a.item);if(!worldUnlocked(out.world,out.worldRecords))out.world=0;return out;}
            function cleanPets23(raw){const owned=[...new Set(Array.isArray(raw?.owned)?raw.owned.filter(x=>x==='fox'||x==='rabbit'):[])];return {owned,equipped:owned.includes(raw?.equipped)?raw.equipped:'none'};}
            let profile=normalizeProfile(null);
            try{profile=normalizeProfile(JSON.parse(localStorage.getItem(saveKey)||'null'));}catch(e){saveError=true;}
            let runMode=modeRules('endless',0,journalDay()),modeClock=0,modeCompleted=false,runTrace=[],ghostReplay=null,ghostAvatar=null,ghostTime=0,practiceKind='mixed';
            const outfit=()=>profile.outfits[profile.gender];
            function profilePayloadRS(){const o=outfit(),legacyGear=o.back==='rocket'?'rocket':o.head==='ranger'?'ranger':'none';return JSON.stringify({...profile,skin:o.skin,gear:legacyGear});}
            function saveProfile(){queueMicrotask(()=>window.bb.save());refreshWallet();syncJournalMenu();return true;}
            const $=id=>document.getElementById(id);
            let shopNotice='';function refreshWallet(){for(const id of ['menu-gold','shop-gold','go-wallet'])$(id).textContent=profile.gold.toLocaleString();if($('pet-open'))$('pet-open').textContent='🐾 '+(profile.pets?.equipped==='fox'?'불꽃여우':profile.pets?.equipped==='rabbit'?'천사토끼':'펫');$('storage-note').textContent=saveError?'저장소 접근 실패 · 새로고침 시 변경이 유실될 수 있습니다.':shopNotice||'외형 전용 · 홈/수동/10분 저장 시 반영';}
            function syncGenderUI(){for(const where of ['menu','shop'])for(const g of ['male','female']){const b=$(where+'-'+g);b.classList.toggle('selected',profile.gender===g);b.setAttribute('aria-pressed',String(profile.gender===g));}}
            function selectGender(gender){if(!['male','female'].includes(gender)||!['START','SHOP'].includes(gameState))return;
                if(profile.gender!==gender){profile.gender=gender;activateAvatar(gender);applyCosmetics();shopNotice='';saveProfile();}syncGenderUI();if(gameState==='SHOP'){previewId=outfit()[shopKind];renderShop();}}
            // YARU 12: cosmetics-only economy. Round the bonus independently, as before.
            const ECONOMY12=Object.freeze({metersPerGold:8,coinGold:2,qualifiedRun:100,worldBonus:[80,120,160,220,280,350,450,600]});
            function runGold12(d,coins,extraD=0,extraCoins=0){return jadd(jadd(Math.floor(Math.max(0,d)/ECONOMY12.metersPerGold),jnum(coins)*ECONOMY12.coinGold),jadd(Math.floor(Math.max(0,extraD)/ECONOMY12.metersPerGold),jnum(extraCoins)));}
            function worldGoal12(i){return WORLDS[i].goal||3000;}
            function firstClearGold12(p,r,d){if(!['endless','tour'].includes(r.id)||!worldUnlocked(r.world,p.worldRecords)||d<worldGoal12(r.world)||p.worldBonusClaimed.includes(r.world))return 0;p.worldBonusClaimed.push(r.world);return ECONOMY12.worldBonus[r.world];}
            function legacyGold12(d,c,ed=0,ec=0){return Math.floor(d/10)+c*2+Math.floor(ed/10)+ec;}
            function earnedGold(){return runMode.practice?0:runGold12(distance,starsCollected,extraGoldDistance,extraGoldCoins);}
            let shopRestore=null;let settled=false,returnState='START',shopKind='skin',previewId=outfit().skin,previewPose='idle',previewAngle=Math.PI+.20,shopElapsed=0,previewZoom=1;
            function applyCosmetics(o=outfit()){
                const base=(byId.get(o.skin)||catalog[0]).colors,m=rigMat,a=avatars[activeGender].cosmetics;
                const color=(slot,otherwise)=>byId.get(o[slot])?.color??otherwise;
                m.coat.color.setHex(color('upper',base[0]));m.sleeve.color.setHex(color('upper',base[0]));m.pants.color.setHex(color('lower',base[1]));m.trim.color.setHex(base[2]);m.hair.color.setHex(color('hair',base[3]));m.pack.color.setHex(base[4]);m.boot.color.setHex(color('shoes',0x594135));
                // Independent scarf color: clone its material once, not on each change.
                const scarfColor=color('neck',base[2]);if(!a.scarfMat){a.scarfMat=m.trim.clone();for(const node of [scarf,a.neckBand])node.traverse(x=>{if(x.isMesh&&x.material===m.trim)x.material=a.scarfMat;});}a.scarfMat.color.setHex(scarfColor);
                const av=avatars[activeGender],nm=av.renewMats;
                if(nm){for(const k of ['coat','pants','trim','hair','pack','boot'])nm[k].color.copy(m[k].color);nm.upperDetail.color.copy(m.coat.color).multiplyScalar(.65);nm.lowerDetail.color.copy(m.pants.color).multiplyScalar(.76);nm.sole.color.setHex(0x333741);
                    const ix={hair:['hair_default','hair_short','hair_swept','hair_punk','hair_wave'].indexOf(o.hair),upper:['upper_default','upper_vest','upper_jacket','upper_formal'].indexOf(o.upper),lower:['lower_default','lower_cargo','lower_guard'].indexOf(o.lower),shoes:['shoes_default','shoes_sport','shoes_hike'].indexOf(o.shoes)};
                    for(const [k,gs] of Object.entries(av.visualGroups))gs.forEach((g,i)=>{g.visible=i===Math.max(0,ix[k]);});av.shoeVariant=Math.max(0,ix.shoes);
                }
                a.classicHair.visible=o.hair==='hair_default';hairTail.visible=false;a.shortHair.visible=o.hair==='hair_short';a.sweptHair.visible=o.hair==='hair_swept';a.vest.visible=o.upper==='upper_vest';a.jacket.visible=o.upper==='upper_jacket';
                for(const l of limbs){l.cargoPocket.visible=o.lower==='lower_cargo';l.kneeGuard.visible=o.lower==='lower_guard';}a.sneaker.forEach(x=>x.visible=o.shoes==='shoes_sport');a.hiking.forEach(x=>x.visible=o.shoes==='shoes_hike');
                hat.visible=o.head==='ranger';band.visible=o.head==='head_band';a.cap.visible=o.head==='head_cap';a.crown.visible=o.head==='head_crown';backpack.visible=o.back==='back_pack';jetpack.visible=o.back==='rocket';a.wings.visible=o.back==='back_wings';a.straps.visible=false;
                const hairIx=Math.max(0,['hair_default','hair_short','hair_swept','hair_punk','hair_wave'].indexOf(o.hair)),fit=av.fit14[hairIx];
                av.bandRing14.position.set(0,fit.bandY,(fit.z0+fit.z1)*.5);av.bandRing14.scale.set(fit.rx,Math.max(.18,(fit.z1-fit.z0)*.5+.007),.45);
                // Mohawk remains visible through the brim only if no hat is worn; move the hat down to the scalp, never to the spike tip.
                const capY=Math.min(fit.top,.46);hat.position.set(0,capY-.34,Math.min(.045,(fit.z0+fit.z1)*.5));a.cap.position.set(0,capY-.29,.018);a.crown.position.set(0,capY-.30,.015);
                // A hat compresses only the mohawk hair group locally around the head, leaving its face unchanged (use alternate hair silhouette under headwear).
                if(hairIx===3&&['ranger','head_cap','head_crown'].includes(o.head)){av.visualGroups.hair[3].visible=false;av.visualGroups.hair[1].visible=true;}
                for(const [id,group] of Object.entries(av.eyewear14))group.visible=id===o.face;
                a.neckBand.visible=o.neck!=='neck_none';scarf.visible=o.neck!=='neck_none'&&o.neck!=='neck_mint';scarf.scale.setScalar(o.neck==='neck_rose'?.78:.52);
            }
            function previewOutfit(){return {...outfit(),[shopKind]:previewId};}
            function preview(){applyCosmetics(previewOutfit());}
            // Product art uses the actual 3D model rendered once per cached outfit to a tiny target.
            const thumbCache=new Map();let thumbQueue=[],thumbTarget=null,thumbCamera=null;const thumbSize=144;
            function thumbKey(o,c){return profile.gender+'|'+c.kind+'|'+slots.map(k=>o[k]).join('|');}
            function paintThumb(canvas,pixels){const ctx=canvas.getContext('2d');if(ctx)ctx.putImageData(new ImageData(new Uint8ClampedArray(pixels),thumbSize,thumbSize),0,0);}
            function queueThumb(canvas,c){const o={...outfit(),[c.kind]:c.id};if(['head','hair','face','neck'].includes(c.kind)){if(c.kind!=='head')o.head='head_none';if(c.kind!=='face')o.face='face_none';if(c.kind!=='neck')o.neck='neck_none';o.back='back_none';}const key=thumbKey(o,c);if(thumbCache.has(key))paintThumb(canvas,thumbCache.get(key));else thumbQueue.push({canvas,o,c,key});}
            let previewBounds=null;function updatePreviewBounds(){if(gameState==='SHOP')previewBounds=$('preview-zone').getBoundingClientRect();}window.addEventListener('resize',updatePreviewBounds);
            function renderNextThumb(){if(!thumbQueue.length)return;thumbQueue=thumbQueue.filter(j=>j.canvas.isConnected);const box=$('shop-items').getBoundingClientRect();const index=thumbQueue.findIndex(j=>{const r=j.canvas.getBoundingClientRect();return r.bottom>=box.top-20&&r.top<=box.bottom+20;});if(index<0)return;const job=thumbQueue.splice(index,1)[0];
                if(!thumbTarget){try{thumbTarget=new THREE.WebGLRenderTarget(thumbSize,thumbSize);thumbCamera=new THREE.PerspectiveCamera(34,1,.1,14);thumbCamera.layers.set(2);for(const a of Object.values(avatars))a.root.traverse(n=>n.layers.enable(2));for(const light of [ambientLight,dirLight,backLight])light.layers.enable(2);}catch(e){thumbTarget=null;thumbQueue=[];return;}}
                const oldTarget=renderer.getRenderTarget(),bg=scene.background,fog=scene.fog,oldY=player.position.y,oldX=player.position.x,oldZ=player.position.z,helper=rigHelper.visible;const oldRot=player.rotation.y,poseParts=[...bones,scarf,hairTail],oldPose=poseParts.map(b=>b.quaternion.clone()),oldHip=hip.position.y;
                try{for(const b of poseParts)b.rotation.set(0,0,0);hip.position.y=avatars[activeGender].hipRest;applyCosmetics(job.o);player.position.set(0,0,0);player.rotation.y=0;rigHelper.visible=false;scene.background=new THREE.Color(0x334b61);scene.fog=null;
                    const kind=job.c.kind,close=['hair','head','face','neck'].includes(kind),back=kind==='back',lower=['lower','shoes'].includes(kind),upper=kind==='upper';const y=kind==='neck'?1.79:kind==='head'||kind==='hair'?2.17:kind==='face'?2.07:lower?(kind==='shoes'?.32:.67):upper?1.40:1.18;const radius=kind==='neck'?1.55:kind==='face'?1.28:kind==='head'||kind==='hair'?1.85:lower?2.9:upper?3.0:4.8;const a=back?.32:Math.PI+.12;thumbCamera.position.set(Math.sin(a)*radius,y+.12,Math.cos(a)*radius);thumbCamera.lookAt(0,y,0);renderer.setRenderTarget(thumbTarget);renderer.render(scene,thumbCamera);
                    const pixels=new Uint8Array(thumbSize*thumbSize*4),flipped=new Uint8ClampedArray(pixels.length),stride=thumbSize*4;renderer.readRenderTargetPixels(thumbTarget,0,0,thumbSize,thumbSize,pixels);for(let i=0;i<thumbSize;i++)flipped.set(pixels.subarray(i*stride,(i+1)*stride),(thumbSize-1-i)*stride);if(thumbCache.size>=96)thumbCache.delete(thumbCache.keys().next().value);thumbCache.set(job.key,flipped);paintThumb(job.canvas,flipped);
                }catch(e){job.canvas.title='미리보기 렌더링 실패';}finally{renderer.setRenderTarget(oldTarget);scene.background=bg;scene.fog=fog;player.position.set(oldX,oldY,oldZ);player.rotation.y=oldRot;poseParts.forEach((b,i)=>b.quaternion.copy(oldPose[i]));hip.position.y=oldHip;rigHelper.visible=helper;preview();}}
            function refreshPreset(){const i=Number($('preset-choice').value);$('preset-load').disabled=!profile.presets[profile.gender][i];}
            function renderShop(){style24Sync();refreshWallet();for(const b of $('shop-tabs').children){b.classList.toggle('selected',b.dataset.kind===shopKind);b.setAttribute('aria-pressed',String(b.dataset.kind===shopKind));}
                const list=$('shop-items'),oldScroll=list.scrollTop;list.replaceChildren();thumbQueue=[];const ownedOnly=$('owned-filter').checked;
                const items=catalog.filter(c=>c.kind===shopKind&&(!ownedOnly||profile.owned.includes(c.id)));if(!items.some(c=>c.id===previewId))previewId=outfit()[shopKind];
                $('shop-count').textContent=profile.owned.filter(id=>byId.has(id)).length+' / '+catalog.length+' 수집 · '+items.length+'종';
                for(const c of items){const own=profile.owned.includes(c.id),equipped=outfit()[c.kind]===c.id;const button=document.createElement('button');button.className='skin-item'+(previewId===c.id?' selected':'');button.setAttribute('aria-pressed',String(previewId===c.id));
                    const art=document.createElement('canvas');art.width=art.height=thumbSize;art.setAttribute('aria-label',c.name+' 3D 미리보기');const title=document.createElement('span');title.className='skin-name';title.textContent=c.name;const cost=document.createElement('small');cost.textContent=equipped?'착용 중':own?'보유':c.exclusive?'업적 보상':c.cost+' G';title.append(cost);button.append(art,title);button.onclick=()=>{previewId=c.id;shopNotice='';renderShop();};list.append(button);queueThumb(art,c);}
                list.scrollTop=oldScroll;const c=byId.get(previewId),own=profile.owned.includes(c.id),equipped=outfit()[c.kind]===c.id;
                $('shop-description').textContent=c.desc+(c.kind==='skin'?' · 개별 파츠는 유지':'');$('shop-action').textContent=equipped?'착용 중':own?'착용하기':c.exclusive?'업적 달성 필요':profile.gold>=c.cost?c.cost+' G · 구매 및 착용':c.cost+' G · 골드 부족';$('shop-action').disabled=equipped||(!own&&(c.exclusive||profile.gold<c.cost));refreshPreset();preview();}
            function openShop(){if(gameState!=='START'&&gameState!=='GAMEOVER')return;style24Undo.male=style24Undo.female=null;for(const a of Object.values(avatars)){a.root.traverse(n=>n.layers.enable(2));a.rigHelper.layers.enable(2);}for(const l of [ambientLight,dirLight,backLight,shadow])l.layers.enable(2);camera.layers.set(2);returnState=gameState;shopRestore={x:player.position.x,y:playerY,scale:player.scale.clone(),shield:shieldMesh.visible};gameState='SHOP';style24FpsSync();elStart.classList.add('hidden');elGameOver.classList.add('hidden');$('cartoon-shop').hidden=false;$('shop-close').focus({preventScroll:true});document.body.classList.add('wardrobe-open');document.documentElement.classList.add('wardrobe-open');updatePreviewBounds();shopKind='skin';previewId=outfit().skin;previewPose='idle';previewAngle=Math.PI+.12;previewZoom=1;shopElapsed=0;shopNotice='';resetRig();player.rotation.set(0,0,0);player.position.set(0,0,0);player.scale.setScalar(1);playerY=0;shieldMesh.visible=false;rigHelper.visible=false;$('bone-toggle').checked=false;$('pose-choice').value='idle';$('owned-filter').checked=false;shadow.visible=true;renderShop();}
            function closeShop(){if(gameState!=='SHOP')return;camera.layers.set(0);gameState=returnState;$('cartoon-shop').hidden=true;document.body.classList.remove('wardrobe-open');document.documentElement.classList.remove('wardrobe-open');thumbQueue=[];shopNotice='';rigHelper.visible=false;applyCosmetics();resetRig();if(shopRestore){playerY=shopRestore.y;player.position.set(shopRestore.x,playerY,0);player.scale.copy(shopRestore.scale);shieldMesh.visible=shopRestore.shield;shopRestore=null;}player.rotation.y=0;camera.position.set(0,5.2,8.5);camera.lookAt(0,1.6,-12);camera.fov=baseFOV;camera.updateProjectionMatrix();if(gameState==='START')elStart.classList.remove('hidden');else elGameOver.classList.remove('hidden');}
            function buyOrEquip(id){const c=byId.get(id);if(!c||gameState!=='SHOP')return false;const oldGold=profile.gold,oldOwned=profile.owned.slice(),old=outfit()[c.kind];if(!profile.owned.includes(c.id)){if(c.exclusive||profile.gold<c.cost)return false;profile.gold-=c.cost;profile.owned.push(c.id);window.bbBuy=true;}outfit()[c.kind]=c.id;shopNotice='';if(!saveProfile()){profile.gold=oldGold;profile.owned=oldOwned;outfit()[c.kind]=old;refreshWallet();return false;}return true;}
            function savePreset(i){if(gameState!=='SHOP'||!Number.isInteger(i)||i<0||i>2)return false;profile.presets[profile.gender][i]={...outfit()};shopNotice=(i+1)+'번 코디 저장';saveProfile();return true;}
            function loadPreset(i){if(gameState!=='SHOP'||!Number.isInteger(i)||i<0||i>2||!profile.presets[profile.gender][i])return false;profile.outfits[profile.gender]=cleanOutfit(profile.presets[profile.gender][i],profile.owned);previewId=outfit()[shopKind];shopNotice=(i+1)+'번 코디 착용';saveProfile();return true;}
            for(const [kind,name,path] of categories){const b=document.createElement('button');b.dataset.kind=kind;b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+path+'"/></svg><span>'+name+'</span>';b.onclick=()=>{shopKind=kind;previewId=outfit()[kind];$('shop-items').scrollTop=0;shopNotice='';renderShop();};$('shop-tabs').append(b);}
            
/* RUNSTYLE_YARU_123_STYLE */
const style24Undo={male:null,female:null};
function style24Shuffle(){
 if(gameState!=='SHOP')return false;
 const before={...outfit()},after={...before};
 const safeSlots=['skin','hair','upper','lower','shoes','head','back','face','neck'];
 const options=safeSlots.map(kind=>[kind,catalog.filter(c=>c.kind===kind&&profile.owned.includes(c.id))]).filter(([,a])=>a.length>1);
 if(!options.length)return false;
 for(const [kind,a] of options)after[kind]=a[Math.floor(Math.random()*a.length)].id;
 if(options.every(([kind])=>after[kind]===before[kind])){const [kind,a]=options[Math.floor(Math.random()*options.length)];const alt=a.filter(c=>c.id!==before[kind]);after[kind]=alt[Math.floor(Math.random()*alt.length)].id;}
 const priorUndo=style24Undo[profile.gender];style24Undo[profile.gender]=before;
 Object.assign(outfit(),after);previewId=outfit()[shopKind];shopNotice='보유 아이템 코디 · 골드 사용 없음';if(!saveProfile()){Object.assign(outfit(),before);style24Undo[profile.gender]=priorUndo;previewId=outfit()[shopKind];shopNotice='저장 실패';renderShop();return false;}renderShop();return true;
}
function style24Restore(){
 if(gameState!=='SHOP'||!style24Undo[profile.gender])return false;
 const before=style24Undo[profile.gender],current={...outfit()};style24Undo[profile.gender]=null;
 for(const kind of ['skin','hair','upper','lower','shoes','head','back','face','neck']){const id=before[kind];if(profile.owned.includes(id)&&byId.get(id)?.kind===kind)outfit()[kind]=id;}
 previewId=outfit()[shopKind];shopNotice='이전 코디 복원';if(!saveProfile()){Object.assign(outfit(),current);style24Undo[profile.gender]=before;previewId=outfit()[shopKind];shopNotice='저장 실패';renderShop();return false;}renderShop();return true;
}
const style24Filter=$('shop-count').closest('.shop-filter');
const style24Tools=document.createElement('span');style24Tools.className='style24-tools';
const style24Mix=document.createElement('button');style24Mix.type='button';style24Mix.textContent='코디 섞기';style24Mix.title='보유한 외형만 무작위로 착용';style24Mix.onclick=style24Shuffle;
const style24Back=document.createElement('button');style24Back.type='button';style24Back.textContent='되돌리기';style24Back.title='섞기 직전 코디 복원';style24Back.onclick=style24Restore;
style24Tools.append(style24Mix,style24Back);style24Filter.append(style24Tools);
function style24Sync(){style24Back.disabled=!style24Undo[profile.gender];style24Mix.disabled=!['skin','hair','upper','lower','shoes','head','back','face','neck'].some(k=>catalog.filter(c=>c.kind===k&&profile.owned.includes(c.id)).length>1);}
const style24Css=document.createElement('style');style24Css.textContent=`
body #qa-toggle:not([hidden]){display:block!important}
#qa-toggle[hidden],body.ras-diagnostics #qa-toggle[hidden],#qa-panel[hidden]{display:none!important}
body.wardrobe-open #qa-toggle,body.wardrobe-open #qa-panel{display:none!important;pointer-events:none!important}
.shop-filter{flex-wrap:wrap;gap:4px 7px}
.style24-tools{display:inline-flex;align-items:center;gap:4px;margin-left:auto;flex-shrink:0}
.style24-tools button{font:inherit;font-weight:800;line-height:1.2;color:#265850;background:#e0eee5;border:1px solid #aecdc0;border-radius:8px;padding:5px 7px;min-height:30px;cursor:pointer;white-space:nowrap}
.style24-tools button:disabled{opacity:.45;cursor:default}
.skin-item:focus-visible,.style24-tools button:focus-visible{outline:2px solid #c18a30;outline-offset:-2px}
#cartoon-shop .skin-item.selected{box-shadow:inset 0 0 0 1px #d2a046}
#cartoon-shop .skin-item canvas{border-radius:8px}
@media(max-width:420px){.style24-tools button{font-size:10px;padding:4px 6px;min-height:28px}.shop-filter{gap:3px 5px}}
`;document.head.append(style24Css);style24Sync();

$('menu-shop').onclick=openShop;$('go-shop').onclick=openShop;$('shop-close').onclick=closeShop;$('owned-filter').onchange=()=>renderShop();$('shop-action').onclick=()=>{if(buyOrEquip(previewId))renderShop();};
            $('preset-choice').onchange=refreshPreset;$('preset-save').onclick=()=>{if(savePreset(Number($('preset-choice').value)))refreshPreset();};$('preset-load').onclick=()=>{if(loadPreset(Number($('preset-choice').value)))renderShop();};
            $('pose-choice').onchange=e=>{previewPose=e.target.value;shopElapsed=0;avatars[activeGender].motion13=null;};$('bone-toggle').onchange=e=>rigHelper.visible=e.target.checked;$('rotate-preview').onclick=()=>previewAngle+=Math.PI/2;
            $('zoom-in').onclick=()=>previewZoom=Math.min(1.5,previewZoom+.15);$('zoom-out').onclick=()=>previewZoom=Math.max(.7,previewZoom-.15);
            let drag=null;const dragZone=$('preview-drag');dragZone.onpointerdown=e=>{if(gameState!=='SHOP'||drag)return;drag={id:e.pointerId,x:e.clientX};dragZone.setPointerCapture(e.pointerId);};dragZone.onpointermove=e=>{if(!drag||drag.id!==e.pointerId)return;previewAngle-=(e.clientX-drag.x)*.012;drag.x=e.clientX;};dragZone.onpointerup=dragZone.onpointercancel=dragZone.onlostpointercapture=e=>{if(drag?.id===e.pointerId)drag=null;};
            window.addEventListener('keydown',e=>{if(e.code==='Escape'&&gameState==='SHOP')closeShop();});for(const where of ['menu','shop'])for(const g of ['male','female'])$(where+'-'+g).onclick=()=>selectGender(g);
            activateAvatar(profile.gender);syncGenderUI();refreshWallet();applyCosmetics();



            function syncModeUI(){const id=profile.modes.selected,m=MODES.find(a=>a[0]===id),r=modeRules(id,selectedWorld,journalDay()),best=profile.modes.records[r.key];$('mode-current').textContent=m[2];$('mode-current-icon').textContent=m[1];for(const b of $('mode-picker').children)b.setAttribute('aria-pressed',String(b.dataset.mode===id));$('practice-kind').hidden=id!=='practice';$('mode-info').textContent=m[3]+(id==='ghost'&&!profile.modes.ghosts[selectedWorld]?' · 첫 판 기록 생성':best?' · 최고 '+best.value.toLocaleString():'');}
            for(const m of MODES){const b=document.createElement('button');b.type='button';b.dataset.mode=m[0];const icon=document.createElement('span');icon.textContent=m[1];icon.setAttribute('aria-hidden','true');b.append(icon,document.createTextNode(m[2]));b.onclick=()=>{if(gameState!=='START')return;profile.modes.selected=m[0];if(m[0]==='daily')chooseWorld(0);saveProfile();renderWorldPicker();};$('mode-picker').append(b);}
            $('practice-kind').onchange=e=>{practiceKind=e.target.value;};
            function ensureGhost(){if(ghostAvatar)return ghostAvatar;const a=makeAvatar('male');player.remove(a.root);scene.add(a.root);a.rigHelper.visible=false;scene.remove(a.rigHelper);a.root.traverse(o=>{if(o.isMesh){const m=o.material.clone();if(m.color)m.color.setHex(0x80dcff);m.transparent=true;m.opacity=.39;m.depthWrite=false;o.material=m;}});for(const k of ['scarf','hat','band','backpack','jetpack','hairTail'])a[k].visible=false;for(const v of Object.values(a.cosmetics)){for(const o of Array.isArray(v)?v:[v])o.visible=false;}a.root.visible=false;ghostAvatar=a;return a;}
            function updateGhost(dt){if(!ghostAvatar)return;const a=ghostAvatar,pt=gameState==='PLAYING'&&ghostReplay?ghostSample(ghostReplay.trace,modeClock):null;if(!pt){a.root.visible=false;a.motion13=null;return;}const z=(distance-pt[2])/.55;a.root.visible=z>-70&&z<7;if(!a.root.visible){a.motion13=null;return;}a.root.position.set(pt[0],pt[1],z-.65);applyLibraryPose(a,pt[3]===2?'slide':pt[3]===1?'fall':'run',dt,visualPace,0,pt[1]);}

            const WORLD_CARD_ART=JSON.parse(window.__RAS23.WORLD_CARD_ART.join(""));delete window.__RAS23.WORLD_CARD_ART;

             function renderWorldPicker(){const w=WORLDS[selectedWorld],unlocked=worldUnlocked(selectedWorld,profile.worldRecords)||profile.modes.selected==='practice';const art=$('world-art');if(art.dataset.world!==String(selectedWorld)){art.src=WORLD_CARD_ART[selectedWorld];art.dataset.world=String(selectedWorld);art.alt=w.name+' 월드 미리보기';}$('world-picker').classList.toggle('world-locked',!unlocked);syncModeUI();$('world-title').textContent='W'+(selectedWorld+1)+' · '+w.name;$('world-status').textContent=unlocked?w.hint:'잠김 · 한 판 목표 또는 누적 탐험';const target=unlocked?selectedWorld:selectedWorld-1,rec=profile.worldRecords[target],goal=worldGoal12(target),explore=goal*EXPLORATION_MULTIPLIER12;$('world-progress').textContent=(unlocked?'':'이전 월드 · ')+'최장 '+rec.distance.toLocaleString()+'/'+goal.toLocaleString()+'m'+(target<7&&!worldUnlocked(target+1,profile.worldRecords)?' · 누적 '+Math.min(rec.total,explore).toLocaleString()+'/'+explore.toLocaleString()+'m':'')+(unlocked&&!profile.worldBonusClaimed.includes(target)&&['endless','tour'].includes(profile.modes.selected)?' · 첫 달성 +'+ECONOMY12.worldBonus[target]+'G':'');$('world-prev').disabled=selectedWorld===0||profile.modes.selected==='daily';$('world-next').disabled=selectedWorld===WORLDS.length-1||profile.modes.selected==='daily';$('start-btn').disabled=!unlocked;$('start-btn').textContent=unlocked?'달리기 시작!':'월드 잠김';$('world-hud').textContent='W'+(activeWorld+1)+' · '+theme().name;contractHome25();}
            function chooseWorld(i){if(gameState!=='START')return;selectedWorld=profile.modes.selected==='daily'?0:worldIndex(i);setWorldArt(selectedWorld);if(worldUnlocked(selectedWorld,profile.worldRecords)){profile.world=selectedWorld;saveProfile();}renderWorldPicker();}
            $('world-prev').onclick=()=>chooseWorld(selectedWorld-1);$('world-next').onclick=()=>chooseWorld(selectedWorld+1);
            function returnToWorlds(){if(gameState!=='GAMEOVER')return;reset30();clearEntities();resetRig();playerY=0;player.position.set(0,0,0);player.scale.setScalar(1);player.rotation.set(0,0,0);shieldMesh.visible=false;cameraElevation=0;camera.position.set(0,5.2,8.5);camera.lookAt(0,1.6,-12);camera.fov=baseFOV;camera.updateProjectionMatrix();elGameOver.classList.add('hidden');elStart.classList.remove('hidden');gameState='START';selectedWorld=profile.modes.selected==='daily'?0:profile.world;initTrack();setWorldArt(selectedWorld);renderWorldPicker();}
            $('go-home').onclick=async()=>{if(await window.bb.sync('home')&&!pageAwayRS)returnToWorlds();};
            function showPhaseBanner(phase, subtitle) {
                elPhaseBannerTitle.textContent = 'PHASE ' + phase;
                elPhaseBannerSub.textContent = subtitle;
                elPhaseBanner.classList.remove('hidden', 'phase-banner-anim');
                void elPhaseBanner.offsetWidth;
                elPhaseBanner.classList.add('phase-banner-anim');
                sfx.playPhaseUp();
                shakeIntensity = 0.4;
            }

            function updatePower9HUD(){const root=$('power9-hud');const vals=[['rocket','🚀 비행',rocketTimer,POWER9.rocket],['board','🛹 보드',boardTimer,POWER9.board],['shoes','👟 점프',shoesTimer,POWER9.shoes],['gold2','💰 골드 2배',gold2Timer,POWER9.gold2],['key','🔑 보물 열쇠',treasureKey?1:0,1],['landing','착지 보호',flightLanding?1:0,1]];if(!root.children.length){for(const [id,name] of vals){const node=document.createElement('div');node.style.cssText='display:none;min-width:80px;padding:5px 8px;background:rgba(19,29,45,.88);border:1px solid #ffffff38;border-radius:10px;color:white;font-size:11px;font-weight:700;overflow:hidden;';node.innerHTML='<div style="display:flex;justify-content:space-between;gap:6px"><span>'+name+'</span><span data-time></span></div><div style="height:3px;margin-top:4px;background:#ffffff20;border-radius:3px"><div data-bar style="height:3px;background:#f5ce78;border-radius:3px"></div></div>';root.appendChild(node);}}
                root.style.display=vals.some(v=>v[2]>0)?'flex':'none';vals.forEach((v,i)=>{const node=root.children[i];node.style.display=v[2]>0?'block':'none';node.querySelector('[data-time]').textContent=i<4?Math.ceil(v[2])+'s':(i===5?'↓':'✓');node.querySelector('[data-bar]').style.width=(100*v[2]/v[3])+'%';});}
            function updateHUD() {updatePower9HUD();petRenderHUD23();const mh=$('mode-hud');if(!mh.hidden){const goal=WORLDS[activeWorld].goal||3000,pt=ghostReplay?ghostSample(ghostReplay.trace,modeClock):null;mh.textContent=runMode.id==='time'?'◷ '+Math.max(0,Math.ceil(180-modeClock))+'초':runMode.id==='gold'?'◆ '+legacyGold12(distance,starsCollected,extraGoldDistance,extraGoldCoins)+' 점':runMode.id==='tour'?'⚑ '+Math.floor(distance)+' / '+goal+'m':runMode.id==='ghost'?(pt?'고스트 목표 '+Math.floor(distance)+' / '+ghostReplay.distance+'m':ghostReplay?'고스트 기록 돌파!':'첫 기록 생성 중'):MODES.find(m=>m[0]===runMode.id)[2];}
                contractHUD25();
                elScore.textContent = Math.floor(score).toLocaleString();
                $("run-gold").textContent=earnedGold().toLocaleString();
                elStars.textContent = starsCollected.toLocaleString();
                elDist.textContent = Math.floor(distance) + 'm';
                sideHUD30();elHudPhase.textContent = 'PHASE ' + currentPhase;const skillHud=$('skill-hud26');skillHud.hidden=skillNotice26<=0;if(!skillHud.hidden&&skillHud.textContent!==skillText26)skillHud.textContent=skillText26;

                if (combo >= 2 && comboTimer > 0) {
                    elComboBadge.classList.remove('hidden');
                    elCombo.textContent = 'x' + Math.min(combo, 5);
                } else {
                    elComboBadge.classList.add('hidden');
                }

                elFeverText.textContent = feverTimer > 0 ? 'MAX!' : (feverGauge + '/' + FEVER_MAX);
                elFeverBar.style.width = (feverTimer > 0 ? (feverTimer / FEVER_DURATION) : (feverGauge / FEVER_MAX)) * 100 + '%';
                elFeverBadge.classList.toggle('hidden', feverTimer <= 0);
                elFeverVignette.style.opacity = feverTimer > 0 ? '1' : '0';

                elSlowVignette.style.opacity = slowTimer > 0 ? '1' : '0';
                elReverseBadge.classList.toggle('hidden', reverseTimer <= 0);
                elReverseVignette.style.opacity = reverseTimer > 0 ? '1' : '0';

                elBuffReverse.classList.toggle('hidden', reverseTimer <= 0);
                if (reverseTimer > 0) elBuffReverseBar.style.width = (reverseTimer / REVERSE_DURATION) * 100 + '%';

                elBuffGiant.classList.toggle('hidden', giantTimer <= 0);
                if (giantTimer > 0) elBuffGiantBar.style.width = (giantTimer / GIANT_DURATION) * 100 + '%';

                elBuffSlow.classList.toggle('hidden', slowTimer <= 0);
                if (slowTimer > 0) elBuffSlowBar.style.width = (slowTimer / SLOW_DURATION) * 100 + '%';

                elBuffDouble.classList.toggle('hidden', doubleTimer <= 0);
                if (doubleTimer > 0) elBuffDoubleBar.style.width = (doubleTimer / DOUBLE_DURATION) * 100 + '%';

                elBuffMagnet.classList.toggle('hidden', magnetTimer <= 0);
                if (magnetTimer > 0) elBuffMagnetBar.style.width = (magnetTimer / MAGNET_DURATION) * 100 + '%';

                elBuffBoost.classList.toggle('hidden', boostTimer <= 0);
                if (boostTimer > 0) elBuffBoostBar.style.width = (boostTimer / BOOST_DURATION) * 100 + '%';

                elBuffShield.classList.toggle('hidden', !hasShield);
            }

            // ===== 게임 시작 / 종료 =====
            function startGame() {
                if(!['START','GAMEOVER'].includes(gameState)||!$('mode-sheet').hidden||!$('help-sheet').hidden||!$('rank-sheet').hidden||!$('pet-sheet').hidden)return;
                paused17=false;elHud.inert=false;$('pause-screen').hidden=true;document.activeElement?.blur?.();
                runMode=modeRules(profile.modes.selected,selectedWorld,journalDay());runMode.rankUid=rank21.ready?rank21.uid:null;if(!runMode.practice&&!worldUnlocked(runMode.world,profile.worldRecords))return;modeClock=0;modeCompleted=false;runTrace=[];ghostReplay=runMode.id==='ghost'?profile.modes.ghosts[runMode.world]||null:null;if(ghostAvatar){ghostAvatar.root.visible=false;ghostAvatar.motion13=null;}
                activeWorld=runMode.world;if(!runMode.practice)profile.world=activeWorld;setWorldArt(activeWorld);renderWorldPicker();
                sfx.unlock();
                clearEntities();
                initTrack();

                settled=false;contractRun25=contractNext25(profile,runMode);contractCombo25=0;contractAnnounced25=false;$('mode-hud').classList.remove('contract-done');runJournal={power:0,treasure:0,jumps:0};resetPower9();activeRocketWas=false;activeRocket.visible=activeBoard.visible=powerAura.visible=false;runAnimTime=0;resetRig();simDebt=0;hudDebt=0;rigHelper.visible=false;player.rotation.set(0,0,0);applyCosmetics();
                score = 0;
                distance = 0;
                starsCollected = 0;
                combo = 0;
                comboTimer = 0;reset30();resetSkillStreak26();skillNotice26=0;skillText26='';$('skill-hud26').hidden=true;
                speed = INITIAL_SPEED;

                currentLane = 1;
                targetX = LANES[1];
                playerY = 0;supportY=0;roofDistance=0;platformReserve=0;platformPatterns=0;cameraElevation=0;gimmickCount=0;stompTimer=0;
                playerVY = 0;
                isGrounded = true;
                isSlideHeld = false;
                resetTouch20();
                isSliding = false;
                player.position.set(0, 0, 0);
                player.scale.set(1, 1, 1);

                hasShield = false;
                shieldMesh.visible = false;
                magnetTimer = 0;
                boostTimer = 0;
                giantTimer = 0;
                slowTimer = 0;
                doubleTimer = 0;
                feverGauge = 0;
                feverTimer = 0;
                reverseTimer = 0;
                invulnTimer = 0;

                currentPhase = 1;
                rankSeed23=runMode.seed??((Math.random()*4294967296)>>>0);initRoutes(rankSeed23);if(newRoute26())nextSide30=int37(1000,1400);if(runMode.id==='ghost'){runTrace.push([0,0,0,0,0]);if(ghostReplay)ensureGhost();}
                cameraTilt = 0;
                windTiltTimer = 0;
                windTiltTarget = 0;
                shakeIntensity = 0;
                spawnTimer = 0.35;

                camera.fov = baseFOV;
                camera.position.set(0,5.2,8.5);camera.lookAt(0,1.6,-12);
                camera.rotation.z = 0;
                camera.updateProjectionMatrix();

                elPhaseBanner.classList.add('hidden');
                elStart.classList.add('hidden');
                elGameOver.classList.add('hidden');
                elHud.classList.remove('hidden');
                elHud.classList.add('flex');

                petReset23();gameState = 'PLAYING';if(document.activeElement&&document.activeElement!==document.body)document.activeElement.blur();$('mode-hud').hidden=runMode.id==='endless'&&!contractRun25;
                updateHUD();
            }

            function triggerGameOver(manual=false) {
                if (gameState !== 'PLAYING') return;
                if(!manual&&!modeCompleted&&petRevive23())return;
                runMode.rankEligible=!rankLag23&&!manual&&petRun23==='none';
                gameState = 'GAMEOVER';
                activeRocket.visible=activeBoard.visible=powerAura.visible=false;
                if(!settled){settled=true;const reward=runMode.practice?0:earnedGold(),clearBonus=firstClearGold12(profile,runMode,distance),next=activeWorld+1,was=next<WORLDS.length&&worldUnlocked(next,profile.worldRecords),result=modeResult(runMode,distance,score,runMode.id==='gold'?legacyGold12(distance,starsCollected,extraGoldDistance,extraGoldCoins):reward,modeCompleted);let newMode=false,contractBonus=0,contractFailed=false;
                    if(!runMode.practice){if(['endless','tour'].includes(runMode.id))recordWorld(profile.worldRecords,activeWorld,distance,score);recordJournal(profile.journal,{...runJournal,distance:Math.floor(distance),coins:starsCollected,runs:distance>=ECONOMY12.qualifiedRun?1:0,roof:Math.floor(roofDistance)});profile.gold=jadd(profile.gold,jadd(reward,clearBonus));const beforeContractGold=profile.gold;contractBonus=contractSettle25(profile,runMode,contractRun25,contractStats25());profile.gold=jadd(profile.gold,contractBonus);newMode=recordMode(profile.modes,runMode,result);rankResult21(runMode,result,modeClock,modeCompleted);if(runMode.id==='ghost'&&runTrace.length>1&&runTrace.length<3600&&modeClock<=719.8&&(!ghostReplay||distance>ghostReplay.distance))profile.modes.ghosts[activeWorld]={seed:runMode.seed,distance:Math.floor(distance),trace:runTrace};if(!saveProfile()&&contractBonus){profile.gold=beforeContractGold;profile.worldContracts[activeWorld]--;contractFailed=true;contractBonus=0;refreshWallet();}}
                    $('go-mode').textContent=MODES.find(m=>m[0]===runMode.id)[2]+(manual?' · 중도 정산':modeCompleted?' · 목표 달성!':newMode?' · 새 모드 기록!':runMode.practice?' · 기록 및 골드 없음':'');$('go-gold').textContent='+'+jadd(jadd(reward,clearBonus),contractBonus).toLocaleString()+' G';contractResult25(contractRun25,contractBonus,contractFailed);$('go-clear-bonus').hidden=!clearBonus;$('go-clear-bonus').textContent=clearBonus?'✦ 월드 첫 달성 +'+clearBonus.toLocaleString()+' G':'';if(!runMode.practice&&(petRun23!=='none'||rankLag23||manual||(runMode.id==='time'&&!modeCompleted)||distance<100))$('go-mode').textContent+=' · 온라인 기록 제외';if(saveError)$('go-mode').textContent+=' · 저장 실패';$('go-world').textContent=next<WORLDS.length&&!was&&worldUnlocked(next,profile.worldRecords)?'새 월드 해금! '+WORLDS[next].name:runMode.practice?'연습 모드': 'W'+(activeWorld+1)+' · '+theme().name;}
                $('mode-hud').hidden=true;$('skill-hud26').hidden=true;$('side-hud30').hidden=true;$('debuff-hud30').hidden=true;$('side-warning36').hidden=true;$('side-action36').hidden=true;sideActive30=false;if(ghostAvatar)ghostAvatar.root.visible=false;
                if(modeCompleted)sfx.playFever();else sfx.playCrash();
                shakeIntensity = modeCompleted?.2:.85;
                spawnParticles(player.position.clone().add(new THREE.Vector3(0, 1.2, 0)), 0xf43f5e, 24, 12);

                const finalScore = Math.floor(score);
                const isNew = runMode.id==='endless'&&finalScore > bestScore;
                if (isNew) {
                    bestScore = finalScore;
                    // 최고 기록은 다음 정식 저장 시 반영.
                }

                $('go-score-label').textContent=runMode.id==='gold'?'골드 점수':'점수';elGoScore.textContent = (runMode.id==='gold'?legacyGold12(distance,starsCollected,extraGoldDistance,extraGoldCoins):finalScore).toLocaleString();
                elGoBest.textContent = (runMode.id==='endless'?bestScore:profile.modes.records[runMode.key]?.value||0).toLocaleString();$('go-best-label').textContent=runMode.id==='gold'?'최고 골드 점수': ['hard','tour','ghost'].includes(runMode.id)?'최장 거리 (m)':'최고 점수';
                elStartBest.textContent = bestScore.toLocaleString();
                elGoDist.textContent = Math.floor(distance) + 'm · P' + currentPhase;
                elGoStars.textContent = starsCollected.toLocaleString();
                elGoNewRecord.classList.toggle('hidden', !isNew);

                elHud.classList.add('hidden');
                $('power9-hud').style.display='none';$('pet-hud').hidden=true;
                elHud.classList.remove('flex');
                elGameOver.classList.remove('hidden');
            }

            // ===== 입력 처리 (PC 키보드 + 모바일 스와이프 홀드) =====
            function moveLeft() {
                if (gameState !== 'PLAYING') return;
                if(sideActive30||sideBlend30>.001)return;const dir = debuffDirection30() ? 1 : -1;
                const next = currentLane + dir;
                if (next >= 0 && next <= 2) {
                    currentLane = next;
                    targetX = LANES[currentLane];
                    sfx.playMove();
                }
            }
            function moveRight() {
                if (gameState !== 'PLAYING') return;
                if(sideActive30||sideBlend30>.001)return;const dir = debuffDirection30() ? -1 : 1;
                const next = currentLane + dir;
                if (next >= 0 && next <= 2) {
                    currentLane = next;
                    targetX = LANES[currentLane];
                    sfx.playMove();
                }
            }
            function doJump() {
                if (gameState !== 'PLAYING') return;
                if (isGrounded && rocketTimer<=0 && !flightLanding) {
                    isGrounded = false;
                    isSliding = false;
                    playerVY = JUMP_VELOCITY*(shoesTimer>0?1.25:1);
                    runJournal.jumps++;sfx.playJump();
                    spawnParticles(player.position.clone().add(new THREE.Vector3(0, 0.2, 0)), 0x22d3ee, 8, 5);
                }
            }
            function setSlideHold(active) {
                if (active && !isSlideHeld && gameState === 'PLAYING') {
                    sfx.playSlide();
                    if (!isGrounded && rocketTimer<=0 && !flightLanding && playerVY > -22) {
                        playerVY = -28; stompTimer=.55; // 공중 급하강 슬램
                    }
                }
                isSlideHeld = active;
            }

            window.addEventListener('keydown', function (e) {
                const code = e.code;
                if(code==='Escape'&&gameState==='PLAYING'){e.preventDefault();if(!e.repeat)setPaused17(!paused17);return;}
                if(paused17||gameState==='START'&&(['mode-sheet','help-sheet','rank-sheet','pet-sheet'].some(id=>!$(id).hidden)))return;
                if(e.target?.closest?.('select,input')||(e.target?.closest?.('button')&&['Space','Enter'].includes(code)))return;
                if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(code)) {
                    e.preventDefault();
                }
                if (gameState === 'START' && (code === 'Space' || code === 'Enter')) {
                    if(e.repeat||!$('pet-sheet').hidden)return;
                    startGame();
                    return;
                }
                if (gameState === 'GAMEOVER' && (code === 'Space' || code === 'Enter')) {
                    if(e.repeat)return;
                    startGame();
                    return;
                }
                if (gameState !== 'PLAYING') return;

                if (code === 'KeyA' || code === 'ArrowLeft') {
                    if (!e.repeat) moveLeft();
                } else if (code === 'KeyD' || code === 'ArrowRight') {
                    if (!e.repeat) moveRight();
                } else if (code === 'KeyW' || code === 'ArrowUp' || code === 'Space') {
                    if (!e.repeat) doJump();
                } else if (code === 'KeyS' || code === 'ArrowDown') {
                    setSlideHold(true);
                }
            });

            window.addEventListener('keyup', function (e) {
                if (e.code === 'KeyS' || e.code === 'ArrowDown') {
                    setSlideHold(false);
                }
            });

            window.addEventListener('blur', function () {resetTouch20();if(gameState==='PLAYING'&&!paused17)setPaused17(true);});

            // YARU 13: track one finger; ignore UI touches and unrelated finger release.
            let touchStartX=0,touchStartY=0,touchId20=null,touchHandled=false,touchSlideUntil=0,touchSlideActive=false;
            function resetTouch20(){touchId20=null;touchHandled=false;touchSlideUntil=0;touchSlideActive=false;setSlideHold(false);}
            function touchDirection20(dx,dy,threshold){if(Math.max(Math.abs(dx),Math.abs(dy))<threshold)return '';return Math.abs(dx)>Math.abs(dy)?(dx<0?'left':'right'):(dy<0?'jump':'slide');}
            function touchStart20(e){if(gameState!=='PLAYING'||paused17||touchId20!==null||e.target?.closest?.('button,select,input,label,[role="dialog"]'))return;const t=e.changedTouches[0];if(!t)return;touchId20=t.identifier;touchStartX=t.clientX;touchStartY=t.clientY;touchHandled=false;}
            function touchMove20(e){if(gameState!=='PLAYING'||paused17||touchHandled||touchId20===null)return;const t=Array.from(e.touches).find(t=>t.identifier===touchId20);if(!t)return;const dir=touchDirection20(t.clientX-touchStartX,t.clientY-touchStartY,Math.max(16,Math.min(28,Math.min(innerWidth,innerHeight)*.065)));if(!dir)return;touchHandled=true;if(dir==='left')moveLeft();else if(dir==='right')moveRight();else if(dir==='jump')doJump();else{touchSlideActive=true;touchSlideUntil=.48;setSlideHold(true);}}
            function touchEnd20(e,cancel=false){if(touchId20===null||!Array.from(e.changedTouches).some(t=>t.identifier===touchId20))return;touchId20=null;touchHandled=false;touchSlideActive=false;if(cancel)touchSlideUntil=0;if(touchSlideUntil<=0)setSlideHold(false);}
            window.addEventListener('touchstart',touchStart20,{passive:true});window.addEventListener('touchmove',touchMove20,{passive:true});window.addEventListener('touchend',e=>touchEnd20(e),{passive:true});window.addEventListener('touchcancel',e=>touchEnd20(e,true),{passive:true});
            // 버튼 이벤트
            document.getElementById('start-btn').addEventListener('click', startGame);
            document.getElementById('retry-btn').addEventListener('click', startGame);
            document.getElementById('mute-btn').addEventListener('click', function () {
                sfx.unlock();
                const muted = sfx.toggleMute();
                document.getElementById('mute-icon').textContent = muted ? '🔇' : '🔊';
                document.getElementById('mute-label').textContent = muted ? 'SFX OFF' : 'SFX ON';$('mute-btn').blur();
            });

            // 리사이즈 대응
            window.addEventListener('resize', function () {
                camera.aspect = window.innerWidth / window.innerHeight;
                camera.updateProjectionMatrix();
                renderer.setSize(window.innerWidth, window.innerHeight);
            });

            // ===== 메인 애니메이션 루프 =====
            const SIM_STEP=1/120;let simDebt=0,hudDebt=0;
            // Depth = model half-length + player body clearance (not pickup radius).
            const CONTACT_DEPTH25={low:.88,high:.88,wall:1.20,moving:1.15,chariot:2.40,stompBox:1.40,pendulum:1.09,spikeRoll:1.19,floorSpike:1.60,laserBar:.78,stoneRoll:1.36,crackedTile:2.40,jumpPad:1.50,boostPad:1.35,swapGate:.85};
            function collisionDepth25(e){return e.contactDepth??CONTACT_DEPTH25[e.type]??1.35;}
            function sweptDepth25(a,b,r){return Math.min(a,b)<=r&&Math.max(a,b)>=-r;}
            function solidContact25(e,dx,feet,slide,giant){const y=feet-(e.baseY||0),top=y+(slide?1:2.2)*(giant?1.7:1);const half=e.contactHalf??({low:1.075,high:1.125,wall:1.075,moving:.875,chariot:.95}[e.type]??1.05);const reach=half+(giant?.43:.23);const h=e.obstacleHeight??({low:.95,high:2.975,wall:3.8,moving:1.6,chariot:1.35}[e.type]??0);return dx<reach&&y<h-.035&&top>(e.type==='high'?1.525:0)+.035;}
            function stompContact25(feet,priorFeet,priorVY,priorGround,stomp){return stomp>0&&!priorGround&&priorVY<0&&Math.min(feet,priorFeet)<=.92&&priorFeet>=0;}
            function padContact25(feet,vy,grounded){return feet<.95&&(grounded||vy<=0);}
            
            function starReach(y,feet,slide,giant){const scale=giant?1.7:1;return y+.42>=feet+.035 && y-.38<=feet+(slide?1.0:2.20)*scale;}
            function simulate(dt){
                    modeClock+=dt;debuffLeft30=Math.max(0,debuffLeft30-dt);if(!debuffLeft30)debuff30='';sideTick30(dt);skillWindow26=Math.max(0,skillWindow26-dt);if(!skillWindow26)skillStreak26=0;skillNotice26=Math.max(0,skillNotice26-dt);
                    stompTimer=Math.max(0,stompTimer-dt);tickPower9(dt);
                    if(touchSlideUntil>0){touchSlideUntil=Math.max(0,touchSlideUntil-dt);if(touchSlideUntil===0&&!touchSlideActive)setSlideHold(false);}
                    // 버프/타이머 감소
                    if (comboTimer > 0) {
                        comboTimer -= dt;
                        if (comboTimer <= 0) combo = 0;
                    }
                    if (magnetTimer > 0) magnetTimer = Math.max(0, magnetTimer - dt);
                    if (boostTimer > 0) boostTimer = Math.max(0, boostTimer - dt);
                    if (giantTimer > 0) giantTimer = Math.max(0, giantTimer - dt);
                    if (slowTimer > 0) slowTimer = Math.max(0, slowTimer - dt);
                    if (doubleTimer > 0) doubleTimer = Math.max(0, doubleTimer - dt);
                    if (feverTimer > 0) feverTimer = Math.max(0, feverTimer - dt);
                    if (reverseTimer > 0) reverseTimer = Math.max(0, reverseTimer - dt);
                    if (invulnTimer > 0) invulnTimer = Math.max(0, invulnTimer - dt);

                    const nextPhase=phaseAt30(distance);
                    if(currentPhase!==nextPhase){currentPhase=nextPhase;showPhaseBanner(currentPhase,phaseTitle30(currentPhase));}
                    speed=paceAt(distance);
                    let speedMult = 1.0;
                    if (boostTimer > 0) speedMult *= 1.7;
                    if (feverTimer > 0) speedMult *= 1.25;
                    if (slowTimer > 0) speedMult *= 0.5;
                    const currentSpeed = sidePace36(speed,speedMult,sideBlend30);
                    sideVelocity36=currentSpeed;
                    const warning36=sideWarning36(sidePlan30,sideActive30,routeTravel,currentSpeed);
                    if(warning36?.ready&&sideWarn36!==warning36.direction){sideWarn36=warning36.direction;sfx.playWarning();}
                    const dz = currentSpeed * dt;routeTravel+=dz;

                    const scoreMult = (doubleTimer > 0 ? 2 : 1) * (feverTimer > 0 ? 2 : 1) * (reverseTimer > 0 ? 1.5 : 1);
                    distance += dz * 0.55;if(gold2Timer>0)extraGoldDistance+=dz*.55;
                    score += dz * 0.85 * scoreMult;

                    // FOV 다이내믹 연출
                    const targetFOV = baseFOV + (rocketTimer>0?7:0) + (boostTimer > 0 ? 14 : 0) + (feverTimer > 0 ? 7 : 0) - (slowTimer > 0 ? 6 : 0);
                    camera.fov += (targetFOV - camera.fov) * Math.min(dt * 6, 1);

                    // 트랙 스크롤
                    for (let i = 0; i < trackSegments.length; i++) {
                        trackSegments[i].position.z += dz;
                        if (trackSegments[i].position.z > 24) {
                            trackSegments[i].position.z -= TRACK_SEGMENT_LENGTH * TRACK_SEGMENT_COUNT;
                        }
                    }

                    // 플레이어 좌우 이동
                    const oldX=player.position.x,priorFeet25=playerY,priorVY25=playerVY,priorGround25=isGrounded;
                    player.position.x += (targetX - player.position.x) * Math.min(dt * (debuff30==='ice'?10:16), 1);

                    // Resolve support using the same predicted world scroll as entity movement.
                    verticalPower9(dt,dz,oldX);
                    flightRewards(dt,currentSpeed);

                    // 홀드 슬라이딩 판정
                    isSliding = isGrounded && isSlideHeld;

                    // Gameplay hitboxes are unchanged; animation drives visual bones only.
                    const baseScale=giantTimer>0?1.7:1.0;const b=1-Math.exp(-dt*18);
                    player.scale.x+=(baseScale-player.scale.x)*b;player.scale.y+=(baseScale-player.scale.y)*b;player.scale.z+=(baseScale-player.scale.z)*b;
                    if(wasAir&&isGrounded)landingTimer=.22;wasAir=!isGrounded;landingTimer=Math.max(0,landingTimer-dt);
                    runAnimTime=(runAnimTime+dt*currentSpeed*.42)%(Math.PI*200);
                    visualPace=currentSpeed;

                    shieldMesh.visible = hasShield;
                    if (hasShield) shieldMesh.rotation.y += dt * 2.5;

                    // 피버 조명 색 변화
                    if (feverTimer > 0) {
                        dirLight.color.setHex(0xffe4ac);
                        ambientLight.color.setHex(0xffedd0);
                    } else {
                        dirLight.color.setHex(0xfff1df);
                        ambientLight.color.setHex(0xf0f1ff);
                    }

                    // 엔티티 스폰 타이머
                    platformReserve=Math.max(0,platformReserve-dz);
                    spawnTimer -= dt;
                    if (spawnTimer <= 0 && platformReserve<=0 && spawnAllowed31()) {
                        spawnPattern();
                        spawnTimer = .12;
                    }

                    // 엔티티 업데이트 및 충돌 판정
                    for (let i = entities.length - 1; i >= 0; i--) {
                        const ent = entities[i];
                        const oldZ=ent.mesh.position.z;

                        // 이동
                        if(ent.sideMotion35){if(ent.sideMotion35>0&&!ent.warned26&&oldZ>-65){ent.warned26=true;sfx.playWarning();}ent.mesh.position.z+=rollAdvance26(oldZ,dz,ent.sideMotion35,48);}else if(ent.charge26){if(!ent.warned26&&oldZ>-88){ent.warned26=true;sfx.playWarning();}ent.warning26.visible=oldZ<0;ent.mesh.position.z+=rollAdvance26(oldZ,dz,ent.charge26,ent.chargeStart26);}else if (ent.type === 'chariot') {
                            if(ent.routeCharge){if(!ent.warned&&oldZ>-92){ent.warned=true;sfx.playWarning();}ent.warning.visible=oldZ<0;}
                            ent.mesh.position.z += dz * (ent.routeCharge&&oldZ<=-46?1:1.55);
                        } else {
                            ent.mesh.position.z += dz;
                        }

                        if(ent.flightOnly&&rocketTimer<=0){releaseEntity(ent);entities.splice(i,1);continue;}
                        if(ent.type==='star'&&ent.arcTime>0){ent.arcTime=Math.max(0,ent.arcTime-dt);ent.mesh.position.z=-currentSpeed*ent.arcTime;}

                        if(ent.type==='platform'){
                            if(hitPlatform(ent,oldZ))break;
                            if(ent.mesh.position.z-ent.length/2>18){releaseEntity(ent);entities.splice(i,1);}
                            continue;
                        }

                        if(ent.trap23)trapStep23(ent,dt*(ent.sideMotion35&&oldZ>=-48?1+ent.sideMotion35:ent.charge26&&oldZ>=-ent.chargeStart26?1+ent.charge26:1));if(ent.type==='bird30'||ent.type==='drop30')stepHazard30(ent,dt);if(ent.type==='debuff30')ent.mesh.rotation.y+=dt*1.9;
                        // 균열 타일 붕괴
                        if (ent.type === 'crackedTile') {
                            if (ent.mesh.position.z > -24 && !ent.falling) {
                                ent.falling = true;
                                ent.pit.visible=true;ent.fallVY = -1.2;
                                sfx.playCrack();
                                spawnParticles(ent.mesh.position, 0xdc2626, 8, 5);
                            }
                            if (ent.falling) {
                                ent.fallVY -= 22 * dt;
                                ent.slab.position.y += ent.fallVY * dt;
                                ent.slab.rotation.x += dt * 1.35;
                                if(ent.slab.position.y < -.28)ent.slab.visible=false;
                            }
                        }

                        // 이동 장벽 왕복
                        if (ent.type === 'moving') {
                            ent.movePhase += dt * ent.moveSpeed * (slowTimer > 0 ? 0.5 : 1.0);
                            ent.mesh.position.x = LANES[ent.lane] + Math.sin(ent.movePhase) * .58;
                        }

                        if(ent.type==='pendulum'){ent.phase+=dt*2.6;ent.angle=Math.sin(ent.phase)*.65;ent.pivot.rotation.z=ent.angle;}
                        // 아이템 회전
                        if (power9Mats[ent.type] || ent.type === 'star' || ent.type === 'magnet' || ent.type === 'shield' || ent.type === 'giant' || ent.type === 'slow' || ent.type === 'double') {
                            if(sideActive30&&ent.type==='star')ent.mesh.rotation.y=Math.PI/2+.22*Math.sin(fxClock*4);else ent.mesh.rotation.y += dt * 3.0;
                        }

                        if(ent.mark31)ent.mark31.visible=ent.mesh.position.z<2&&ent.mesh.position.z>-(ent.sideRow30?64:48)&&!(sideActive30&&ent.skillAction);
                        // 자석 효과로 별 끌어오기
                        if (ent.type === 'star' && !ent.skillAction && magnetTimer > 0 && (rocketTimer<=0||ent.flightOnly) && ent.mesh.position.z > -18 && ent.mesh.position.z < 2) {
                            ent.mesh.position.x += (player.position.x - ent.mesh.position.x) * dt * 11;
                            ent.mesh.position.z += (player.position.z - ent.mesh.position.z) * dt * 7;
                            const jewel=ent.mesh.children[0];jewel.position.y+=(playerY+(isSliding?.55:1.05)-jewel.position.y)*Math.min(1,dt*12);
                        }

                        // 충돌 판정 (z 범위 내)
                        const zHit=collisionDepth25(ent);
                        const dxAbs = Math.abs(ent.mesh.position.x - player.position.x);

                        if (!ent.hit && sweptDepth25(oldZ,ent.mesh.position.z-player.position.z,zHit)) {
                            if(ent.type==='debuff30'&&dxAbs<1.12&&rocketTimer<=0&&!flightLanding&&starReach(1.25,playerY,isSliding,giantTimer>0)){ent.hit=true;if(takeDebuff30(ent.debuffKind30))spawnParticles(ent.mesh.position.clone().add(new THREE.Vector3(0,1,0)),DEBUFF30[ent.debuffKind30].color,12,6);releaseEntity(ent);entities.splice(i,1);continue;}else if((ent.type==='bird30'||ent.type==='drop30')&&contactHazard30(ent,dxAbs,playerY,isSliding,giantTimer>0)||ent.trap23&&trapContact23(ent,player.position.x,playerY,isSliding)){if(ent.sideRow30)sideFault30=true;ent.hit=true;if(giantTimer>0||boostTimer>0||feverTimer>0){score+=50*scoreMult;sfx.playSmash();releaseEntity(ent);entities.splice(i,1);continue;}if(invulnTimer<=0){if(consumeGuard()){invulnTimer=1.2;sfx.playShieldBreak();}else triggerGameOver();}} else if (power9Mats[ent.type] && dxAbs<1.30 && rocketTimer<=0 && !flightLanding && starReach(ent.mesh.children[0].position.y+ent.mesh.position.y,playerY,isSliding,giantTimer>0)) {
                                if(takePower9(ent.type)){if(ent.type==='cache')runJournal.treasure++;else if(ent.type!=='key')runJournal.power++;ent.hit=true;sfx.playPowerup();spawnParticles(ent.mesh.position.clone().add(new THREE.Vector3(0,1,0)),power9Colors[ent.type],14,7);releaseEntity(ent);entities.splice(i,1);continue;}
                            } else if (ent.type === 'star' && (rocketTimer<=0||ent.flightOnly) && skillCoinEligible26(ent,playerY,isSliding,isGrounded,giantTimer>0,rocketTimer>0||flightLanding) && dxAbs < (magnetTimer>0&&!ent.skillAction?1.65:1.32) && ((magnetTimer>0&&!ent.skillAction) || starReach(ent.mesh.children[0].position.y+ent.mesh.position.y,playerY,isSliding,giantTimer>0))) {
                                ent.hit = true;
                                const value26=ent.coinValue||1;awardCoins(value26,1);if(ent.skillAction)noticeSkill26((ent.skillAction==='jump'?'점프':'슬라이딩')+' 코인 ×'+value26);
                                combo = Math.min(combo + 1, 15);contractCombo25=Math.max(contractCombo25,combo);
                                comboTimer = 2.4;
                                score += 25 * Math.min(combo, 5) * scoreMult;
                                sfx.playStar(combo);
                                spawnParticles(ent.mesh.position.clone().add(new THREE.Vector3(0, 1.0, 0)), 0xfde047, 6, 5);

                                if (!runMode.noGuard && feverTimer <= 0 && rocketTimer<=0 && !ent.flightOnly) {
                                    feverGauge += 1;
                                    if (feverGauge >= FEVER_MAX) {
                                        feverGauge = 0;
                                        feverTimer = FEVER_DURATION;
                                        sfx.playFever();
                                        shakeIntensity = 0.4;
                                    }
                                }
                                releaseEntity(ent);
                                entities.splice(i, 1);
                                continue;
                            } else if (ent.type === 'magnet' && dxAbs < 1.3 && starReach(ent.mesh.children[0].position.y+ent.mesh.position.y,playerY,isSliding,giantTimer>0)) {
                                ent.hit = true;
                                runJournal.power++;magnetTimer = MAGNET_DURATION;
                                sfx.playPowerup();
                                spawnParticles(ent.mesh.position, 0xe879f9, 12, 8);
                                releaseEntity(ent);
                                entities.splice(i, 1);
                                continue;
                            } else if (ent.type === 'shield' && dxAbs < 1.3 && starReach(ent.mesh.children[0].position.y+ent.mesh.position.y,playerY,isSliding,giantTimer>0)) {
                                ent.hit = true;
                                runJournal.power++;hasShield = true;
                                sfx.playPowerup();
                                spawnParticles(ent.mesh.position, 0x34d399, 12, 8);
                                releaseEntity(ent);
                                entities.splice(i, 1);
                                continue;
                            } else if (ent.type === 'giant' && dxAbs < 1.3 && starReach(ent.mesh.children[0].position.y+ent.mesh.position.y,playerY,isSliding,giantTimer>0)) {
                                ent.hit = true;
                                runJournal.power++;giantTimer = GIANT_DURATION;
                                sfx.playPowerup();
                                spawnParticles(ent.mesh.position, 0xf97316, 14, 9);
                                releaseEntity(ent);
                                entities.splice(i, 1);
                                continue;
                            } else if (ent.type === 'slow' && dxAbs < 1.3 && starReach(ent.mesh.children[0].position.y+ent.mesh.position.y,playerY,isSliding,giantTimer>0)) {
                                ent.hit = true;
                                runJournal.power++;slowTimer = SLOW_DURATION;
                                sfx.playPowerup();
                                spawnParticles(ent.mesh.position, 0x38bdf8, 14, 9);
                                releaseEntity(ent);
                                entities.splice(i, 1);
                                continue;
                            } else if (ent.type === 'double' && dxAbs < 1.3 && starReach(ent.mesh.children[0].position.y+ent.mesh.position.y,playerY,isSliding,giantTimer>0)) {
                                ent.hit = true;
                                runJournal.power++;doubleTimer = DOUBLE_DURATION;
                                sfx.playPowerup();
                                spawnParticles(ent.mesh.position, 0xfacc15, 14, 9);
                                releaseEntity(ent);
                                entities.splice(i, 1);
                                continue;
                            } else if (ent.type === 'stompBox' && dxAbs<1.05 && playerY<.92 && playerY+(isSliding?1:2.2)>0) {
                                ent.hit=true;
                                if(stompContact25(playerY,priorFeet25,priorVY25,priorGround25,stompTimer)||giantTimer>0||boostTimer>0||feverTimer>0){score+=100*scoreMult;awardCoins(3);sfx.playSmash();spawnParticles(ent.mesh.position.clone().add(new THREE.Vector3(0,.7,0)),0xf4cf6b,16,8);releaseEntity(ent);entities.splice(i,1);continue;}
                                if(invulnTimer<=0){if(consumeGuard()){invulnTimer=1.2;sfx.playShieldBreak();releaseEntity(ent);entities.splice(i,1);continue;}else triggerGameOver();}
                            } else if (ent.type === 'pendulum' && pendulumContact(ent,player.position.x,playerY,isSliding)) {
                                ent.hit=true;if(giantTimer>0||boostTimer>0||feverTimer>0){score+=50*scoreMult;sfx.playSmash();releaseEntity(ent);entities.splice(i,1);continue;}
                                if(invulnTimer<=0){if(consumeGuard()){invulnTimer=1.2;sfx.playShieldBreak();}else triggerGameOver();}
                            } else if (ent.type === 'jumpPad' && dxAbs < 1.25 && rocketTimer<=0 && !flightLanding && padContact25(playerY,playerVY,isGrounded)) {
                                ent.hit = true;
                                isGrounded = false;
                                playerVY = SUPER_JUMP_VELOCITY;
                                // Spawn the reward arc from actual takeoff position, not a fixed unreachable height.
                                for(const t of [.24,.41,.58,.75]){const y=playerY+SUPER_JUMP_VELOCITY*t+GRAVITY*t*t/2+1.0;const bonus=spawnStarLine(ent.lane,-currentSpeed*t,1,y,2)[0];bonus.arcTime=t;}
                                sfx.playSuperJump();
                                spawnParticles(ent.mesh.position, 0x22c55e, 14, 9);
                            } else if (ent.type === 'boostPad' && dxAbs < 1.25 && rocketTimer<=0 && !flightLanding && padContact25(playerY,playerVY,isGrounded)) {
                                ent.hit = true;
                                boostTimer = BOOST_DURATION;
                                sfx.playBoost();
                                spawnParticles(ent.mesh.position, 0x06b6d4, 16, 10);
                            } else if (ent.type === 'swapGate' && dxAbs < 1.25 && rocketTimer<=0 && !flightLanding && playerY<3.4) {
                                ent.hit = true;
                                reverseTimer = REVERSE_DURATION;
                                sfx.playSwap();
                                shakeIntensity = 0.35;
                                spawnParticles(ent.mesh.position, 0xa855f7, 18, 10);
                                releaseEntity(ent);
                                entities.splice(i, 1);
                                continue;
                            } else if (ent.type === 'crackedTile' && dxAbs < 1.05 && playerY < 0.25 && ent.falling) {
                                if (giantTimer <= 0 && boostTimer <= 0 && feverTimer <= 0 && invulnTimer <= 0) {
                                    ent.hit = true;
                                    if (consumeGuard()) {
                                        invulnTimer = 1.2;
                                        isGrounded = false;
                                        playerVY = JUMP_VELOCITY * 0.9;
                                        sfx.playShieldBreak();
                                        spawnParticles(player.position.clone().add(new THREE.Vector3(0, 1.0, 0)), 0x34d399, 16, 9);
                                    } else {
                                        triggerGameOver();
                                    }
                                }
                            } else if (['wall','low','high','moving','chariot'].includes(ent.type) && solidContact25(ent,dxAbs,playerY,isSliding,giantTimer>0)) {
                                if(ent.sideRow30)sideFault30=true;
                                if (giantTimer > 0 || boostTimer > 0 || feverTimer > 0 || invulnTimer > 0) {
                                    ent.hit = true;
                                    if (giantTimer > 0 || boostTimer > 0 || feverTimer > 0) {
                                        score += 50 * scoreMult;
                                        shakeIntensity = Math.max(shakeIntensity, 0.35);
                                        sfx.playSmash();
                                        spawnParticles(ent.mesh.position, giantTimer > 0 ? 0xf97316 : 0x22d3ee, 14, 11);
                                        releaseEntity(ent);
                                        entities.splice(i, 1);
                                        continue;
                                    }
                                } else {
                                    {
                                        ent.hit = true;
                                        if (consumeGuard()) {
                                            invulnTimer = 1.2;
                                            shakeIntensity = 0.45;
                                            sfx.playShieldBreak();
                                            spawnParticles(player.position.clone().add(new THREE.Vector3(0, 1.1, 0)), 0x34d399, 18, 10);
                                            releaseEntity(ent);
                                            entities.splice(i, 1);
                                            continue;
                                        } else {
                                            triggerGameOver();
                                        }
                                    }
                                }
                            }
                        }

                        if(gameState!=='PLAYING')break;
                        perfectPass26(ent,oldZ,ent.mesh.position.z-player.position.z,dxAbs,zHit);
                        // 화면 뒤로 지나간 엔티티 제거
                        if (ent.mesh.position.z > 18 || (ent.type!=='crackedTile' && ent.mesh.position.y < -18)) {
                            releaseEntity(ent);
                            entities.splice(i, 1);
                        }
                    }

                    if(gameState==='PLAYING'){if(runMode.id==='ghost'&&runTrace.length<3600&&modeClock>=runTrace[runTrace.length-1][0]+.2){runTrace.push([Math.round(modeClock*1000)/1000,Math.round(player.position.x*1000)/1000,Math.round(playerY*1000)/1000,Math.round(distance*10)/10,isSliding?2:isGrounded?0:1]);}const goal=WORLDS[activeWorld].goal||3000;if((runMode.time&&modeClock+1e-6>=runMode.time)||(runMode.id==='tour'&&distance>=goal)){modeCompleted=true;triggerGameOver();}}
                    hudDebt+=dt;if(hudDebt>=.1){hudDebt%=.1;updateHUD();}
                
            }
            let visualPace=INITIAL_SPEED;
            let lastTime = performance.now();

            const perfFrames=new Float32Array(180);let perfCount=0,perfIndex=0,perfElapsed=0,renderCPU=0,perfState18=null,contextLost18=false;
            const qa=$('qa-panel');const style24Fps=$('qa-toggle');style24Fps.hidden=true;qa.hidden=true;
            function style24FpsSync(){const visible=gameState==='PLAYING'&&!paused17&&!document.hidden&&!contextLost18;if(style24Fps.hidden===visible)style24Fps.hidden=!visible;if(!visible&&!qa.hidden)qa.hidden=true;}
            function toggleQA(){if(gameState==='PLAYING'&&!paused17&&!document.hidden&&!contextLost18){qa.hidden=!qa.hidden;qa.title='주행 시드 '+rankSeed23+' · 랭킹 적격 '+(!rankLag23);}else qa.hidden=true;}$('qa-toggle').onclick=toggleQA;window.addEventListener('keydown',e=>{if(e.code==='F2'){e.preventDefault();toggleQA();}if(e.code==='F3'){e.preventDefault();setQuality20(quality20==='auto'?'high':quality20==='high'?'low':'auto');}});
            // Adaptive resolution: only sustained frame-time changes trigger a step.
            const QUALITY_KEY20='run_style_graphics_v1';let quality20='auto',autoDpr20=1,qualityTime20=0,qualityFrames20=0,qualitySlow20=0,qualityFast20=0;
            try{const v=localStorage.getItem(QUALITY_KEY20);if(['auto','high','low'].includes(v))quality20=v;}catch(e){}
            function dprLimit20(mode,device,small){return mode==='low'?Math.min(device,1):mode==='high'?Math.min(device,2):Math.min(device,small?1.5:2);}
            function autoStep20(current,limit,avg,slow,fast){if(avg>21&&slow>=2)return Math.max(.75,Math.round((current-.25)*100)/100);if(avg<17.2&&fast>=5)return Math.min(limit,Math.round((current+.25)*100)/100);return current;}
            function qualityLimit20(){return dprLimit20(quality20,window.devicePixelRatio||1,Math.min(innerWidth,innerHeight)<700);}
            function applyDpr20(value){value=Math.max(.75,value);if(Math.abs(renderer.getPixelRatio()-value)<.001)return;renderer.setPixelRatio(value);renderer.setSize(innerWidth,innerHeight);}
            function resetQualitySample20(){qualityTime20=qualityFrames20=qualitySlow20=qualityFast20=0;}
            function setQuality20(mode,store=true){quality20=['auto','high','low'].includes(mode)?mode:'auto';autoDpr20=qualityLimit20();resetQualitySample20();applyDpr20(autoDpr20);for(const id of ['quality-help','quality-pause'])$(id).value=quality20;/* 그래픽 설정은 다음 정식 저장 시 반영. */}
            function observeQuality20(raw){if(quality20!=='auto'||gameState!=='PLAYING'||paused17||raw<=0||raw>.2)return;qualityTime20+=raw;qualityFrames20++;if(qualityTime20<1.5)return;const avg=qualityTime20*1000/qualityFrames20;qualityTime20=qualityFrames20=0;qualitySlow20=avg>21?qualitySlow20+1:0;qualityFast20=avg<17.2?qualityFast20+1:0;const next=autoStep20(autoDpr20,qualityLimit20(),avg,qualitySlow20,qualityFast20);if(next!==autoDpr20){autoDpr20=next;applyDpr20(next);resetQualitySample20();}}
            for(const id of ['quality-help','quality-pause'])$(id).addEventListener('change',e=>setQuality20(e.target.value));setQuality20(quality20,false);
            let lastThumb20=-1,staticJournal20=false;
            const studioBg14=new THREE.Color(0x405968);
            function drawFrame(dt){syncTrack();syncScenery();fxMat.uniforms.uTime.value=fxClock;fxMat.uniforms.uPixel.value=renderer.getPixelRatio();camera.updateProjectionMatrix();const begin=performance.now();const shopBg=scene.background,shopFog=scene.fog;if(gameState==='SHOP'){scene.background=studioBg14;scene.fog=null;}try{renderer.render(scene,camera);}finally{if(gameState==='SHOP'){scene.background=shopBg;scene.fog=shopFog;}}renderCPU=performance.now()-begin;
                if(!qa.hidden&&perfElapsed>=.5){const a=Array.from(perfFrames.subarray(0,perfCount)).sort((x,y)=>x-y);const avg=a.reduce((x,y)=>x+y,0)/Math.max(1,a.length);const tail=a.slice(Math.floor(a.length*.99));const low=tail.reduce((x,y)=>x+y,0)/Math.max(1,tail.length);const i=renderer.info;qa.textContent=['RUN & STYLE 0.1.37 · MOBILE / GPU QA',`State ${gameState} | samples ${perfCount}`,`W${activeWorld+1} | scenery batches ${(worldBatches.get(activeWorld)||[]).length} | cached worlds ${worldBatches.size}`,`FPS ${ (1000/Math.max(avg,.01)).toFixed(1)}  |  1% low ${(1000/Math.max(low,.01)).toFixed(1)}`,`P95 ${(a[Math.floor((a.length-1)*.95)]||0).toFixed(1)} ms  |  CPU submit ${renderCPU.toFixed(1)} ms`,`Draw calls ${i.render.calls}  |  Triangles ${i.render.triangles}`,`GPU geometries ${i.memory.geometries}  |  textures ${i.memory.textures}`,`Track batches ${trackBatches.length}  |  bones ${bones.length} | asset rig`,`Entities ${entities.length}  |  star reuse ${starReused}/${starCreated+starReused}`,`FX slots ${FX_CAP}  |  emitted ${fxEmitted}`,`Roof ${platforms.length} | reuse ${platformReused}/${platformCreated+platformReused} | height ${supportY.toFixed(2)}`,`Roof run ${roofDistance.toFixed(1)}m | Gimmicks ${gimmickCount} | Sim 120 Hz | DPR ${renderer.getPixelRatio().toFixed(2)}`,`Power R ${rocketTimer.toFixed(1)} | B ${boardTimer.toFixed(1)} | G+ ${extraGoldCoins+Math.floor(extraGoldDistance/10)}`,`Routes ${routeAudit.accepted} | Rejected ${routeAudit.rejected} | Fallback ${routeAudit.fallback} | Tier ${currentPhase}/9`].join('\n');perfElapsed=0;}}
            document.addEventListener('visibilitychange',()=>{lastTime=performance.now();simDebt=0;resetTouch20();perfCount=0;perfIndex=0;});
            function animate(now) {
                requestAnimationFrame(animate);
                style24FpsSync();
                const raw=Math.max(0,(now-lastTime)/1000);const dt=Math.min(raw,.1);lastTime=now;
                if(document.hidden||contextLost18)return;
                if(perfState18!==gameState){perfState18=gameState;perfCount=perfIndex=perfElapsed=0;resetQualitySample20();staticJournal20=false;}
                if(paused17){simDebt=0;resetQualitySample20();return;}
                observeQuality20(raw);fxClock+=dt;perfFrames[perfIndex]=raw*1000;perfIndex=(perfIndex+1)%perfFrames.length;perfCount=Math.min(perfCount+1,perfFrames.length);perfElapsed+=dt;

                if(gameState==='JOURNAL'){if(!staticJournal20){drawFrame(dt);staticJournal20=true;}return;}
                if(gameState==='SHOP'){
                    shopElapsed+=dt;const pace=previewPose==='sprint'?46:24;runAnimTime+=dt*(previewPose==='run'||previewPose==='sprint'?pace*.42:3);
                    const cycle=shopElapsed%1.5;let mode=previewPose==='sprint'?'run':previewPose;playerY=0;
                    if(previewPose==='jump'||previewPose==='fall'){const t=previewPose==='fall'?Math.min(.71,.36+cycle*.48):cycle;playerY=Math.max(0,JUMP_VELOCITY*t+GRAVITY*t*t/2);mode=playerY>0?(t<JUMP_VELOCITY/-GRAVITY?'jump':'fall'):'land';landingTimer=Math.max(0,.22-(t-.71));}
                    if(previewPose==='land'){landingTimer=.22*(1-(shopElapsed%.65)/.65);if(Math.floor(shopElapsed/.65)!==Math.floor(Math.max(0,shopElapsed-dt)/.65))avatars[activeGender].motion13=null;}
                    player.position.y=playerY;poseRig(dt,mode,pace);const portrait=innerWidth<=650&&innerHeight>innerWidth;camera.fov=42;camera.updateProjectionMatrix();const zone=previewBounds||$('preview-zone').getBoundingClientRect();const available=Math.max(.22,Math.min(zone.height/innerHeight,zone.width/innerWidth*camera.aspect));const radius=Math.max(4.1,3.65/available)/previewZoom;
                    camera.position.set(Math.sin(previewAngle)*radius,2.65,Math.cos(previewAngle)*radius);camera.lookAt(0,1.18+playerY*.45,0);
                    const visibleZone=previewBounds||$('preview-zone').getBoundingClientRect();const cx=(visibleZone.left+visibleZone.width/2)/innerWidth,cy=(visibleZone.top+visibleZone.height/2)/innerHeight;const vf=2*radius*Math.tan(42*Math.PI/360);camera.translateX((.5-cx)*vf*camera.aspect);camera.translateY((cy-.5)*vf);if(now-lastThumb20>=100){renderNextThumb();lastThumb20=now;}drawFrame(dt);return;
                }
                if (gameState === 'START') {
                    // 시작 화면에서도 배경 네온 트랙이 천천히 흐르도록 연출
                    const idleDz = 10 * dt;
                    for (let i = 0; i < trackSegments.length; i++) {
                        trackSegments[i].position.z += idleDz;
                        if (trackSegments[i].position.z > 24) {
                            trackSegments[i].position.z -= TRACK_SEGMENT_LENGTH * TRACK_SEGMENT_COUNT;
                        }
                    }
                    runAnimTime += dt * 4;
                    player.position.y = 0;poseRig(dt,'idle');frameHome17();
                    sunRing.rotation.z += dt * 0.25;
                    drawFrame(dt);
                    return;
                }

                if(gameState==='PLAYING'){
                    rankWall23+=raw;if(raw>.25||rankWall23-modeClock>.8&&modeClock>3)rankLag23=true;simDebt+=dt;let steps=0;
                    while(simDebt+1e-9>=SIM_STEP&&steps<12&&gameState==='PLAYING'){simDebt-=SIM_STEP;simulate(SIM_STEP);steps++;}
                    if(gameState!=='PLAYING')simDebt=0;
                }

                if(gameState==='PLAYING')poseRig(dt,rocketTimer>0?'flight':isSliding?'slide':!isGrounded?(playerVY>0?'jump':'fall'):boardTimer>0?'board':landingTimer>0?'land':'run',visualPace,targetX-player.position.x);
                updateGhost(dt);syncPowerVisuals(dt);syncPet23(dt);
                if(gameState==='GAMEOVER')poseRig(dt,modeCompleted?'idle':'crash');
                // 카메라 팔로우 & 쉐이크 & 다이나믹 뱅킹(틸트)
                let camX = player.position.x * 0.55;
                const camTarget=gameState==='PLAYING'?surfaceAt(player.position.x,0,playerY+.06).y:0;cameraElevation+=(camTarget-cameraElevation)*(1-Math.exp(-dt*5));
                let camY = 5.2 + cameraElevation*.82+Math.max(0,playerY-cameraElevation)*(rocketTimer>0||flightLanding?.72:.35);
                const camZ = 8.5;

                // Keep the horizon stable; only player-driven lane banking remains.
                const laneBank=gameState==='PLAYING'?Math.max(-.045,Math.min(.045,(player.position.x-targetX)*.018)):0;
                cameraTilt+=(laneBank-cameraTilt)*(1-Math.exp(-dt*8));

                if (shakeIntensity > 0) {
                    camX += Math.sin(fxClock*47)*shakeIntensity*.20;
                    camY += Math.sin(fxClock*59)*shakeIntensity*.14;
                    shakeIntensity = Math.max(0, shakeIntensity - dt * 2.4);
                }

                const frame32=sideFrame32(sideBlend30,camX,camY,1.6+cameraElevation*.72+Math.max(0,playerY-cameraElevation)*(rocketTimer>0||flightLanding?.60:.25),camera.fov,camera.aspect,cameraElevation,player.position.x,playerY,player.scale.y);
                sideView30=frame32.t>.06;
                camera.position.set(frame32.x,frame32.y,frame32.z);
                // lookAt solves the upright world-space orientation. Never overwrite an
                // Euler component: near a 90-degree yaw that component carries horizon alignment.
                camera.up.set(0,1,0);
                camera.lookAt(frame32.tx,frame32.ty,frame32.tz);
                const bank34=cameraTilt*(1-frame32.t);
                if(Math.abs(bank34)>1e-7)camera.rotateZ(bank34);

                sunRing.rotation.z += dt * 0.25;
                drawFrame(dt);
            }

            let journalTab='daily',journalReturn='START',journalFocus=null,journalNotice='',journalRenderedDay='';
            const jEl=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!==undefined)e.textContent=txt;return e;};
            function emblem(path){const e=jEl('span','ch-emblem');e.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+path+'"/></svg>';return e;}
            function jbar(value,goal){const el=jEl('div','ch-progress'),fill=jEl('i');fill.style.width=Math.min(100,value/goal*100)+'%';el.setAttribute('role','progressbar');el.setAttribute('aria-valuemin','0');el.setAttribute('aria-valuemax',String(goal));el.setAttribute('aria-valuenow',String(Math.min(value,goal)));el.append(fill);return el;}
            function readyJournal(){const j=profile.journal;rollJournal(j);return dailyTasks(j.day).filter(t=>!j.dailyClaimed.includes(t.id)&&journalValue(profile,t,true)>=t.goal).length+ACHIEVEMENTS.filter(t=>!j.ach.includes(t.id)&&journalValue(profile,t)>=t.goal).length;}
            function syncJournalMenu(){const n=readyJournal();for(const id of ['ch-ready-menu','ch-ready-go']){const e=$(id);e.hidden=n===0;e.textContent=n;}const title=$('menu-title');title.hidden=!profile.journal.title;title.textContent=profile.journal.title?'✦ '+profile.journal.title:'';}
            function claimFromUI(kind,id){const day=journalDay(),changed=rollJournal(profile.journal,day);if(kind==='daily'&&(changed||journalRenderedDay!==profile.journal.day)){saveProfile();journalNotice='새로운 일일 도전이 열렸어요.';renderJournal();return;}const backup=JSON.stringify(profile);if(!journalClaim(profile,kind,id,day))return;if(!saveProfile()){profile=normalizeProfile(JSON.parse(backup));refreshWallet();journalNotice='저장 실패: 보상 수령을 취소했어요.';}else{journalNotice='보상 수령 완료!';sfx.unlock();sfx.playPowerup();}syncJournalMenu();renderJournal();}
            function renderJournal(){if(gameState!=='JOURNAL')return;rollJournal(profile.journal);$('ch-gold').textContent=profile.gold.toLocaleString();$('ch-note').textContent=journalNotice;for(const b of document.querySelectorAll('.ch-tabs button'))b.setAttribute('aria-selected',String(b.dataset.tab===journalTab));const root=$('ch-content'),summary=$('ch-summary');root.replaceChildren();summary.replaceChildren();const j=profile.journal;journalRenderedDay=j.day;
              if(journalTab==='collection'){const owned=profile.owned.filter(id=>byId.has(id)).length;summary.append(jEl('strong','',owned+' / '+catalog.length+' 수집'),jEl('span','','3D 상품 보기'));root.append(jbar(owned,catalog.length));const grid=jEl('div','ch-collection');for(const [kind,name,path] of categories){const all=catalog.filter(c=>c.kind===kind),n=all.filter(c=>profile.owned.includes(c.id)).length,b=jEl('button');b.append(emblem(path),jEl('strong','',name),jbar(n,all.length),jEl('small','',n+' / '+all.length));b.onclick=()=>{closeJournal();openShop();shopKind=kind;previewId=outfit()[kind];renderShop();};grid.append(b);}root.append(grid);
                const titles=jEl('div','ch-title-row'),select=jEl('select');titles.append(jEl('strong','','대표 칭호'));const none=jEl('option','','칭호 없음');none.value='';select.append(none);for(const a of ACHIEVEMENTS.filter(a=>a.title&&j.ach.includes(a.id))){const o=jEl('option','',a.title);o.value=a.title;select.append(o);}select.value=j.title;select.setAttribute('aria-label','대표 칭호');select.onchange=()=>{const old=j.title;j.title=select.value;if(!saveProfile()){j.title=old;select.value=old;journalNotice='칭호 저장 실패';}else journalNotice='대표 칭호 변경 완료';syncJournalMenu();renderJournal();};titles.append(select);root.append(titles);return;}
              const daily=journalTab==='daily',list=daily?dailyTasks(j.day):ACHIEVEMENTS,claimed=daily?j.dailyClaimed:j.ach;summary.append(jEl('strong','',claimed.length+' / '+list.length+' 수령'),jEl('span','',daily?j.day+' · 한국시간 00시 갱신':'누적 기록 · 업적 보상'));
              for(const t of list){const value=journalValue(profile,t,daily),done=claimed.includes(t.id),ready=value>=t.goal,card=jEl('article','ch-card'),info=jEl('div','ch-info');const unit=['distance','roof','best'].includes(t.key)?'m':'회';const metric=t.key==='coins'?'개':t.key==='owned'?'종':t.key==='world'?'개':unit;info.append(jEl('strong','',t.name),jEl('small','',Math.min(value,t.goal).toLocaleString()+' / '+t.goal.toLocaleString()+metric),jbar(value,t.goal),jEl('small','ch-reward','+'+t.gold+' G'+(t.item?' · 전용 스카프':'')+(t.title?' · 칭호':'')));const b=jEl('button','ch-action',done?'수령 완료':ready?'받기':'진행 중');b.disabled=done||!ready;b.onclick=()=>claimFromUI(daily?'daily':'ach',t.id);card.append(emblem(JOURNAL_ICONS[t.key]||JOURNAL_ICONS.best),info,b);root.append(card);}
            }
            function openJournal(){if(!['START','GAMEOVER'].includes(gameState))return;journalReturn=gameState;journalFocus=document.activeElement;gameState='JOURNAL';elStart.classList.add('hidden');elGameOver.classList.add('hidden');$('challenge-hub').hidden=false;journalTab='daily';journalNotice='';renderJournal();$('ch-close').focus();}
            function closeJournal(){if(gameState!=='JOURNAL')return;gameState=journalReturn;$('challenge-hub').hidden=true;(gameState==='START'?elStart:elGameOver).classList.remove('hidden');syncJournalMenu();journalFocus?.focus();}
            $('menu-challenge').onclick=$('go-challenge').onclick=openJournal;$('ch-close').onclick=closeJournal;for(const b of document.querySelectorAll('.ch-tabs button'))b.onclick=()=>{journalTab=b.dataset.tab;journalNotice='';renderJournal();$('ch-content').scrollTop=0;};
            window.addEventListener('keydown',e=>{if(e.code==='Escape'&&gameState==='SHOP'){e.preventDefault();closeShop();}else if(gameState==='JOURNAL'&&e.code==='Escape'){e.preventDefault();closeJournal();}});document.addEventListener('visibilitychange',()=>{if(!document.hidden){syncJournalMenu();if(gameState==='JOURNAL')renderJournal();}});
            syncJournalMenu();
             // YARU 11.7: accessible sheets and a fixed home camera, independent of simulation.
             let paused17=false,homeBounds17=null;
             function setPaused17(on){if(gameState!=='PLAYING')return;paused17=Boolean(on);style24FpsSync();perfCount=perfIndex=perfElapsed=0;$('pause-screen').hidden=!paused17;$('pause-btn').setAttribute('aria-pressed',String(paused17));elHud.inert=paused17;simDebt=0;lastTime=performance.now();resetTouch20();if(paused17)$('pause-resume').focus();else $('pause-btn').blur();}
             function showSheet17(id,on){if(gameState!=='START')return;const sheet=$(id+'-sheet');sheet.hidden=!on;for(const el of elStart.querySelectorAll('.home-top,.home-main,.home-nav'))el.inert=on;$(id+'-open').setAttribute('aria-expanded',String(on));if(on)$(id+'-close').focus();else $(id+'-open').focus();}
             $('mode-open').onclick=()=>showSheet17('mode',true);$('mode-close').onclick=$('mode-confirm').onclick=()=>showSheet17('mode',false);
             $('help-open').onclick=()=>showSheet17('help',true);$('help-close').onclick=()=>showSheet17('help',false);
             $('help-practice').onclick=()=>{showSheet17('help',false);profile.modes.selected='practice';saveProfile();renderWorldPicker();showSheet17('mode',true);};
             for(const id of ['mode','help'])$(id+'-sheet').addEventListener('click',e=>{if(e.target===$(id+'-sheet'))showSheet17(id,false);});
             $('pause-btn').onclick=()=>setPaused17(true);$('pause-close').onclick=$('pause-resume').onclick=()=>setPaused17(false);$('pause-finish').onclick=()=>{setPaused17(false);triggerGameOver(true);};
             window.addEventListener('keydown',e=>{if(e.code==='Escape'&&gameState==='START'){for(const id of ['mode','help'])if(!$(id+'-sheet').hidden){e.preventDefault();showSheet17(id,false);}}});
             document.addEventListener('visibilitychange',()=>{if(document.hidden&&gameState==='PLAYING')setPaused17(true);});
              canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();contextLost18=true;simDebt=0;if(gameState==='PLAYING')setPaused17(true);showFatalError('그래픽 장치 연결이 끊겼습니다. 복구되면 일시정지 상태에서 다시 시작할 수 있습니다.');});
              canvas.addEventListener('webglcontextrestored',()=>{contextLost18=false;staticJournal20=false;lastTime=performance.now();simDebt=0;perfCount=perfIndex=perfElapsed=0;thumbCache.clear();thumbTarget?.dispose();thumbTarget=null;lastTrackSync18=lastScenerySync18=null;errorFallback.classList.add('hidden');if(gameState==='SHOP')renderShop();});
             const navPaths17={shop:categories[2][2],journal:JOURNAL_ICONS.best,help:JOURNAL_ICONS.jumps};for(const el of document.querySelectorAll('[data-nav]')){el.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+navPaths17[el.dataset.nav]+'"/></svg>';}
             function frameHome17(){const zone=$('home-avatar').getBoundingClientRect();homeBounds17=zone;if(!zone.width||!zone.height)return;player.rotation.y=Math.PI;camera.fov=40;camera.updateProjectionMatrix();const vfGoal=Math.max(3.2/Math.max(.15,zone.height/innerHeight),1.65/(Math.max(.12,zone.width/innerWidth)*camera.aspect));const radius=Math.max(4.4,vfGoal/(2*Math.tan(40*Math.PI/360)));camera.position.set(.55,1.62,radius);camera.lookAt(0,1.27,0);const vf=2*radius*Math.tan(40*Math.PI/360);const cx=(zone.left+zone.width*.5)/innerWidth,cy=(zone.top+zone.height*.46)/innerHeight;camera.translateX((.5-cx)*vf*camera.aspect);camera.translateY((cy-.5)*vf);}
             window.addEventListener('resize',()=>{homeBounds17=null;staticJournal20=false;autoDpr20=Math.min(autoDpr20,qualityLimit20());if(quality20!=='auto')autoDpr20=qualityLimit20();applyDpr20(autoDpr20);resetQualitySample20();});
             // 초기 트랙 즉시 생성 후 렌더링 루프 시작
            initTrack();selectedWorld=profile.modes.selected==='daily'?0:profile.world;setWorldArt(selectedWorld);renderWorldPicker();

             // YARU 14: beta leaderboard / explicit account backup. No claim of server verified play.
             const rank21={api:null,auth:null,db:null,uid:null,nickname:'',pending:[],committed:[],busy:null,epoch:0,viewSeq:0,ready:false};
             const rankBoards21=()=>[['overall','종합 · 최대 거리'],...WORLDS.map((w,i)=>['world_w'+(i+1),'W'+(i+1)+' · '+w.name]),['hardcore','하드코어 · 거리'],['timeattack','타임어택 · 점수'],['goldrush','골드 러쉬 · 골드 점수'],['daily_'+journalDay(),'오늘의 도전 · 점수']];
             function rankStatus21(t){$('rank-status').textContent=t;}
             function rankRef21(board,uid=rank21.uid){return rank21.api.doc(rank21.db,'runStyleRankings',board,'players',uid);}
             function rankBackupRef21(){return rank21.api.doc(rank21.db,'users',rank21.uid,'saves','runstyle-profile-v1');}
             function rankQueueKey21(uid){return 'runstyle_rank_queue_v1:'+uid;}
             function rankPersist21(batch){if(rank21.uid)localStorage.setItem(rankQueueKey21(rank21.uid),JSON.stringify(batch));}
             // Master QA: validate persistent queue against the current Firestore wire contract.
             function rankEntry22(e){
                if(!e||typeof e!=='object')return null;
                const {board,rankKey,distance,score,gold,world,mode,elapsedMs,gender,skin,title,version}=e;
                const int=(n,min,max)=>Number.isSafeInteger(n)&&n>=min&&n<=max;
                if(typeof board!=='string'||!int(rankKey,1,1000000000)||!int(distance,1,10000000)||!int(score,0,1000000000)||!int(gold,0,1000000000)||!int(world,1,8)||!int(elapsedMs,1,86400000)||distance*1000>elapsedMs*38+1000||!['male','female'].includes(gender)||typeof skin!=='string'||skin.length>64||typeof title!=='string'||title.length>32||version!=='0.1.21')return null;
                const valid=(mode==='endless'&&(board==='overall'||board==='world_w'+world)&&rankKey===distance)||(mode==='hard'&&board==='hardcore'&&rankKey===distance)||(mode==='time'&&board==='timeattack'&&elapsedMs<=180100&&rankKey===score)||(mode==='gold'&&board==='goldrush'&&rankKey===gold)||(mode==='daily'&&/^daily_[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(board)&&world===1&&rankKey===score);
                return valid?{board,rankKey,distance,score,gold,world,mode,elapsedMs,gender,skin,title,version}:null;
             }
             function rankClean22(raw){const out=new Map();for(const item of Array.isArray(raw)?raw:[]){const e=rankEntry22(item);if(e&&(!out.has(e.board)||out.get(e.board).rankKey<e.rankKey))out.set(e.board,e);}return [...out.values()];}
             function rankActive22(uid,epoch){return rank21.ready&&rank21.uid===uid&&rank21.epoch===epoch&&rank21.auth?.currentUser?.uid===uid;}
             function rankResult21(r,result,elapsed,completed){if(!rank21.ready||!rank21.uid||!rank21.nickname||r.rankUid!==rank21.uid)return;const m=r.id,world=r.world+1;if(r.rankEligible!==true||r.pet&&r.pet!=='none'||m==='time'&&!completed||!['endless','hard','time','gold','daily'].includes(m)||result.distance<100||(m==='daily'&&r.key!=='daily:'+journalDay()))return;
                const boards=m==='endless'?['overall','world_w'+world]:[({hard:'hardcore',time:'timeattack',gold:'goldrush',daily:'daily_'+journalDay()})[m]];
                const v=m==='endless'||m==='hard'?result.distance:m==='gold'?result.gold:result.score;
                const added=boards.map(board=>rankEntry22({board,rankKey:v,distance:result.distance,score:result.score,gold:result.gold,world,mode:m,elapsedMs:Math.max(1,Math.ceil(elapsed*1000)),gender:profile.gender,skin:outfit().skin,title:profile.journal.title||'',version:'0.1.21'})).filter(Boolean);
                if(!added.length)return;for(const {board,...fields} of added)if(!board.startsWith('world_')&&window.bb.rank(['runStyleRankings',board,'players'],fields))queueMicrotask(()=>window.bb.sync());
             }
             async function rankFlush21(reason){
                if(!['auto','manual','home'].includes(reason)||!saveBusyRS||pageAwayRS||!rank21.ready||!rank21.uid||!rank21.nickname||!navigator.onLine)return;
                const uid=rank21.uid,epoch=rank21.epoch,a=rank21.api,nickname=rank21.nickname;
                if(rank21.busy?.epoch===epoch)return;
                const job={epoch,again:false};rank21.busy=job;let failure='';
                try{for(const entry of [...rank21.committed]){
                    if(pageAwayRS||!rankActive22(uid,epoch))break;
                    const {board,...fields}=entry;
                    try{await a.runTransaction(rank21.db,async tx=>{if(pageAwayRS||!rankActive22(uid,epoch))throw Error('account changed');const ref=rankRef21(board,uid),snap=await tx.get(ref);if(pageAwayRS||!rankActive22(uid,epoch))throw Error('account changed');if(snap.exists()&&snap.data().rankKey>=entry.rankKey)return;tx.set(ref,{...fields,nickname,updatedAt:a.serverTimestamp()});});}
                    catch(e){if(!rankActive22(uid,epoch))break;failure=e.code||e.message||'연결 오류';continue;}
                    if(!rankActive22(uid,epoch))break;
                    rank21.committed=rank21.committed.filter(x=>x.board!==board||x.rankKey>entry.rankKey);
                }
                if(rankActive22(uid,epoch))rankStatus21(nickname+(failure?' · 전송 대기 '+rank21.committed.length+' · '+failure:' · 계정 연결됨'+(rank21.committed.length?' · 전송 대기 '+rank21.committed.length:'')));
                }finally{if(rank21.busy===job){rank21.busy=null;}}
             }
             async function rankView21(){const sel=$('rank-board'),prev=sel.value;sel.replaceChildren();for(const [key,label] of rankBoards21()){const opt=document.createElement('option');opt.value=key;opt.textContent=label;sel.append(opt);}if([...sel.options].some(x=>x.value===prev))sel.value=prev;const board=sel.value,epoch=rank21.epoch,seq=++rank21.viewSeq,root=$('rank-list');root.replaceChildren();$('rank-mine').textContent='';if(!rank21.ready)return;try{const a=rank21.api;const col=a.collection(rank21.db,'runStyleRankings',board,'players');const rows=await a.getDocs(a.query(col,a.orderBy('rankKey','desc'),a.orderBy('updatedAt','asc'),a.limit(50)));if(epoch!==rank21.epoch||seq!==rank21.viewSeq||sel.value!==board||$('rank-sheet').hidden)return;let i=0;const unit=/^(overall|world_w|hardcore)/.test(board)?'m':board==='goldrush'?' G점':'점';for(const snap of rows.docs){const d=snap.data(),row=document.createElement('div');row.className='rs-rank-row';const n=document.createElement('strong');n.textContent=['🥇','🥈','🥉'][i]||String(i+1);const who=document.createElement('span');who.textContent=(d.gender==='female'?'♀ ':'♂ ')+String(d.nickname||'')+(d.title?' · '+d.title:'');const v=document.createElement('strong');v.textContent=Number(d.rankKey).toLocaleString()+unit;row.append(n,who,v);root.append(row);i++;}if(!i)root.textContent='아직 등록된 기록이 없어요.';const mine=await a.getDoc(rankRef21(board));if(epoch===rank21.epoch&&seq===rank21.viewSeq&&sel.value===board&&!$('rank-sheet').hidden)$('rank-mine').textContent=mine.exists()?'내 최고 기록 '+mine.data().rankKey.toLocaleString()+unit:'내 기록 없음';}catch(e){if(epoch===rank21.epoch&&seq===rank21.viewSeq&&!$('rank-sheet').hidden){rankStatus21(e.code==='failed-precondition'?'랭킹 색인 준비 중 · 잠시 후 다시 조회해 주세요.':'랭킹을 불러오지 못했어요. 다시 조회해 주세요.');console.warn('Ranking query',e);}}}
             function rankOpen21(){if(gameState!=='START'||!$('mode-sheet').hidden||!$('help-sheet').hidden)return;$('rank-sheet').hidden=false;for(const el of elStart.querySelectorAll('.home-top,.home-main,.home-nav'))el.inert=true;$('rank-close').focus();void rankView21();}
             function rankClose21(){if($('rank-sheet').hidden)return;$('rank-sheet').hidden=true;rank21.viewSeq++;for(const el of elStart.querySelectorAll('.home-top,.home-main,.home-nav'))el.inert=false;$('rank-open').focus();}
             $('rank-open').hidden=true;$('rank-close').onclick=rankClose21;$('rank-board').onchange=rankView21;$('rank-refresh').onclick=rankView21;window.addEventListener('keydown',e=>{if(e.code==='Escape'&&!$('rank-sheet').hidden){e.preventDefault();rankClose21();}});
             $('rank-save').onclick=async()=>{if(!rank21.ready)return rankStatus21('로그인이 필요합니다.');if(!confirm('현재 기기의 진행을 이 계정에 백업할까요? 기존 계정 백업을 교체합니다.'))return;const uid=rank21.uid,epoch=rank21.epoch;try{if(!rankActive22(uid,epoch))return;const payload=JSON.stringify(profile);if(!await checkpointRS('manual')||pageAwayRS||!rankActive22(uid,epoch))return;if(new TextEncoder().encode(payload).length>850000)throw Error('저장 데이터가 너무 큽니다');await rank21.api.setDoc(rankBackupRef21(),{payload,version:1,updatedAt:rank21.api.serverTimestamp()});if(rankActive22(uid,epoch))rankStatus21('계정 백업 완료');}catch(e){if(rankActive22(uid,epoch))rankStatus21('백업 실패 · '+(e.code||e.message));}};
             $('rank-load').onclick=async()=>{if(!rank21.ready)return rankStatus21('로그인이 필요합니다.');if(!confirm('계정 백업으로 현재 기기의 진행을 교체할까요?'))return;const epoch=rank21.epoch;try{const snap=await rank21.api.getDoc(rankBackupRef21());if(epoch!==rank21.epoch||gameState!=='START')return;if(!snap.exists())return rankStatus21('계정 백업이 없습니다.');const next=normalizeProfile(JSON.parse(snap.data().payload));const before=profile;profile=next;if(!saveProfile()){profile=before;throw Error('로컬 저장 실패');}activateAvatar(profile.gender);applyCosmetics();syncGenderUI();selectedWorld=profile.modes.selected==='daily'?0:profile.world;setWorldArt(selectedWorld);renderWorldPicker();rankStatus21('계정 복원 완료 · 다음 정식 저장 시 기기에 반영');}catch(e){if(epoch===rank21.epoch)rankStatus21('복원 실패 · '+(e.code||e.message));}};
             async function rankConnect21(){try{if(location.protocol==='file:'){rankStatus21('로컬 실행 · 온라인 랭킹은 봄봄게임즈에서 이용');return;}const base='https://www.gstatic.com/firebasejs/11.10.0/';const [app,auth,a]=await Promise.all([import(base+'firebase-app.js'),import(base+'firebase-auth.js'),import(base+'firebase-firestore.js')]);const config={apiKey:"AIzaSyCZt_8RUuoGWoZ0oB7wXxGAZIb5M5N_aKw",authDomain:"bombom-games.firebaseapp.com",projectId:"bombom-games",storageBucket:"bombom-games.firebasestorage.app",messagingSenderId:"906260317001",appId:"1:906260317001:web:e289435785ec4ec0c55098"};const instance=app.getApps().length?app.getApp():app.initializeApp(config);rank21.api=a;rank21.auth=auth.getAuth(instance);rank21.db=a.getFirestore(instance);await auth.setPersistence(rank21.auth,auth.browserLocalPersistence);auth.onAuthStateChanged(rank21.auth,async u=>{const epoch=++rank21.epoch;rank21.ready=false;rank21.uid=u?.uid||null;rank21.nickname='';rank21.pending=[];rank21.committed=[];if(!u)return rankStatus21('봄봄게임즈에서 Google 로그인 후 다시 열어 주세요.');try{const snap=await a.getDoc(a.doc(rank21.db,'users',u.uid));if(epoch!==rank21.epoch)return;const nick=snap.data()?.nickname;if(typeof nick!=='string'||!/^[가-힣A-Za-z0-9]{1,8}$/.test(nick))return rankStatus21('봄봄게임즈 공통 닉네임을 먼저 설정해 주세요.');rank21.nickname=nick;try{rank21.committed=rankClean22(JSON.parse(localStorage.getItem(rankQueueKey21(u.uid))||'[]'));}catch(e){rank21.committed=[];}rank21.ready=true;rankStatus21(nick+' · 계정 연결됨');if(!$('rank-sheet').hidden)void rankView21();}catch(e){if(epoch===rank21.epoch)rankStatus21('계정 조회 실패 · '+(e.code||e.message));}});}catch(e){rankStatus21('온라인 연결 실패 · 로컬 게임은 이용 가능');}}
             rank21.uid=window.bb.uid;rank21.nickname='player';rank21.ready=!window.bb.guest;


            const PET23={fox:{name:'불꽃여우',cost:600},rabbit:{name:'천사토끼',cost:900}};
            let petCharge23=0,petRevived23=false,petBoostCount23=0,petRun23='none',rankWall23=0,rankLag23=false,rankSeed23=0,petModel23=null,petShown23='none';
            function petAllowed23(id){return id==='endless'||id==='tour';}
            function petReset23(){petCharge23=0;petRevived23=false;petBoostCount23=0;rankWall23=0;rankLag23=false;petRun23=petAllowed23(runMode.id)?profile.pets.equipped:'none';runMode.pet=petRun23;}
            function petEarn23(n){if(petRun23!=='fox'||runMode.noGuard||boostTimer>0||rocketTimer>0||feverTimer>0)return;petCharge23=Math.min(15,petCharge23+n);if(petCharge23===15){petCharge23=0;boostTimer=3;petBoostCount23++;sfx.playBoost();spawnParticles(player.position.clone().add(new THREE.Vector3(0,.5,0)),0xffad55,18,7);}}
            function petRevive23(){if(petRun23!=='rabbit'||petRevived23||runMode.noGuard)return false;resetSkillStreak26();petRevived23=true;invulnTimer=Math.max(invulnTimer,3);combo=0;comboTimer=0;shakeIntensity=.15;for(const e of entities)if(hazardTypes.has(e.type)&&Math.abs(e.mesh.position.z)<Math.max(5,(e.length||0)/2+2))e.hit=true;isGrounded=false;isSliding=false;isSlideHeld=false;playerVY=JUMP_VELOCITY*.68;sfx.playPowerup();spawnParticles(player.position.clone().add(new THREE.Vector3(0,.8,0)),0xffefd1,20,7);return true;}
            function petBuy23(id){if(!PET23[id]||gameState!=='START')return false;const old={gold:profile.gold,pets:cleanPets23(profile.pets)};if(!profile.pets.owned.includes(id)){if(profile.gold<PET23[id].cost)return false;profile.gold-=PET23[id].cost;profile.pets.owned.push(id);window.bbBuy=true;}profile.pets.equipped=id;if(!saveProfile()){profile.gold=old.gold;profile.pets=old.pets;refreshWallet();return false;}return true;}
            function petUI23(){const p=profile.pets;$('pet-wallet').textContent='보유 골드 '+profile.gold.toLocaleString()+' G';for(const b of $('pet-sheet').querySelectorAll('[data-pet]')){const k=b.dataset.pet,own=p.owned.includes(k);b.textContent=p.equipped===k?'동행 중':own?'동행하기':PET23[k].cost+' G · 영입';b.disabled=p.equipped===k||(!own&&profile.gold<PET23[k].cost);}$('pet-none').disabled=p.equipped==='none';$('pet-open').textContent='🐾 '+(p.equipped==='none'?'펫':PET23[p.equipped].name);}
            function petSheet23(open){if(open&&gameState!=='START')return;$('pet-sheet').hidden=!open;for(const e of elStart.querySelectorAll('.home-top,.home-main,.home-nav'))e.inert=open;if(open){$('pet-status').textContent='';petUI23();$('pet-close').focus();}else $('pet-open').focus();}
            function petRenderHUD23(){const p=$('pet-hud'),g=$('pet-gauge');p.hidden=gameState!=='PLAYING'||petRun23==='none';if(p.hidden)return;g.hidden=petRun23!=='fox';g.value=petCharge23;$('pet-hud-text').textContent=petRun23==='fox'?'🔥 불꽃여우 '+petCharge23+'/15'+(boostTimer>0?' · 질주!':''):'✦ 천사토끼 · '+(petRevived23?'부활 사용':'부활 준비');}
            // Small original 3D companion prototypes. Separate from player collider.
            function makePet23(kind){const root=new THREE.Group(),body=new THREE.Group();root.add(body);const fox=kind==='fox',main=toon(fox?0xf08b47:0xfff4ed),white=toon(0xfff4dd),dark=toon(0x302534),pink=toon(0xf1b4bc),gold=toon(0xffc85c);function oval(parent,mat,x,y,z,sx,sy,sz){const a=new THREE.Mesh(geo('SphereGeometry',1,12,8),mat);a.position.set(x,y,z);a.scale.set(sx,sy,sz);parent.add(a);return a;}oval(body,main,0,.33,.04,.31,.27,.43);oval(body,white,0,.36,-.19,.21,.20,.23);const head=new THREE.Group();head.position.set(0,.55,-.25);body.add(head);oval(head,main,0,0,0,.34,.31,.30);oval(head,white,0,-.07,-.19,.23,.16,.17);oval(head,dark,0,-.04,-.34,.055,.042,.04);for(const sign of [-1,1]){oval(head,dark,sign*.15,.035,-.257,.055,.075,.034);oval(head,white,sign*.15-.016,.062,-.281,.017,.021,.012);const ear=new THREE.Group();ear.position.set(sign*.19,.23,.01);ear.rotation.z=sign*(fox?-.24:-.12);head.add(ear);if(fox){const e=new THREE.Mesh(geo('ConeGeometry',.14,.37,8),main);e.position.y=.14;ear.add(e);const inner=new THREE.Mesh(geo('ConeGeometry',.085,.23,8),pink);inner.position.set(0,.115,-.085);ear.add(inner);}else{oval(ear,main,0,.23,0,.105,.30,.085);oval(ear,pink,0,.24,-.06,.055,.22,.035);}}
            const feet=[];for(const x of [-.19,.19])for(const z of [-.23,.27])feet.push(oval(body,fox?dark:main,x,.10,z,.09,.13,.12));const tail=new THREE.Group();tail.position.set(0,.37,.35);body.add(tail);if(fox){const a=oval(tail,main,0,.1,.19,.17,.19,.33);a.rotation.x=-.35;oval(tail,white,0,.19,.41,.13,.15,.14);}else{oval(tail,white,0,.05,.12,.15,.15,.15);const halo=new THREE.Mesh(geo('TorusGeometry',.24,.035,6,20),gold);halo.rotation.x=Math.PI/2;halo.position.y=.65;head.add(halo);}root.userData={body,feet,tail};root.visible=false;scene.add(root);return root;}
            function syncPet23(dt){const id=gameState==='PLAYING'?petRun23:'none';if(id!==petShown23){if(petModel23)petModel23.visible=false;petShown23=id;petModel23=id==='none'?null:petModels23[id];if(petModel23)petModel23.visible=true;}if(!petModel23)return;const t=modeClock*12;const x=player.position.x+(player.position.x>1.5?-.87:.87);petModel23.position.x+=(x-petModel23.position.x)*Math.min(1,dt*10);const petSurface=surfaceAt(petModel23.position.x,0,playerY+.06).y,playerSurface=surfaceAt(player.position.x,0,playerY+.06).y;const petY=petSurface+Math.max(0,playerY-playerSurface);petModel23.position.y+=(petY+.04+Math.abs(Math.sin(t))*.065-petModel23.position.y)*(1-Math.exp(-dt*18));petModel23.position.z=.55;petModel23.userData.feet.forEach((f,i)=>{f.rotation.x=Math.sin(t+(i%2===Math.floor(i/2)?0:Math.PI))*.65;});petModel23.userData.tail.rotation.y=Math.sin(t*.45)*.30;}
            const petModels23={fox:makePet23('fox'),rabbit:makePet23('rabbit')};
            $('pet-open').onclick=()=>petSheet23(true);$('pet-close').onclick=()=>petSheet23(false);$('pet-sheet').onclick=e=>{if(e.target===$('pet-sheet'))petSheet23(false);};for(const b of $('pet-sheet').querySelectorAll('[data-pet]'))b.onclick=()=>{$('pet-status').textContent=petBuy23(b.dataset.pet)?'동료가 준비됐어요!':'구매 실패 · 골드 또는 저장소를 확인하세요.';petUI23();};$('pet-none').onclick=()=>{const old=profile.pets.equipped;profile.pets.equipped='none';if(!saveProfile()){profile.pets.equipped=old;$('pet-status').textContent='저장 실패';}petUI23();};window.addEventListener('keydown',e=>{if(e.code==='Escape'&&!$('pet-sheet').hidden)petSheet23(false);});petUI23();

            // Save policy: only explicit manual / home / 10-minute foreground checkpoints.
            const SAVE_INTERVAL_RS=600000, saveKeysRS=[saveKey,'temple_runner_best',QUALITY_KEY20];
            let saveBusyRS=false,pageAwayRS=false,homeLeavingRS=false,saveBaselineRS=null,saveDiskRS=null;
            function captureRS(){return [profilePayloadRS(),String(bestScore),quality20];}
            function readDiskRS(){return saveKeysRS.map(k=>localStorage.getItem(k));}
            function sameRS(a,b){return !!a&&!!b&&a.length===b.length&&a.every((v,i)=>v===b[i]);}
            try{saveDiskRS=readDiskRS();saveBaselineRS=captureRS();}catch(e){saveError=true;}
            function dirtyRS(){return !sameRS(captureRS(),saveBaselineRS)||rank21.pending.length>0;}
            function saveStatusRS(message){for(const id of ['rs-save-status','rs-pause-status','rs-result-status']){const e=$(id);if(e)e.textContent=message;}}
            function saveButtonsRS(disabled){for(const id of ['rs-manual','rs-pause-save','rs-portal-home','go-home','rank-save']){const e=$(id);if(e)e.disabled=disabled;}}
            async function checkpointRS(reason){
                if(!['auto','manual','home'].includes(reason)||pageAwayRS||saveBusyRS||(reason==='auto'&&document.hidden))return false;
                if(reason==='auto'&&!dirtyRS()&&!rank21.committed.length)return true;
                saveBusyRS=true;saveButtonsRS(true);saveStatusRS('저장 중…');
                try{
                    const data=captureRS(),disk=readDiskRS();
                    if(saveDiskRS&&!sameRS(disk,saveDiskRS))throw Error('다른 탭에서 저장이 변경됐습니다. 새로고침 전에 현재 진행을 확인하세요.');
                    if(!saveDiskRS)throw Error('기존 저장소를 읽지 못했습니다.');
                    const uid=rank21.ready?rank21.uid:null,epoch=rank21.epoch;
                    let batch=null,queueBefore=null;
                    if(uid){queueBefore=localStorage.getItem(rankQueueKey21(uid));let old=[];try{old=rankClean22(JSON.parse(queueBefore||'[]'));}catch(e){}batch=rankClean22([...old,...rank21.committed,...rank21.pending]);}
                    const changes=[];
                    try{
                        for(let i=0;i<saveKeysRS.length;i++)if(disk[i]!==data[i]){localStorage.setItem(saveKeysRS[i],data[i]);changes.push([saveKeysRS[i],disk[i]]);}
                        if(uid&&rankActive22(uid,epoch)&&JSON.stringify(batch)!==queueBefore){rankPersist21(batch);changes.push([rankQueueKey21(uid),queueBefore]);}
                    }catch(e){for(const [k,v] of changes.reverse())try{if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v);}catch(_){}throw e;}
                    saveDiskRS=data.slice();saveBaselineRS=data.slice();saveError=false;
                    if(uid&&rankActive22(uid,epoch)){rank21.committed=batch;rank21.pending=[];await rankFlush21(reason);
                        // Acknowledged queue cleanup is part of this checkpoint only. Never write after pagehide.
                        if(!pageAwayRS&&rankActive22(uid,epoch)&&JSON.stringify(rank21.committed)!==JSON.stringify(batch)&&localStorage.getItem(rankQueueKey21(uid))===JSON.stringify(batch))try{rankPersist21(rank21.committed);}catch(e){}
                    }
                    saveStatusRS('저장 완료 '+new Date().toLocaleTimeString('ko-KR')+(rank21.committed.length?' · 랭킹 전송 대기':'')+(dirtyRS()?' · 이후 변경 미저장':''));
                    return true;
                }catch(e){saveError=true;saveStatusRS('저장 실패 · '+(e.message||'저장소 오류'));return false;}
                finally{saveBusyRS=false;saveButtonsRS(false);refreshWallet();}
            }
            const session=window.bb;
            window.bbRunning=()=>gameState==='PLAYING';
            session.start(()=>JSON.stringify({profile:profilePayloadRS(),best:bestScore}));
            for(const id of ['rs-manual','rs-pause-save','rank-save'])if($(id))$(id).onclick=session.manual;
            $('rs-portal-home').onclick=session.exit;
            let buyTimer;
            document.addEventListener('click',()=>{session.save();if(window.bbBuy){window.bbBuy=false;clearTimeout(buyTimer);buyTimer=setTimeout(()=>session.sync(),30000)}});
            for(const id of ['rs-save-status','rs-pause-status','rs-result-status'])if($(id))$(id).textContent=session.guest?'게스트 · 기기 저장':'클라우드 자동 저장 10분';
            lastTime=performance.now();requestAnimationFrame(animate);
        })();
    