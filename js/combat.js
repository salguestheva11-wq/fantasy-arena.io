/* Bonk Heroes · Combat : effets, sons, classes, entités, IA, commandes et boucle de jeu
   Fichier chargé dans l'ordre par index.html : les fichiers partagent les mêmes variables globales. */

/* ---------- effets ---------- */
const parts=[],pool=[],fx=[],timers=[],projs=[];
const rnd=(a=1)=>(Math.random()*2-1)*a;
/* Textures des effets, dessinées une seule fois : étincelle en étoile, onde de choc, cercle magique, traînée de lame, brûlure au sol. */
const fxTex=(n,draw)=>{const [c,x]=cv(n);draw(x,n);const t=new THREE.CanvasTexture(c);return t;};
const sparkTex=fxTex(64,(x,n)=>{const m=n/2,g=x.createRadialGradient(m,m,0,m,m,m);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.18,'rgba(255,255,255,.55)');g.addColorStop(.5,'rgba(255,255,255,.08)');g.addColorStop(1,'rgba(255,255,255,0)');
  x.fillStyle=g;x.fillRect(0,0,n,n);for(const r of[0,Math.PI/2]){x.save();x.translate(m,m);x.rotate(r);x.scale(1,.09);const l=x.createRadialGradient(0,0,0,0,0,m);l.addColorStop(0,'rgba(255,255,255,1)');l.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=l;x.beginPath();x.arc(0,0,m,0,TAU);x.fill();x.restore();}});
const waveTex=fxTex(256,(x,n)=>{const m=n/2,g=x.createRadialGradient(m,m,0,m,m,m);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.55,'rgba(255,255,255,.06)');g.addColorStop(.8,'rgba(255,255,255,.3)');g.addColorStop(.93,'rgba(255,255,255,1)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,n,n);});
const runeTex=fxTex(256,(x,n)=>{const m=n/2;x.strokeStyle='#fff';x.fillStyle='rgba(255,255,255,.12)';x.beginPath();x.arc(m,m,m-4,0,TAU);x.fill();
  x.lineWidth=6;x.beginPath();x.arc(m,m,m-6,0,TAU);x.stroke();x.lineWidth=3;x.beginPath();x.arc(m,m,m-26,0,TAU);x.stroke();x.beginPath();x.arc(m,m,m*.42,0,TAU);x.stroke();
  x.lineWidth=2.5;for(let k=0;k<2;k++){x.beginPath();for(let i=0;i<=3;i++){const a=k*Math.PI/3+i/3*TAU-Math.PI/2;const px=m+Math.cos(a)*(m-28),py=m+Math.sin(a)*(m-28);i?x.lineTo(px,py):x.moveTo(px,py);}x.stroke();}
  x.font='bold 18px serif';x.textAlign='center';x.textBaseline='middle';const R='ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊ';for(let i=0;i<16;i++){const a=i/16*TAU;x.save();x.translate(m+Math.cos(a)*(m-16),m+Math.sin(a)*(m-16));x.rotate(a+Math.PI/2);x.fillStyle='#fff';x.fillText(R[i],0,0);x.restore();}});
const slashTex=fxTex(128,(x,n)=>{const d=x.createImageData(n,n);for(let j=0;j<n;j++)for(let i=0;i<n;i++){const u=i/(n-1),v=j/(n-1);   // u : le long de l'arc, v : du centre vers le bord
    const tip=Math.pow(Math.sin(Math.PI*Math.min(1,u*1.15)),.7)*(.35+.65*u),edge=Math.pow(v,2.4),core=Math.max(0,1-Math.abs(v-.9)*9);const a=Math.min(1,tip*(edge*1.5+core*1.6+.12));const w=Math.min(255,180+core*75)|0,o=(j*n+i)*4;d.data[o]=w;d.data[o+1]=w;d.data[o+2]=w;d.data[o+3]=a*255;}x.putImageData(d,0,0);});
const scorchTex=fxTex(128,(x,n)=>{const m=n/2,g=x.createRadialGradient(m,m,0,m,m,m);g.addColorStop(0,'rgba(0,0,0,.85)');g.addColorStop(.6,'rgba(0,0,0,.5)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,n,n);
  x.strokeStyle='rgba(0,0,0,.6)';x.lineWidth=2;for(let k=0;k<9;k++){const a=k/9*TAU+Math.random()*.4;x.beginPath();x.moveTo(m,m);let px=m,py=m;for(let j=1;j<6;j++){px=m+Math.cos(a+rnd(.25))*j*11;py=m+Math.sin(a+rnd(.25))*j*11;x.lineTo(px,py);}x.stroke();}});
const fxL=new THREE.PointLight(0xffffff,0,13,1.6);fxL.position.y=1.6;scene.add(fxL);   // une seule lumière d'éclair, toujours présente (en ajouter en cours de partie ferait ramer)
function flashLight(pos,c,k=1){if(fxL.intensity>k*2.2)return;fxL.color.setHex(c);fxL.position.x=pos.x;fxL.position.z=pos.z;fxL.intensity=k*2.4;}
/* Particules : toutes dessinées d'un coup (2 nuages de points : lueurs et étincelles) au lieu d'un objet chacune.
   Avant, chaque étincelle coûtait un dessin séparé : avec 100 à 400 particules, c'était la 1re cause de lag sur téléphone. */
const PMAX=touch?180:480,PCOL=new THREE.Color();
function mkPts(tex){const g=new THREE.BufferGeometry(),A=(n,k)=>{const a=new THREE.BufferAttribute(new Float32Array(PMAX*k),k);a.setUsage(THREE.DynamicDrawUsage);g.setAttribute(n,a);return a.array;};
  const o={pos:A('position',3),col:A('pcol',3),sz:A('psize',1),al:A('palpha',1),ro:A('prot',1),g,n:0};
  const m=new THREE.ShaderMaterial({uniforms:{map:{value:tex},uScale:{value:400}},blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,   /* couleur gardée même sur un sol clair (en addition pure, tout virait au blanc) */
    depthWrite:false,transparent:true,
    vertexShader:'attribute vec3 pcol;attribute float psize;attribute float palpha;attribute float prot;uniform float uScale;varying vec3 vC;varying float vA;varying float vR;void main(){vC=pcol;vA=palpha;vR=prot;vec4 mv=modelViewMatrix*vec4(position,1.0);gl_Position=projectionMatrix*mv;gl_PointSize=psize*uScale/-mv.z;}',
    fragmentShader:'uniform sampler2D map;varying vec3 vC;varying float vA;varying float vR;void main(){vec2 p=gl_PointCoord-0.5;float c=cos(vR),s=sin(vR);p=vec2(c*p.x-s*p.y,s*p.x+c*p.y)+0.5;vec4 t=texture2D(map,p);float a=t.a*vA;gl_FragColor=vec4(vC*t.rgb*a*1.15,a*.8);}'});
  o.m=m;o.P=new THREE.Points(g,m);o.P.frustumCulled=false;o.P.renderOrder=5;g.setDrawRange(0,0);scene.add(o.P);return o;}
const PTS={glow:mkPts(glowTex),spark:mkPts(sparkTex)},PSZ=new THREE.Vector2();
function spawnP(pos,c,vel,life,size,grav=0,tex){if(parts.length>=PMAX)return;
  const t=tex||(Math.random()<.3?sparkTex:glowTex);PCOL.setHex(c);
  parts.push({p:pos.clone(),v:vel,life,max:life,size,grav,spin:t===sparkTex?rnd(6):0,rot:Math.random()*TAU,r:PCOL.r,g:PCOL.g,b:PCOL.b,S:t===sparkTex?PTS.spark:PTS.glow});}
function burst(pos,c,n,sp,y=1,size=.55,life=.55){for(let i=0;i<n;i++)spawnP(new V3(pos.x,y,pos.z),c,new V3(rnd(sp),Math.random()*sp*.6,rnd(sp)),life*(.6+Math.random()*.6),size*(.6+Math.random()*.8),4);
  const hot=Math.ceil(n/5);for(let i=0;i<hot;i++)spawnP(new V3(pos.x,y,pos.z),0xffffff,new V3(rnd(sp*1.3),Math.random()*sp*.8,rnd(sp*1.3)),life*.5,size*.45,6,sparkTex);   // éclats blancs
  spawnP(new V3(pos.x,y,pos.z),c,new V3(0,0,0),Math.min(.25,life*.5),size*(2+n/12),0,glowTex);   // éclair au centre
  if(n>=24)flashLight({x:pos.x,z:pos.z},c,Math.min(1.4,n/30));}
function ringFx(pos,r0,r1,c,dur,y=.06){const m=add(waveGeo,vivMat(c,waveTex),pos.x,y,pos.z);m.rotation.x=-Math.PI/2;
  fx.push({m,t:0,dur,upd:k=>{const r=r0+(r1-r0)*(1-(1-k)**3);m.scale.set(r,r,1);m.material.opacity=Math.pow(1-k,1.3)*1.2;}});}
const waveGeo=new THREE.PlaneGeometry(2,2);
function arcGeo(r0,r1,a0,a1,n){const p=[],uv=[],ix=[];for(let i=0;i<=n;i++){const t=i/n,a=a0+(a1-a0)*t;p.push(Math.cos(a)*r0,Math.sin(a)*r0,0,Math.cos(a)*r1,Math.sin(a)*r1,0);uv.push(t,0,t,1);}
  for(let i=0;i<n;i++){const a=i*2;ix.push(a,a+1,a+2,a+1,a+3,a+2);}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);return g;}
const slashGeo=arcGeo(.9,2.9,-Math.PI/2-1.15,-Math.PI/2+1.15,28);
function slashFx(e,dir,c){const g=new THREE.Group();g.position.set(e.pos.x,1.05,e.pos.z);g.rotation.y=Math.atan2(dir.x,dir.z);scene.add(g);
  const mat=vivMat(c,slashTex);
  const m=add(slashGeo,mat,0,0,0,g);m.rotation.x=-Math.PI/2;const m2=add(slashGeo,mat,0,.12,0,g);m2.rotation.x=-Math.PI/2;m2.scale.setScalar(.9);   // deux lames décalées : plus d'épaisseur
  for(let i=0;i<5;i++){const a=rnd(1.1),r=1.8+Math.random()*1.1;spawnP(new V3(e.pos.x+Math.sin(g.rotation.y+a)*r,1.05,e.pos.z+Math.cos(g.rotation.y+a)*r),c,new V3(dir.x*3+rnd(1),Math.random()*1.5,dir.z*3+rnd(1)),.3,.35,3,sparkTex);}
  fx.push({m:g,mat,t:0,dur:.24,upd:k=>{mat.opacity=Math.min(1,Math.pow(1-k,1.2)*1.4);g.scale.setScalar(.8+k*.4);m.rotation.z=-k*.5;m2.rotation.z=-k*.3;}});}
function scorch(p,r,dur=2.2){const m=add(waveGeo,new THREE.MeshBasicMaterial({map:scorchTex,transparent:true,depthWrite:false,opacity:.8}),p.x,.025,p.z);m.rotation.set(-Math.PI/2,0,Math.random()*TAU);m.scale.set(r,r,1);
  fx.push({m,t:0,dur,upd:k=>{m.material.opacity=.8*(1-k*k);}});}
function runeCircle(m,c){m.material.map=runeTex;m.material.color.setHex(c);m.material.needsUpdate=true;}
const orbGeo=G.sph(.24,12,10),orbMat=new THREE.MeshBasicMaterial({color:0xe2c4ff});
let shake=0,hitstop=0;
/* ---------- sons (synthétisés, aucun fichier) ---------- */
const AC=window.AudioContext||window.webkitAudioContext;let ac=null,master=null,muted=false,noiseBuf=null;const lastS={};
try{muted=localStorage.getItem('fa-mute')==='1';}catch(err){}
function audioOn(){if(!AC)return;try{if(!ac){ac=new AC();master=ac.createGain();master.gain.value=.5;master.connect(ac.destination);setTimeout(()=>{try{noise(.01,.0001);}catch(err){}},300);}if(ac.state==='suspended')ac.resume();}catch(err){}}
function tone(f,dur,type='sine',vol=.3,slide=0,delay=0){const t=ac.currentTime+delay,o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);
  if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(20,f*slide),t+dur);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g).connect(master);o.start(t);o.stop(t+dur+.02);}
function noise(dur,vol=.3,freq=1200,q=1,delay=0){if(!noiseBuf){noiseBuf=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;}
  const t=ac.currentTime+delay,s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=noiseBuf;f.type='bandpass';f.frequency.value=freq;f.Q.value=q;
  g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);s.connect(f).connect(g).connect(master);s.start(t);s.stop(t+dur+.02);}
const SFX={heal:()=>{tone(520,.12,'sine',.18,.6);tone(780,.16,'sine',.14,.5,.07);},swing:()=>noise(.15,.25,2200,.8),hit:()=>{noise(.08,.35,900,1.2);tone(140,.12,'square',.12,.5);},hurt:()=>{tone(220,.18,'sawtooth',.15,.4);noise(.1,.25,600);},
  orb:()=>tone(660,.18,'sine',.15,1.8),arrow:()=>{noise(.12,.18,3500,2);tone(900,.08,'triangle',.06,.6);},boom:()=>{noise(.5,.5,300,.7);tone(90,.4,'sine',.35,.3);},
  frost:()=>{noise(.35,.25,5000,3);tone(1200,.3,'sine',.08,.5);},whirl:()=>noise(.4,.3,1500,.6),charge:()=>{noise(.25,.3,800,.8);tone(120,.25,'square',.1,1.5);},
  dodge:()=>noise(.15,.18,3000,1),death:()=>{tone(400,.5,'sawtooth',.12,.25);noise(.3,.2,500);},kill:()=>{tone(523,.1,'triangle',.18);tone(784,.18,'triangle',.18,1,.08);},
  lvl:()=>[523,659,784,1047].forEach((f,i)=>tone(f,.25,'triangle',.18,1,i*.09)),chest:()=>{noise(.2,.3,700,1);[392,523,659,784,1047].forEach((f,i)=>tone(f,.3,'sine',.15,1,.15+i*.07));},
  coin:()=>{tone(988,.08,'square',.08);tone(1319,.15,'square',.08,1,.07);},roar:()=>{tone(80,.7,'sawtooth',.22,.6);noise(.7,.25,250,.6);}};
function sfx(n,e){if(!ac||muted||!SFX[n])return;if(e&&!e.isPlayer&&player&&flat(e.pos,player.pos)>16)return;const now=ac.currentTime;if(now-(lastS[n]||0)<.06)return;lastS[n]=now;try{SFX[n]();}catch(err){}}
const vib=ms=>{try{navigator.vibrate&&navigator.vibrate(ms);}catch(err){}};
const SND={guerrier:{atk:'swing',s1:'whirl',s2:'charge'},mage:{atk:'orb',s1:'orb',s2:'frost'},archer:{atk:'arrow',s1:'arrow',s2:'frost'},
  assassin:{atk:'swing',s1:'dodge',s2:'arrow'},ronin:{atk:'swing',s1:'charge',s2:'whirl'},necro:{atk:'orb',s1:'orb',s2:'boom'}};

/* ---------- classes ---------- */
const ICON={
  dagger:'<path d="M4 20l9-9M13 11l6-7 1 1-7 6M8 14l2 2"/><path d="M20 20l-9-9"/>',
  shadow:'<circle cx="9" cy="8" r="3"/><path d="M4 20c0-4 2-7 5-7M14 6h6M15 10h5M16 14h4"/>',
  fan:'<path d="M12 21L5 6M12 21V4M12 21l7-15"/><circle cx="12" cy="21" r="1"/>',
  katana:'<path d="M4 20c6-4 11-9 15-16"/><path d="M5 16l3 3M3 21l2-2"/>',
  iai:'<path d="M3 12h14M13 7l5 5-5 5"/><path d="M3 7l4 5-4 5"/>',
  parry:'<path d="M5 5l14 14M19 5L5 19"/><circle cx="12" cy="12" r="3"/>',
  skull:'<path d="M6 11a6 6 0 1 1 12 0v3l-2 2v3H8v-3l-2-2z"/><circle cx="9.5" cy="11" r="1.3"/><circle cx="14.5" cy="11" r="1.3"/>',
  souls:'<path d="M7 19c-3-3-1-7 2-8-1 3 1 4 2 4M15 19c-3-3-1-7 2-8-1 3 1 4 2 4"/><circle cx="12" cy="6" r="2.5"/>',
  mark:'<circle cx="12" cy="12" r="8"/><path d="M12 6v12M6 12h12"/><circle cx="12" cy="12" r="3"/>',
  slash:'<path d="M5 19L18 6M14 5h5v5M7 12l5 5M4 20l2.5-2.5"/>',
  whirl:'<path d="M12 4a8 8 0 1 1-8 8"/><path d="M12 8a4 4 0 1 1-4 4"/><path d="M4 8v4h4"/>',
  shield:'<path d="M12 3l7 3v6c0 4-3 7-7 9-4-2-7-5-7-9V6z"/><path d="M3 12H1M3 8H1M3 16H1"/>',
  orb:'<circle cx="12" cy="12" r="5"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2"/>',
  meteor:'<circle cx="15" cy="15" r="4"/><path d="M4 4l8 8M9 3l5 5M3 9l5 5"/>',
  nova:'<path d="M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7"/><path d="M9 4l3 2 3-2M9 20l3-2 3 2"/>',
  arrow:'<path d="M4 20L18 6M13 6h5v5M4 20l1-4M4 20l4-1"/>',
  volley:'<path d="M4 20L20 10M4 20L14 4M4 20L19 4"/><path d="M17 4h2v2"/>',
  snare:'<path d="M3 21L14 10M10 10h4v4"/><path d="M18 2v8M14 6h8M15.2 3.2l5.6 5.6M20.8 3.2l-5.6 5.6"/>'};
const ICO={heart:'<path d="M12 21s-7-4.5-9.5-9A5 5 0 0 1 12 6a5 5 0 0 1 9.5 6C19 16.5 12 21 12 21z"/>',sword:'<path d="M5 19L18 6M14 5h5v5M7 12l5 5M4 20l2.5-2.5"/>',shield:'<path d="M12 3l7 3v6c0 4-3 7-7 9-4-2-7-5-7-9V6z"/>',boot:'<path d="M8 3h5v8l6 3a2 2 0 0 1 1 2v3H6V3z"/><path d="M6 15h14"/>',helm:'<path d="M4 16a8 8 0 0 1 16 0v3H4z"/><path d="M12 8V4M9 16v3M15 16v3"/>',armor:'<path d="M8 3l4 2 4-2 4 3-2 4v10H6V10L4 6z"/><path d="M12 5v15"/>',target:'<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>',coin:'<circle cx="12" cy="12" r="8"/><path d="M12 7v10M9.5 9.5h4a1.5 1.5 0 0 1 0 3h-3a1.5 1.5 0 0 0 0 3h4"/>',gem:'<path d="M6 3h12l4 6-10 12L2 9z"/><path d="M2 9h20M9 3l3 18 3-18"/>',bag:'<path d="M6 8h12l1 13H5z"/><path d="M9 8a3 3 0 0 1 6 0"/>',spk:'<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16 9a4 4 0 0 1 0 6M19 6a8 8 0 0 1 0 12"/>',mute:'<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M17 9l5 6M22 9l-5 6"/>',help:'<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.5V14M12 17h.01"/>',book:'<path d="M4 4h7a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H4z"/><path d="M20 4h-4a2 2 0 0 0-2 2"/><path d="M20 4v14h-6"/>',duo:'<circle cx="8" cy="8" r="3"/><circle cx="16" cy="8" r="3"/><path d="M2 20a6 6 0 0 1 12 0M10 20a6 6 0 0 1 12 0"/>',swords:'<path d="M4 4l10 10M20 4L10 14M13 15l3 3M11 15l-3 3M15 20l4-4M9 20l-4-4"/>',lock:'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',gift:'<rect x="3" y="8" width="18" height="13" rx="1"/><path d="M3 12h18M12 8v13M12 8S10 3 7.5 4.5 9 8 12 8zM12 8s2-5 4.5-3.5S15 8 12 8z"/>',skull:'<circle cx="12" cy="10" r="7"/><path d="M9 17v4h6v-4M9.5 10h.01M14.5 10h.01"/>',dodge:'<path d="M5 12h12M13 6l6 6-6 6M3 7h5M3 17h5"/>',spark:'<path d="M12 2l2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5z"/>',trophy:'<path d="M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4M12 14v4M8 21h8"/>',wave:'<path d="M2 10c3-4 5-4 8 0s5 4 8 0 3-2 4-2"/><path d="M2 17c3-4 5-4 8 0s5 4 8 0 3-2 4-2"/>',monster:'<path d="M6 3l2 5M18 3l-2 5"/><circle cx="12" cy="13" r="7"/><path d="M9.5 12h.01M14.5 12h.01M9 16h6"/>',up:'<path d="M12 19V5M5 12l7-7 7 7"/>',check:'<path d="M4 12l5 5L20 6"/>',renew:'<path d="M20 11a8 8 0 1 0-2 5.3M20 4v7h-7"/>',flame:'<path d="M12 22c4 0 7-3 7-7 0-5-5-7-5-12-3 2-4 5-4 7-1-1-2-2-2-4-2 2-3 5-3 9 0 4 3 7 7 7z"/>',snow:'<path d="M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7"/><path d="M9 4l3 2 3-2M9 20l3-2 3 2"/>',star:'<path d="M12 2l2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5z"/><circle cx="12" cy="12" r="1.5"/>',axe:'<path d="M14 3c4 1 6 4 7 7l-6 1-3-3z"/><path d="M13 9L3 19l2 2 10-10"/>',blades:'<path d="M4 20L16 8M13 4h7v7M20 20L8 8M11 4H4v7"/>',pala:'<path d="M12 3l7 3v6c0 4-3 7-7 9-4-2-7-5-7-9V6z"/><path d="M12 8v8M8 12h8"/>',leaf:'<path d="M20 4C10 4 4 10 4 20c10 0 16-6 16-16z"/><path d="M4 20L14 10"/>',volley:'<path d="M4 20L20 10M4 20L14 4M4 20L19 4"/><path d="M17 4h2v2"/>',shirt:'<path d="M8 3l4 2 4-2 5 4-3 3-2-1v12H8V9l-2 1-3-3z"/>',ring:'<circle cx="12" cy="14" r="6"/><path d="M9 4h6l-3 4z"/>',chart:'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',play:'<circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/>',crown:'<path d="M3 18l2-10 5 5 2-7 2 7 5-5 2 10z"/>',user:'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7h.01"/>'};
/* Icônes « jeu » en couleur (monnaies, boutique, récompenses) : formes pleines, dégradé et contour sombre, au lieu des pictogrammes au trait. */
document.body.insertAdjacentHTML('afterbegin',`<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${[['gGold','#fff4b8','#f5c242','#c07a12'],['gGem','#e6fbff','#4fc8ff','#1d5fd0'],['gRed','#ffb4a4','#ef4b3a','#9a1d18'],['gPurple','#f2d6ff','#b46bff','#5d24b0'],['gGreen','#c9ffd9','#45d07a','#17824a'],['gWood','#e6a868','#a8602a','#6a3612']].map(([id,a,b,c])=>`<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset=".5" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient>`).join('')}</defs></svg>`);
{const F=g=>`style="fill:url(#${g});stroke:#1a1230;stroke-width:1.3;stroke-linejoin:round"`,L=(c,w=1.6,o=1)=>`style="fill:none;stroke:${c};stroke-width:${w};opacity:${o}"`,P=c=>`style="fill:${c};stroke:none"`;
Object.assign(ICO,{vkey:'<circle cx="7.5" cy="12" r="4.5"/><path d="M12 12h10M18 12v4M21 12v3"/>',cam:'<rect x="1" y="5" width="15" height="14" rx="3"/><path d="M16.5 10.5L23 6.5v11l-6.5-4z"/>',
  coin:`<circle cx="12" cy="12" r="9.3" ${F('gGold')}/><circle cx="12" cy="12" r="6.2" ${L('#b06c10',1.4)}/><path d="M12 8.6v6.8" ${L('#8a520a',2.2)}/><path d="M7.6 8a5.6 5.6 0 0 1 3.6-2.3" ${L('#fff',1.5,.85)}/>`,
  gem:`<path d="M6 4h12l4 5.5L12 21 2 9.5z" ${F('gGem')}/><path d="M2 9.5h20M9 4l3 17 3-17M6 4l3 5.5L12 4l3 5.5L18 4" ${L('#0f3a80',1,.6)}/><path d="M6.8 5.2h3l-1.4 3.2z" ${P('rgba(255,255,255,.75)')}/>`,
  trophy:`<path d="M7 5H4.6a3 3 0 0 0 3 5.2M17 5h2.4a3 3 0 0 1-3 5.2" ${L('#c07a12',2.2)}/><path d="M6.8 3h10.4v6a5.2 5.2 0 0 1-10.4 0z" ${F('gGold')}/><path d="M10.4 14h3.2v3.4h-3.2z" ${F('gGold')}/><rect x="6.8" y="17.2" width="10.4" height="4" rx="1" ${F('gWood')}/><path d="M9.3 5v3.6" ${L('#fff',1.7,.75)}/>`,
  crown:`<path d="M3 17.5L4.4 7.6l5 4.4L12 4.6l2.6 7.4 5-4.4L21 17.5z" ${F('gGold')}/><rect x="3" y="17.4" width="18" height="3.4" rx="1" ${F('gGold')}/><circle cx="12" cy="14.2" r="1.7" ${F('gRed')}/>`,
  gift:`<rect x="3.6" y="10" width="16.8" height="11" rx="1.5" ${F('gRed')}/><rect x="2.6" y="7" width="18.8" height="4" rx="1" ${F('gRed')}/><path d="M10.4 7h3.2v14h-3.2z" ${F('gGold')}/><path d="M12 7C10 3 6 3 6.6 5.6S10 7 12 7zM12 7c2-4 6-4 5.4-1.4S14 7 12 7z" ${F('gGold')}/>`,
  lock:`<path d="M8 11V7.6a4 4 0 0 1 8 0V11" ${L('#8d97b4',2.4)}/><rect x="5" y="10.5" width="14" height="10.5" rx="2.5" ${F('gGold')}/><circle cx="12" cy="15" r="1.7" ${P('#5a3608')}/><path d="M12 15.6v2.6" ${L('#5a3608',1.9)}/>`,
  check:`<circle cx="12" cy="12" r="9.5" ${F('gGreen')}/><path d="M7.4 12.3l3.1 3.1 6.1-6.4" ${L('#fff',2.6)}/>`,
  bag:`<path d="M9 6.6h6l-1.3-2.7h-3.4z" ${F('gWood')}/><path d="M9 6.6C4 9 3.1 14 4.5 18a3.4 3.4 0 0 0 3.2 3h8.6a3.4 3.4 0 0 0 3.2-3C20.9 14 20 9 15 6.6z" ${F('gWood')}/><path d="M8.6 7.1h6.8" ${L('#f5c242',2)}/><circle cx="12" cy="14.2" r="2.7" ${F('gGold')}/>`,
  shirt:`<path d="M8 3l4 2 4-2 5 4-3 3.2-2-1.2V21H8V9l-2 1.2L3 7z" ${F('gPurple')}/><path d="M10 4l2 2 2-2" ${L('#fff',1.4,.75)}/>`,
  star:`<path d="M12 2.5l2.8 6 6.6.7-5 4.5 1.4 6.5L12 16.9l-5.8 3.3 1.4-6.5-5-4.5 6.6-.7z" ${F('gGold')}/><path d="M9.6 8.6l1.4-3" ${L('#fff',1.5,.8)}/>`,
  play:`<circle cx="12" cy="12" r="9.5" ${F('gRed')}/><path d="M10 8l6 4-6 4z" ${P('#fff')}/>`,
  heart:`<path d="M12 21s-7-4.5-9.5-9A5 5 0 0 1 12 6a5 5 0 0 1 9.5 6C19 16.5 12 21 12 21z" ${F('gRed')}/><path d="M5.8 9.4a2.6 2.6 0 0 1 3-1.7" ${L('#fff',1.5,.75)}/>`,
  skull:`<path d="M12 3a8 8 0 0 0-8 8c0 2.6 1.2 4.4 3 5.5V20a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1v-3.5c1.8-1.1 3-2.9 3-5.5a8 8 0 0 0-8-8z" style="fill:#f1e8d2;stroke:#1a1230;stroke-width:1.3;stroke-linejoin:round"/><circle cx="8.8" cy="11.6" r="2.1" ${P('#3a1830')}/><circle cx="15.2" cy="11.6" r="2.1" ${P('#3a1830')}/><path d="M12 14.2l-1.1 2.2h2.2z" ${P('#3a1830')}/><path d="M10.2 21v-2.4M13.8 21v-2.4" ${L('#3a1830',1.2)}/>`,
  warn:`<path d="M12 2.8l10 18H2z" ${F('gGold')}/><path d="M12 9.4v5.6" ${L('#3a1a00',2.5)}/><circle cx="12" cy="18" r="1.4" ${P('#3a1a00')}/>`});}
const svg=(p,c='')=>`<svg viewBox="0 0 24 24"${c?` class="${c}"`:''} aria-hidden="true">${p}</svg>`;
const CLASSES={
  guerrier:{name:'Guerrier',hp:260,en:100,enName:'Énergie',speed:7.2,dodge:3.5,
    atk:{cd:.55,icon:'slash'},s1:{cd:6,cost:30,icon:'whirl',name:'Tourbillon'},s2:{cd:8,cost:35,icon:'shield',name:'Charge du bouclier'}},
  mage:{name:'Mage',hp:170,en:120,enName:'Mana',speed:6.6,dodge:3.5,
    atk:{cd:.48,icon:'orb'},s1:{cd:7,cost:40,icon:'meteor',name:'Pluie de météore'},s2:{cd:9,cost:35,icon:'nova',name:'Nova de givre'}},
  archer:{name:'Archer',hp:185,en:110,enName:'Énergie',speed:7.6,dodge:2.6,
    atk:{cd:.5,icon:'arrow'},s1:{cd:6,cost:30,icon:'volley',name:'Volée de flèches'},s2:{cd:8,cost:30,icon:'snare',name:'Flèche entravante'}},
  /* Personnages à acheter (cristaux ou or) : un peu plus forts que les 3 de départ. */
  assassin:{name:'Assassin',hp:205,en:100,enName:'Énergie',speed:8.6,dodge:2.2,paid:CARTES.PAID.assassin,desc:"Très rapide. Disparaît dans l'ombre et frappe dans le dos (+60 % de dégâts), dagues empoisonnées.",
    atk:{cd:.36,icon:'dagger'},s1:{cd:7,cost:30,icon:'shadow',name:"Pas de l'ombre"},s2:{cd:7,cost:30,icon:'fan',name:'Dagues empoisonnées'}},
  ronin:{name:'Samouraï',hp:295,en:100,enName:'Esprit',speed:7.4,dodge:3.2,paid:CARTES.PAID.ronin,desc:'Katana à grande portée, ruée qui tranche tout sur son passage, garde parfaite qui renvoie les coups.',
    atk:{cd:.5,icon:'katana'},s1:{cd:7,cost:35,icon:'iai',name:'Iaijutsu'},s2:{cd:9,cost:30,icon:'parry',name:'Garde parfaite'}},
  necro:{name:'Nécromancien',hp:220,en:120,enName:'Mana',speed:6.8,dodge:3.5,paid:CARTES.PAID.necro,desc:'Draine la vie à distance, libère des âmes qui traquent les ennemis et pose une marque mortelle. Armée des morts : relève des squelettes qui combattent pour lui.',
    atk:{cd:.52,icon:'skull'},s1:{cd:9,cost:40,icon:'souls',name:'Âmes errantes'},s2:{cd:9,cost:35,icon:'mark',name:'Marque de mort'}}};
const FREE_CLS=['guerrier','mage','archer'];
const owns=c=>FREE_CLS.includes(c)||(save.chars||[]).includes(c);
const skOf=(e,s)=>{const b=s==='dodge'?{cd:e.C.dodge}:e.C[s];return {cost:0,cd:b.cd*((e.mod&&e.mod.cd[s])||1)};};
const flat=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const fxc=(e,c)=>e.fxCol!=null?e.fxCol:c;
const ACT={
  guerrier:{
    atk(e,d){anim(e,'slash',.28);slashFx(e,d,fxc(e,0xffc060));
      for(const o of ents)if(o!==e&&!o.dead){const dist=flat(e.pos,o.pos);if(dist<2.9){const dot=((o.pos.x-e.pos.x)*d.x+(o.pos.z-e.pos.z)*d.z)/(dist||1);if(dot>.3||dist<1)hit(e,o,20,{kb:d,kbF:1.2});}}},
    s1(e){anim(e,'whirl',.55);e.whirl=.55;ringFx(e.pos,.6,4,fxc(e,0xffb340),.45);ringFx(e.pos,.3,3.3,0xfff0c0,.32);burst(e.pos,fxc(e,0xffa030),26,7);
      if(e.mod.whirlHeal){e.hp=Math.min(e.maxHp,e.hp+e.maxHp*e.mod.whirlHeal);burst(e.pos,0x8dff9a,16,3,1.2);}
      for(const o of ents)if(o!==e&&!o.dead&&flat(e.pos,o.pos)<3.9)hit(e,o,38*e.mod.s1Dmg,{kb:away(e,o),kbF:3.2});},
    s2(e,d){anim(e,'charge',.36);e.dash={dir:d,t:.36,sp:24,kind:'charge',hit:new Set()};}},
  mage:{
    atk(e,d){anim(e,'cast',.22);const m=add(orbGeo,orbMat,e.pos.x+d.x*.8,1.5,e.pos.z+d.z*.8);projs.push({m,d,sp:24,left:14,owner:e,dmg:16*e.mod.atkDmg,col:fxc(e,0xb070ff),trail:1,hitS:new Set()});},
    s1(e,d,aim){anim(e,'cast',.4);const dist=Math.min(12,flat(e.pos,aim));meteor(e,new V3(e.pos.x+d.x*dist,0,e.pos.z+d.z*dist));},
    s2(e){anim(e,'nova',.4);const r=5.4*e.mod.s2R;ringFx(e.pos,.4,r,fxc(e,0x7fe0ff),.5);ringFx(e.pos,.2,4.2,0xffffff,.35);burst(e.pos,fxc(e,0x9fe8ff),34,8,.6);
      for(const o of ents)if(o!==e&&!o.dead&&flat(e.pos,o.pos)<r)hit(e,o,22,{slow:2.4,stun:e.mod.freeze});}},
  archer:{
    atk(e,d){anim(e,'shoot',.24);arrow(e,d,{sp:34*e.mod.prjSp,left:16*e.mod.range,dmg:15*e.mod.atkDmg});},
    s1(e,d){anim(e,'shoot',.35);const f=Math.atan2(d.x,d.z);const hn=(e.mod.volley-1)/2;for(let i=-hn;i<=hn;i++){const a=f+i*.15;arrow(e,new V3(Math.sin(a),0,Math.cos(a)),{sp:30*e.mod.prjSp,left:13*e.mod.range,dmg:12*e.mod.s1Dmg});}
      burst(new V3(e.pos.x+d.x,0,e.pos.z+d.z),0xfff0c0,10,3,1.4,.4,.3);},
    s2(e,d){anim(e,'shoot',.4);arrow(e,d,{sp:36*e.mod.prjSp,left:18*e.mod.range,dmg:24*e.mod.s2Dmg,slow:2.2*e.mod.slowM,pierce:true,frost:true});ringFx(e.pos,.3,1.6,0x9fe8ff,.3,1.4);}}};
Object.assign(ACT,{
  assassin:{
    atk(e,d){anim(e,'slash',.2);slashFx(e,d,fxc(e,0xb070ff));const back=e.invis>0;if(back){e.invis=0;}
      for(const o of ents)if(o!==e&&!o.dead){const dist=flat(e.pos,o.pos);if(dist<2.5){const dot=((o.pos.x-e.pos.x)*d.x+(o.pos.z-e.pos.z)*d.z)/(dist||1);if(dot>.35||dist<1){hit(e,o,15*e.mod.atkDmg*(back?1.6:1),{kb:d,kbF:.8});if(back)burst(o.pos,0xd080ff,14,4,1.3,.6,.4);}}}},
    s1(e,d){burst(e.pos,0x6a3aa8,20,4,1,.7,.5);let p=e.pos.clone();for(let k=0;k<24;k++){const q=p.clone().addScaledVector(d,.25);if(CARTES.hitsObst(OBST,q.x,q.z,.45)||Math.hypot(q.x,q.z)>R-1)break;p=q;}
      e.pos.copy(p);e.h.root.position.copy(p);e.invis=1.5+e.mod.invisT;e.reveal=0;burst(e.pos,0x6a3aa8,20,4,1,.7,.5);ringFx(e.pos,.3,1.6,0x8a5ad8,.35);},
    s2(e,d){anim(e,'shoot',.3);const f=Math.atan2(d.x,d.z),n=e.mod.daggers,hn=(n-1)/2;
      for(let i=-hn;i<=hn;i++){const a=f+i*.16;arrow(e,new V3(Math.sin(a),0,Math.cos(a)),{sp:28,left:11,dmg:9,poison:{dps:7*e.mod.poisonM,t:3},col:0x7dff7a});}}},
  ronin:{
    atk(e,d){anim(e,'slash',.26);slashFx(e,d,fxc(e,0xff5a4a));const g=fx[fx.length-1];if(g&&g.m)g.m.scale.setScalar(1.25);
      for(const o of ents)if(o!==e&&!o.dead){const dist=flat(e.pos,o.pos);if(dist<3.1){const dot=((o.pos.x-e.pos.x)*d.x+(o.pos.z-e.pos.z)*d.z)/(dist||1);if(dot>.15||dist<1)hit(e,o,23*e.mod.atkDmg,{kb:d,kbF:1});}}},
    s1(e,d){anim(e,'slash',.3);e.dash={dir:d,t:.28,sp:26,kind:'iai',hit:new Set()};e.inv=.28;},
    s2(e){anim(e,'charge',.4);e.parry=e.mod.parryT;ringFx(e.pos,.4,1.8,0xffd060,.4,1);burst(e.pos,0xffe08a,12,3,1.2,.5,.4);}},
  necro:{
    atk(e,d){anim(e,'cast',.22);const m=add(orbGeo,necroMat,e.pos.x+d.x*.8,1.5,e.pos.z+d.z*.8);projs.push({m,d,sp:22,left:13,owner:e,dmg:17,col:fxc(e,0x6dff8a),trail:1,hitS:new Set(),drain:e.mod.drain});},
    s1(e,d){anim(e,'nova',.4);for(let k=0;k<e.mod.souls;k++){const a=Math.atan2(d.x,d.z)+(k-(e.mod.souls-1)/2)*.5,dd=new V3(Math.sin(a),0,Math.cos(a));
      const m=add(G.sph(.22,10,8),soulMat,e.pos.x+dd.x*.8,1.4,e.pos.z+dd.z*.8);projs.push({m,d:dd,sp:11,left:18,owner:e,dmg:13,col:0x9fffc0,trail:1,hitS:new Set(),homing:true});}},
    s2(e,d,aim){anim(e,'cast',.4);const dist=Math.min(11,flat(e.pos,aim)),p=new V3(e.pos.x+d.x*dist,0,e.pos.z+d.z*dist),r=3*e.mod.s2R;
      const tel=add(new THREE.CircleGeometry(1,40),addMat(0x5dff7a),p.x,.05,p.z);tel.rotation.x=-Math.PI/2;runeCircle(tel,0x5dff7a);
      fx.push({m:tel,t:0,dur:.7,upd:k=>{tel.scale.setScalar(r*(.3+.7*k));tel.rotation.z=-k*2.5;tel.material.opacity=.25+k*.55;if(Math.random()<.5)spawnP(new V3(p.x+rnd(r*.7),.1,p.z+rnd(r*.7)),0x5dff7a,new V3(0,2.2,0),.5,.45);},end:()=>{
        ringFx(p,.4,r,0x5dff7a,.45);burst(p,0x4dff7a,30,6,.6,.7,.6);let got=0;
        for(const o of ents)if(o.team!==e.team&&!o.dead&&flat(o.pos,p)<r){const before=o.hp;hit(e,o,28*e.mod.s2Dmg,{slow:1.8*e.mod.slowM});got+=Math.max(0,before-Math.max(0,o.hp));}
        if(got&&!e.dead){const n=Math.round(got*.5);e.hp=Math.min(e.maxHp,e.hp+n);floatText(e,'+'+n,'#6dff9a');}raiseSkel(e,p);}});}}});
/* ---------- Nécromancien : armée des morts ----------
   La Marque de mort relève un squelette au centre de la marque, et chaque adversaire éliminé par le Nécromancien se relève
   (1 monstre sur 3 en Horde). Au plus 2 serviteurs à la fois, 12 s chacun ; ils ne comptent ni au classement ni dans les vagues. */
function raiseSkel(owner,at){if(mode==='online'||mode==='tuto'||state!=='play'||!owner||owner.dead)return;
  const mine=ents.filter(o=>o.summon&&o.owner===owner&&!o.dead);if(mine.length>=2)die(mine[0],null);
  const e=makeEnt('monstre','Serviteur',false,0,owner.team,'imp');e.summon=true;e.owner=owner;e.life=12;
  e.maxHp=e.hp=Math.round(owner.maxHp*.35);e.atkM=owner.atkM*1.5;if(player&&owner.team===player.team)e.lbl.classList.add('ally');place(e,new V3(at.x,0,at.z));ents.push(e);
  const ring=add(footGeo,addMat(0x6dff8a),0,.05,0,e.h.root);ring.rotation.x=-Math.PI/2;ring.material.opacity=.85;
  burst(e.pos,0x5dff7a,26,6,1,.8,.6);ringFx(e.pos,.3,1.6,0x5dff7a,.45);}
const necroMat=new THREE.MeshBasicMaterial({color:0x5dff7a}),soulMat=new THREE.MeshBasicMaterial({color:0xc8ffd8,transparent:true,opacity:.85});
const arrowGeo=new THREE.CylinderGeometry(.035,.035,1,5),arrowMat=new THREE.MeshBasicMaterial({color:0xfff2d0}),
      frostGeo=new THREE.CylinderGeometry(.09,.04,1.5,6),frostMat=new THREE.MeshBasicMaterial({color:0xaef0ff});
function arrow(e,d,o){const m=add(o.frost?frostGeo:arrowGeo,o.frost?frostMat:o.poison?daggerMat:arrowMat,e.pos.x+d.x*.7,1.45,e.pos.z+d.z*.7);
  m.rotation.order='YXZ';m.rotation.set(Math.PI/2,Math.atan2(d.x,d.z),0);
  projs.push({m,d,sp:o.sp,left:o.left,owner:e,dmg:o.dmg,slow:o.slow,pierce:o.pierce,poison:o.poison,hitS:new Set(),col:o.col||fxc(e,o.frost?0x9fe8ff:0xfff0c0),trail:o.frost||o.poison?1:.35});}
const daggerMat=new THREE.MeshBasicMaterial({color:0x9dff8a});
function away(e,o){const v=new V3(o.pos.x-e.pos.x,0,o.pos.z-e.pos.z);return v.lengthSq()<.001?new V3(1,0,0):v.normalize();}
function anim(e,type,dur){e.animT=dur;e.animD=dur;e.animType=type;}
function meteor(e,p){const r=3.2*e.mod.s1R,ice=e.spec==='cryo',W=(c,w=0xffffff)=>ice?w:fxc(e,c),W0=(c,w=0xffffff)=>ice?w:c;   // Cryomancien : comète blanche et glacée
  const tel=add(new THREE.CircleGeometry(3,40),addMat(W0(0xff4a2a,0xbfe6ff)),p.x,.05,p.z);tel.rotation.x=-Math.PI/2;runeCircle(tel,W(0xff5a2a,0xdff4ff));
  const ball=add(G.sph(.6,14,10),new THREE.MeshBasicMaterial({color:W0(0xfff0c0)}),p.x-4,14,p.z+3);const bg=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:W(0xff7a20,0xe8f6ff),blending:THREE.AdditiveBlending,depthWrite:false,transparent:true}));bg.scale.setScalar(4);ball.add(bg);
  fx.push({m:tel,t:0,dur:.8,upd:k=>{tel.scale.setScalar((.25+k*.75)*r/3);tel.rotation.z=k*2;tel.material.opacity=.25+k*.55;ball.position.set(p.x-4*(1-k),14*(1-k)+.5,p.z+3*(1-k));
    spawnP(ball.position,W(0xff8a30,0xffffff),new V3(rnd(.5),1,rnd(.5)),.45,1.4);if(Math.random()<.6)spawnP(ball.position,W0(0xffe0a0,0xcfeeff),new V3(rnd(2),rnd(2),rnd(2)),.3,.4,0,sparkTex);},
    end:()=>{scene.remove(ball);ball.geometry.dispose();ball.material.dispose();bg.material.dispose();sfx('boom',e);scorch(p,r*1.1);flashLight(p,W(0xff7a30,0xdff2ff),1.8);
      ringFx(p,.5,r+.4,W(0xff7a30,0xffffff),.5);burst(p,W(0xff6a20,0xffffff),44,9,.8,.9,.7);burst(p,W0(0xffd080,0xbfe6ff),16,5,.5,.6,.5);
      if(player&&flat(player.pos,p)<9)shake=.35;
      for(const o of ents)if(o!==e&&!o.dead&&flat(p,o.pos)<r)hit(e,o,48*e.mod.s1Dmg,{kb:away({pos:p},o),kbF:1.5});}});}

/* ---------- entités ---------- */
let ents=[],player=null,state='menu',mode='pvp',chosen='guerrier',matchT=MATCH,locked=null,coop=null,tuto=null,bannerMsg='',bannerT=0;
const labels=$('#labels');
function makeEnt(cls,name,isPlayer,cloth,team,kind,trimC,look){const mon=cls==='monstre';
  const h=mon?monFromPool(kind):makeHero(cls,cloth,isPlayer?0x4fd1ff:team==='hero'?0x5fe08a:0xff5a4a,trimC,look);scene.add(h.root);
  const lbl=document.createElement('div');lbl.className='lbl'+(isPlayer?' me':team==='hero'?' ally':'')+(mon?' mon':'')+(isBossKind(kind)?' boss':'');lbl.innerHTML='<b></b><i><s></s></i>';lbl.style.display='none';lbl.querySelector('b').textContent=name;labels.appendChild(lbl);
  const C=mon?{name:MON[kind].n,hp:MON[kind].hp,en:1,enName:'',speed:MON[kind].speed,dodge:99,atk:{cd:MON[kind].cd},s1:{cd:99},s2:{cd:99}}:CLASSES[cls];
  return {cls,C,name,isPlayer,team:team||name,monster:mon,kind,rad:mon?.45*MON[kind].scale:.475,h,maxHp:C.hp,atkM:1,defM:1,spdM:1,mod:makeMod(cls,null),lvl:1,spec:null,pos:new V3(),vel:new V3(),kb:new V3(),mv:new V3(),aim:new V3(),face:0,hp:C.hp,en:C.en,
    cd:{atk:0,s1:0,s2:0,dodge:0},stun:0,slow:0,inv:0,ghost:0,flash:0,dash:null,whirl:0,animT:0,animD:1,animType:'',
    dead:false,respawn:0,kills:0,deaths:0,dmgDone:0,phase:0,invis:0,reveal:0,parry:0,poison:null,ai:{t:0,target:null,strafe:1,react:0},lbl,bar:lbl.querySelector('s')};}
/* Réapparition sûre : on teste 28 points de l'arène et on garde le plus éloigné des adversaires vivants
   (et de leurs projectiles), hors des piliers. Protection de 2,5 s, perdue dès qu'on attaque. */
function safeSpot(e){let best=null,bd=-1;
  for(let k=0;k<28;k++){const a=Math.random()*TAU,r=5+Math.random()*12,p=new V3(Math.cos(a)*r,0,Math.sin(a)*r);
    if(CARTES.hitsObst(OBST,p.x,p.z,1.2)||Math.hypot(p.x,p.z)>zoneR-1.5)continue;
    let d=99;for(const o of ents)if(o!==e&&!o.dead&&o.team!==e.team)d=Math.min(d,flat(o.pos,p));
    for(const q of projs)if(q.owner&&q.owner.team!==e.team)d=Math.min(d,Math.hypot(q.m.position.x-p.x,q.m.position.z-p.z)+2);
    if(d>bd){bd=d;best=p;}}
  return best||new V3(0,0,15);}
function spawn(e,i){place(e,i!=null?new V3(Math.cos(i/4*TAU)*15,0,Math.sin(i/4*TAU)*15):safeSpot(e));if(i==null)e.ghost=2.5;}
function place(e,best){
  e.pos.copy(best);e.face=Math.atan2(-best.x,-best.z);e.hp=e.maxHp;e.en=e.C.en;e.dead=false;e.stun=e.slow=0;e.dash=null;e.kb.set(0,0,0);
  e.ghost=1.5;e.h.rig.rotation.set(0,0,0);e.h.rig.position.y=0;e.h.root.visible=true;e.h.root.rotation.y=e.face;}
function hit(src,t,dmg,o={}){
  if(t.dead||t.inv>0||t.ghost>0||t===src)return;
  if(src&&src.team===t.team)return;
  if(t.parry>0&&!o.dot&&!o.counter&&!o.zone){floatText(t,'Paré !','#ffe08a');ringFx(t.pos,.3,1.4,0xffe08a,.25,1.2);sfx('hit',t);       // Garde parfaite du Samouraï
    if(src&&!src.dead&&flat(src.pos,t.pos)<3.6){hit(t,src,32*t.mod.s2Dmg,{stun:.8,kb:away(t,src),kbF:1.4,counter:true});}return;}
  t.reveal=Math.max(t.reveal||0,.8);
  dmg*=(src?src.atkM:1)*t.defM;
  dmg=Math.round(dmg*(.9+Math.random()*.2));{const ds=src&&src.summon?src.owner:src;if(ds&&!t.dummy)ds.dmgDone+=Math.min(dmg,Math.max(0,t.hp));}t.hp-=dmg;   // dégâts infligés (ceux d'un serviteur comptent pour son maître)
  if(src&&src.mod&&src.mod.life&&!src.dead)src.hp=Math.min(src.maxHp,src.hp+dmg*src.mod.life);t.flash=.12;
  if(o.drain&&src&&!src.dead)src.hp=Math.min(src.maxHp,src.hp+dmg*o.drain);
  if(o.poison)t.poison={dps:o.poison.dps,t:o.poison.t,acc:0,src};
  if(o.dot){floatText(t,dmg,'#7dff7a');if(t.hp<=0)die(t,src);return;}
  if(o.kb&&!t.dummy)t.kb.addScaledVector(o.kb,(o.kbF||1)*8);
  if(o.stun)t.stun=Math.max(t.stun,o.stun);
  if(o.slow)t.slow=Math.max(t.slow,o.slow);
  burst(t.pos,0xffffff,5,4,1.4,.4,.3);
  floatText(t,dmg,t.isPlayer?'#ff6b5e':src&&src.isPlayer?'#ffd966':'#d8def0');
  if(t.isPlayer){shake=Math.max(shake,.15);sfx('hurt');hitstop=Math.max(hitstop,.03);vib(25);}
  if(src&&src.isPlayer){sfx('hit');if(t.dummy||intro)tutoEv('hit');}
  if(t.hp<=0)die(t,src);}
function die(t,src){if(t.dummy){t.hp=t.maxHp;return;}if(src&&src.summon)src=src.owner;   // les éliminations d'un serviteur comptent pour son maître
  t.hp=0;t.dead=true;t.respawn=t.monster?1.2:(mode==='coop'||mode==='boss')?6:2;if(!t.monster)t.deaths++;t.dash=null;
  if(mode==='pvp'&&!t.monster){t.lives=Math.max(0,(t.lives??LIVES)-1);if(!t.lives){t.out=true;t.outAt=clock;t.respawn=1e9;feed(`${t.name} est éliminé !`);if(t.isPlayer)banner('Tu es éliminé',2);}}
  burst(t.pos,t.isPlayer?0x4fd1ff:t.monster?0xb050ff:0xff5a4a,isBossKind(t.kind)?90:40,8,1.2,.8,.8);sfx('death',t);
  if(src&&src!==t&&!t.summon){src.kills++;if(src.cls==='necro'&&(!t.monster||Math.random()<.34))raiseSkel(src,t.pos);
    if(src.isPlayer){sfx('kill');hitstop=Math.max(hitstop,.06);vib(40);qEv(t.monster?'mkill':'kill');}
    if(!t.monster)feed(`${src.name} a éliminé ${t.name}`);else if(isBossKind(t.kind))feed(`${src.name} a vaincu le ${t.name} !`);
  }
  if(mode==='pvp')pvpCheck();
  if(locked===t)setLock(null);}
const tv=new V3();
function floatText(t,n,c){tv.set(t.pos.x,2.6,t.pos.z).project(cam);if(tv.z>1)return;
  const d=document.createElement('div');d.className='dmg';d.textContent=n;d.style.color=c;
  d.style.transform=`translate(${(tv.x*.5+.5)*W+rnd(18)}px,${(-tv.y*.5+.5)*H}px) translate(-50%,-100%)`;labels.appendChild(d);setTimeout(()=>d.remove(),900);}
function feed(txt){const d=document.createElement('div');d.textContent=txt;$('#feed').prepend(d);setTimeout(()=>d.remove(),4000);while($('#feed').children.length>4)$('#feed').lastChild.remove();}

function cast(e,slot){
  if(mode==='online'){if(e.isPlayer&&slot!=='atk'&&net&&net.keys.length<3)net.keys.push(slot);return false;}
  if(state!=='play'||e.dead||e.stun>0||e.dash||e.whirl>0)return false;
  const sk=skOf(e,slot);
  if(e.cd[slot]>0||(sk.cost&&e.en<sk.cost))return false;
  e.cd[slot]=sk.cd;if(sk.cost)e.en-=sk.cost;if(slot!=='dodge'&&e.ghost>0&&!e.monster)e.ghost=0;
  if(slot!=='dodge'&&!(e.cls==='assassin'&&slot==='s1')){e.reveal=1.2;if(!(e.cls==='assassin'&&slot==='atk'))e.invis=0;}
  if(slot==='dodge'){const d=e.mv.lengthSq()>.01?e.mv.clone().normalize():new V3(Math.sin(e.face),0,Math.cos(e.face));
    e.dash={dir:d,t:.2,sp:26,kind:'dodge'};e.inv=.26;burst(e.pos,0xbfe8ff,10,3,.6,.5,.35);sfx('dodge',e);if(e.isPlayer){qEv('dodge');tutoEv('dodge');}return true;}
  const d=new V3(e.aim.x-e.pos.x,0,e.aim.z-e.pos.z);if(d.lengthSq()<.01)d.set(Math.sin(e.face),0,Math.cos(e.face));d.normalize();
  e.face=Math.atan2(d.x,d.z);ACT[e.cls][slot](e,d,e.aim.clone());sfx(SND[e.cls][slot],e);
  if(e.isPlayer&&slot!=='atk'){qEv('skill');tutoEv(slot);}return true;}

/* ---------- IA ---------- */
function think(e,dt){const a=e.ai;a.t-=dt;
  if(a.t<=0){a.t=.4+Math.random()*.4;a.strafe=Math.random()<.5?1:-1;let bd=1e9;a.target=null;
    for(const o of ents)if(o!==e&&!o.dead&&o.team!==e.team&&!hiddenFrom(o,e)){const d=flat(e.pos,o.pos)*(o.isPlayer?.85:1);if(d<bd){bd=d;a.target=o;}}}
  if(a.target&&hiddenFrom(a.target,e))a.target=null;
  const t=a.target;e.mv.set(0,0,0);
  if(!t||t.dead){const hh=e.hp<e.maxHp&&healNear(e,30);e.mv.set((hh?hh.p.x:0)-e.pos.x,0,(hh?hh.p.z:0)-e.pos.z);if(e.mv.length()>1)e.mv.normalize();return;}
  const dx=t.pos.x-e.pos.x,dz=t.pos.z-e.pos.z,d=Math.hypot(dx,dz)||1,nx=dx/d,nz=dz/d,M=e.cls==='mage'||e.cls==='necro',A=e.cls==='archer',Rg=M||A;
  const want=M?8.5:A?10:1.5;let f=d>want+1?1:(Rg&&d<want-2?-1:0);
  const s=Rg?.7:(d<4?.35:0);e.mv.set(nx*f-nz*s*a.strafe,0,nz*f+nx*s*a.strafe);if(e.mv.length()>1)e.mv.normalize();
  const hh=e.hp<e.maxHp*.45&&healNear(e,18);if(hh&&d>2.5){e.mv.set(hh.p.x-e.pos.x,0,hh.p.z-e.pos.z);if(e.mv.lengthSq()>1)e.mv.normalize();}
  steer(e);if(Math.hypot(e.pos.x,e.pos.z)>zoneR-1.5){e.mv.set(-e.pos.x,0,-e.pos.z).normalize();}
  const lead=Rg?Math.min(.45,d/30):0,miss=Rg?rnd(1.2):0;e.aim.set(t.pos.x+t.vel.x*lead+miss,0,t.pos.z+t.vel.z*lead-miss);
  a.react-=dt;if(a.react>0)return;
  const go=(sl,r=.45)=>{if(cast(e,sl)){a.react=r+Math.random()*.4;return true;}return false;};
  if(e.cls==='necro'){
    if(d<11&&e.cd.s2<=0&&e.en>=35&&Math.random()<dt*1.1){e.aim.set(t.pos.x+t.vel.x*.5,0,t.pos.z+t.vel.z*.5);if(go('s2'))return;}
    if(d<12&&e.cd.s1<=0&&e.en>=40&&Math.random()<dt*.9&&go('s1'))return;
    if(d<3.2&&e.cd.dodge<=0&&Math.random()<dt*1.5){e.mv.set(-nx,0,-nz);go('dodge',.2);return;}
    if(d<12.5)go('atk',.25);return;}
  if(e.cls==='assassin'){
    if(d>3.5&&d<8&&e.cd.s1<=0&&e.en>=30&&Math.random()<dt*1.4){e.aim.copy(t.pos);if(go('s1'))return;}
    if(d<9&&e.cd.s2<=0&&e.en>=30&&Math.random()<dt*1.0&&go('s2'))return;
    if(d<2.4)go('atk',.18);
    if(e.hp<55&&e.cd.dodge<=0&&Math.random()<dt*.8)go('dodge',.2);return;}
  if(e.cls==='ronin'){
    if(d>3&&d<7&&e.cd.s1<=0&&e.en>=35&&Math.random()<dt*1.3&&go('s1'))return;
    if(d<3.2&&e.cd.s2<=0&&e.en>=30&&Math.random()<dt*1.2&&go('s2'))return;
    if(d<2.9)go('atk',.22);return;}
  if(M){
    if(d<4.2&&e.cd.s2<=0&&Math.random()<dt*2.5&&go('s2'))return;
    if(d<3.2&&e.cd.dodge<=0&&Math.random()<dt*1.5){e.mv.set(-nx,0,-nz);go('dodge',.2);return;}
    if(d<12&&e.cd.s1<=0&&e.en>=40&&Math.random()<dt*.9){e.aim.set(t.pos.x+t.vel.x*.6,0,t.pos.z+t.vel.z*.6);if(go('s1'))return;}
    if(d<13.5)go('atk',.25);
  }else if(A){
    if(d<9&&e.cd.s1<=0&&e.en>=30&&Math.random()<dt*1.1&&go('s1'))return;
    if(d<15&&e.cd.s2<=0&&e.en>=30&&Math.random()<dt*.8&&go('s2'))return;
    if(d<3.5&&e.cd.dodge<=0&&Math.random()<dt*1.5){e.mv.set(-nx,0,-nz);go('dodge',.2);return;}
    if(d<15.5)go('atk',.25);
  }else{
    if(d<3.3&&e.cd.s1<=0&&e.en>=30&&Math.random()<dt*2&&go('s1'))return;
    if(d>4&&d<8.5&&e.cd.s2<=0&&e.en>=35&&Math.random()<dt*1.2&&go('s2'))return;
    if(d<2.7)go('atk',.2);
    if(e.hp<60&&e.cd.dodge<=0&&Math.random()<dt*.6)go('dodge',.2);
  }}

function thinkMon(e,dt){const M=MON[e.kind],a=e.ai;e.mv.set(0,0,0);
  if(e.summon){e.life-=dt;if(e.life<=0||e.owner.out){die(e,null);return;}}   // le serviteur retombe en poussière
  if(e.stun>0){e.wind=0;return;}
  a.t-=dt;if(a.t<=0||!a.target||a.target.dead){a.t=.5;let bd=1e9;a.target=null;for(const o of ents)if(o.team!==e.team&&!o.dead&&!o.out&&!o.dummy&&(e.summon||!o.monster||o.summon)){const d=flat(e.pos,o.pos);if(d<bd){bd=d;a.target=o;}}}
  const t=a.target;if(!t){if(e.summon){const ox=e.owner.pos.x-e.pos.x,oz=e.owner.pos.z-e.pos.z,od=Math.hypot(ox,oz);if(od>2.5)e.mv.set(ox/od,0,oz/od);}return;}   // sans cible : suit son maître
  const dx=t.pos.x-e.pos.x,dz=t.pos.z-e.pos.z,d=Math.hypot(dx,dz)||1,dir=new V3(dx/d,0,dz/d);e.aim.set(t.pos.x,0,t.pos.z);
  if(e.wind>0){e.wind-=dt;if(e.wind<=0){
      if(e.windBig){ringFx(e.pos,.5,4.8,0xff4a3a,.4);burst(e.pos,0xff6a3a,30,8,.6,.8,.6);sfx('boom',e);if(player&&flat(e.pos,player.pos)<10)shake=.3;
        for(const o of ents)if(o.team!==e.team&&!o.dead&&flat(e.pos,o.pos)<4.6)hit(e,o,M.dmg*1.3,{kb:away(e,o),kbF:3});}
      else{anim(e,'slash',.25);slashFx(e,dir,0xff5a4a);sfx('swing',e);if(!t.dead&&d<M.range*M.scale*.7+1.3)hit(e,t,M.dmg,{kb:dir,kbF:.8});}}
    return;}
  if(M.boss&&bossAI(e,M,t,d,dir,dt))return;   // boss du mode Boss : attaques spéciales (js/boss.js)
  if(e.kind==='boss'){e.slam=(e.slam===undefined?4:e.slam)-dt;
    if(e.slam<=0&&d<6){e.slam=6;e.wind=.9;e.windBig=true;anim(e,'nova',.9);const r=add(new THREE.CircleGeometry(4.6,40),addMat(0xff3a2a),e.pos.x,.05,e.pos.z);r.rotation.x=-Math.PI/2;
      fx.push({m:r,t:0,dur:.9,upd:k=>{r.scale.setScalar(.2+k*.8);r.material.opacity=.15+k*.3;}});return;}}
  if(d>M.range*M.scale*.7+.6)e.mv.copy(dir);
  else if(e.cd.atk<=0){e.cd.atk=M.cd;e.wind=.35;e.windBig=false;e.face=Math.atan2(dx,dz);ringFx(e.pos,.3,1.2*M.scale,0xff5a4a,.3);}}

/* ---------- entrées ---------- */
const keys={};let atkHeld=false;const mouse={x:0,y:0,has:false};const joyV=new V3();
addEventListener('keydown',ev=>{if(window.FA_PMENU)return;keys[ev.code]=true;if(state!=='play'||!player)return;
  if(ev.code==='Space'){ev.preventDefault();cast(player,'dodge');}
  else if(ev.code==='Digit1'||ev.code==='Numpad1'||ev.code==='KeyQ')cast(player,'s1');
  else if(ev.code==='Digit2'||ev.code==='Numpad2'||ev.code==='KeyE')cast(player,'s2');
  else if(ev.code==='Tab'){ev.preventDefault();cycleLock();}});
addEventListener('keyup',ev=>{keys[ev.code]=false;});
addEventListener('blur',()=>{for(const k in keys)keys[k]=false;atkHeld=false;});
const cvs=renderer.domElement;
cvs.addEventListener('contextmenu',ev=>ev.preventDefault());
cvs.addEventListener('pointermove',ev=>{if(ev.pointerType!=='mouse')return;mouse.x=ev.clientX/W*2-1;mouse.y=-(ev.clientY/H)*2+1;mouse.has=true;});
cvs.addEventListener('pointerdown',ev=>{if(ev.pointerType!=='mouse'||state!=='play')return;mouse.x=ev.clientX/W*2-1;mouse.y=-(ev.clientY/H)*2+1;mouse.has=true;
  if(ev.button===0)atkHeld=true;else if(ev.button===2)cast(player,'s1');});
addEventListener('pointerup',ev=>{if(ev.pointerType==='mouse'&&ev.button===0)atkHeld=false;});
const joy=$('#joy'),jb=$('#jbase'),jk=$('#jknob');let jid=null,jx=0,jy=0;
joy.addEventListener('pointerdown',ev=>{jid=ev.pointerId;jx=ev.clientX;jy=ev.clientY;jb.style.left=jx+'px';jb.style.top=jy+'px';jb.classList.remove('hide');jk.style.transform='';joy.setPointerCapture(jid);});
/* Joystick plus sensible : pleine vitesse dès la moitié du cercle (petite zone morte au centre),
   et si le doigt dépasse le bord, le cercle suit le doigt : on n'est jamais « bloqué » au bord. */
joy.addEventListener('pointermove',ev=>{if(ev.pointerId!==jid)return;let dx=ev.clientX-jx,dy=ev.clientY-jy;const m=52,l=Math.hypot(dx,dy);
  if(l>m){const k=(l-m)/l;jx+=dx*k;jy+=dy*k;dx-=dx*k;dy-=dy*k;jb.style.left=jx+'px';jb.style.top=jy+'px';}
  jk.style.transform=`translate(${dx}px,${dy}px)`;const L=Math.min(l,m),sp=L<5?0:Math.min(1,(L-5)/(m*.5-5));
  if(sp)joyV.set(dx/L*sp,0,dy/L*sp);else joyV.set(0,0,0);});
const jend=ev=>{if(ev.pointerId!==jid)return;jid=null;joyV.set(0,0,0);jb.classList.add('hide');};
joy.addEventListener('pointerup',jend);joy.addEventListener('pointercancel',jend);joy.addEventListener('lostpointercapture',jend);
/* Le joystick se bloquait : si le doigt était encore posé quand la partie finissait (ou à la mort), le jeu croyait
   le doigt toujours là et refusait les suivants. Maintenant un nouveau doigt reprend toujours la main, et tout est
   remis à zéro dès que le joystick est caché ou que l'appli passe en arrière-plan. */
const joyReset=()=>{jid=null;joyV.set(0,0,0);jb.classList.add('hide');};
new MutationObserver(()=>{if(joy.classList.contains('hide'))joyReset();}).observe(joy,{attributes:true,attributeFilter:['class']});
document.addEventListener('visibilitychange',()=>{if(document.hidden)joyReset();});
const press=(id,fn)=>$(id).addEventListener('pointerdown',ev=>{ev.preventDefault();ev.stopPropagation();fn();});
press('#b-dodge',()=>player&&cast(player,'dodge'));press('#b-lock',cycleLock);
const lockRing=new THREE.Group();lockRing.visible=false;scene.add(lockRing);
for(let k=0;k<4;k++){const a=add(new THREE.RingGeometry(1.05,1.32,16,1,k*Math.PI/2+.25,Math.PI/2-.5),addMat(0xffd23a),0,0,0,lockRing);a.rotation.x=-Math.PI/2;}
{const inner=add(new THREE.RingGeometry(.82,.9,40),addMat(0xfff0b0),0,0,0,lockRing);inner.rotation.x=-Math.PI/2;inner.material.opacity=.7;}
const reticle=add(new THREE.RingGeometry(.35,.45,24),addMat(0x9fe6ff),0,.06,0);reticle.rotation.x=-Math.PI/2;reticle.visible=false;reticle.material.opacity=.7;
function setLock(t){if(locked&&locked.lbl)locked.lbl.classList.remove('tgt');locked=t;lockRing.visible=!!t;
  if(t){t.lbl.classList.add('tgt');$('#tname').textContent=`Cible : ${t.name}`;sfx('click');if(typeof tutoEv==='function')tutoEv('lock');}
  $('#tcard').classList.toggle('hide',!t);$('#b-lock').classList.toggle('on',!!t);}
function cycleLock(){if(!player)return;const list=ents.filter(o=>o.team!==player.team&&!o.dead).sort((a,b)=>flat(a.pos,player.pos)-flat(b.pos,player.pos));
  if(!list.length){setLock(null);toast('Aucun ennemi à cibler');return;}const i=list.indexOf(locked);const nx=i===list.length-1?null:list[i+1];setLock(nx);if(!nx)toast('Ciblage annulé : visée automatique');}
$('#tx').addEventListener('pointerdown',ev=>{ev.preventDefault();ev.stopPropagation();setLock(null);});
const ray=new THREE.Raycaster(),plane=new THREE.Plane(new V3(0,1,0),0),hitP=new V3();
// Tir anticipé : on vise là où la cible sera quand le projectile arrivera (sinon une cible qui court l'esquive toujours)
const PRJ_SP={mage:24,archer:34,necro:22};
function leadAim(e,t){const sp=PRJ_SP[e.cls]&&PRJ_SP[e.cls]*(e.cls==='archer'?(e.mod&&e.mod.prjSp)||1:1);e.aim.copy(t.pos);if(!sp||!t.vel)return;
  let T=flat(t.pos,e.pos)/sp;for(let i=0;i<2;i++)T=Math.hypot(t.pos.x+t.vel.x*T-e.pos.x,t.pos.z+t.vel.z*T-e.pos.z)/sp;T=Math.min(T,.8);
  e.aim.x+=t.vel.x*T;e.aim.z+=t.vel.z*T;}
function playerInput(){const e=player;
  let x=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0),z=(keys.KeyS||keys.ArrowDown?1:0)-(keys.KeyW||keys.ArrowUp?1:0);
  e.mv.set(x,0,z);if(e.mv.lengthSq()>1)e.mv.normalize();if(joyV.lengthSq()>.0004)e.mv.copy(joyV);
  if(aimQ){aimQ.t-=1/60;e.aim.set(e.pos.x+aimQ.x*aimQ.d,0,e.pos.z+aimQ.z*aimQ.d);if(cast(e,aimQ.slot)||aimQ.t<=0)aimQ=null;}
  else if(aimOv){e.aim.set(e.pos.x+aimOv.x*aimOv.d,0,e.pos.z+aimOv.z*aimOv.d);}
  else if(locked&&!locked.dead){leadAim(e,locked);}
  else if(!touch&&mouse.has){ray.setFromCamera(mouse,cam);if(ray.ray.intersectPlane(plane,hitP))e.aim.copy(hitP);}
  else{let best=null,bd=MELEE.includes(e.cls)?7.5:Math.max(16,aimShape(e,'atk').len+3);   // visée auto : jusqu'à la portée réelle de l'attaque
    for(const o of ents)if(o.team!==e.team&&!o.dead&&!hiddenFrom(o,e)){const d=flat(o.pos,e.pos);if(d<bd){bd=d;best=o;}}
    if(best)leadAim(e,best);else{const f=e.mv.lengthSq()>.01?Math.atan2(e.mv.x,e.mv.z):e.face;e.aim.set(e.pos.x+Math.sin(f)*8,0,e.pos.z+Math.cos(f)*8);}}
  if(atkHeld)cast(e,'atk');aimTick();}

/* ---------- visée par glissement (comme Brawl Stars) ----------
   Sur écran tactile : appuyer brièvement = visée automatique (comme avant).
   Glisser depuis un bouton d'attaque ou de compétence = viser à la main : un tracé au sol montre la direction
   et la portée, l'action part au relâchement. Ramener le doigt au centre du bouton annule. */
let aimOv=null,aimHold=0,aimDrag=true;try{aimDrag=localStorage.getItem('fa-aimdrag')!=='0';}catch(err){}
const AIM_DEAD=12,AIM_LOCK=48,AIM_FULL=70,ATK_HOLD=.13;   // AIM_LOCK : avec une cible verrouillée, il faut un vrai glissement pour viser à la main   // ATK_HOLD : délai avant le tir automatique, le temps de voir si le doigt glisse pour viser
let aimQ=null;   // tir visé en attente : part dès que la recharge le permet (au lieu d'être perdu)
// Forme du tracé selon la classe et l'action : ligne (projectile, charge), cône (coup d'épée, volée), cercle (zone autour de soi), cible (zone à distance).
function aimShape(e,slot){const m=e.mod||{range:1,s1R:1,s2R:1,volley:5};
  return ({guerrier:{atk:{t:'cone',len:2.9,ang:1.25},s1:{t:'self',r:3.9},s2:{t:'line',len:8.6,w:1.5}},
    mage:{atk:{t:'line',len:14,w:.8},s1:{t:'target',max:12,r:3.2*m.s1R},s2:{t:'self',r:5.4*m.s2R}},
    assassin:{atk:{t:'cone',len:2.5,ang:1.2},s1:{t:'line',len:6,w:1.2},s2:{t:'cone',len:11,ang:((m.daggers-1)/2)*.16+.08}},
    ronin:{atk:{t:'cone',len:3.1,ang:1.4},s1:{t:'line',len:7.3,w:1.6},s2:{t:'self',r:1.8}},
    necro:{atk:{t:'line',len:13,w:.8},s1:{t:'cone',len:12,ang:.9},s2:{t:'target',max:11,r:3*m.s2R}},
    archer:{atk:{t:'line',len:16*m.range,w:.7},s1:{t:'cone',len:13*m.range,ang:((m.volley-1)/2)*.15+.08},s2:{t:'line',len:18*m.range,w:.6}}})[e.cls][slot];}
const aimG=new THREE.Group();aimG.visible=false;scene.add(aimG);
const aimMatF=addMat(0x9fe6ff),aimMatE=addMat(0xffffff);aimMatF.opacity=.32;aimMatE.opacity=.75;
const aimLine=add(new THREE.PlaneGeometry(1,1).translate(0,.5,0),aimMatF,0,0,0,aimG);aimLine.rotation.x=-Math.PI/2;
const aimTip=add(new THREE.PlaneGeometry(1,.12).translate(0,0,0),aimMatE,0,0,0,aimG);aimTip.rotation.x=-Math.PI/2;
let aimConeGeo=null,aimConeKey='';const aimCone=add(new THREE.BufferGeometry(),aimMatF,0,0,0,aimG);aimCone.rotation.x=-Math.PI/2;
const aimCirc=add(new THREE.CircleGeometry(1,40),aimMatF,0,0,0,aimG);aimCirc.rotation.x=-Math.PI/2;
const aimRing=add(new THREE.RingGeometry(.94,1,48),aimMatE,0,0,0,aimG);aimRing.rotation.x=-Math.PI/2;
let aimSt=null; // {slot,id,x0,y0,dx,dy,on,btn}
function aimTick(){if(aimHold>0){aimHold-=1/60;if(aimHold<=0&&!aimSt)aimOv=null;}
  else if(!aimSt&&!aimQ&&aimOv)aimOv=null;   // sécurité : plus aucune visée en cours → le héros ne reste jamais tourné vers une ancienne direction
  if(!aimSt||!aimSt.on||!player||player.dead){aimG.visible=false;return;}
  const e=player,sh=aimShape(e,aimSt.slot),l=Math.hypot(aimSt.dx,aimSt.dy),k=Math.min(1,l/AIM_FULL),dx=aimSt.dx/l,dz=aimSt.dy/l;
  const cancel=l<AIM_DEAD;aimMatF.color.set(cancel?0xff6a5a:0x9fe6ff);aimMatE.color.set(cancel?0xff9a8a:0xffffff);
  aimG.visible=true;aimG.position.set(e.pos.x,.07,e.pos.z);aimG.rotation.y=Math.atan2(dx,dz);
  aimLine.visible=aimTip.visible=aimCone.visible=aimCirc.visible=aimRing.visible=false;
  let dist=8;
  if(sh.t==='line'){aimLine.visible=aimTip.visible=true;aimLine.scale.set(sh.w,sh.len,1);aimLine.position.set(0,0,0);aimLine.rotation.z=Math.PI;aimTip.scale.set(sh.w*1.3,1,1);aimTip.position.set(0,.01,sh.len);dist=sh.len;}
  else if(sh.t==='cone'){aimCone.visible=true;const key=sh.len.toFixed(2)+'|'+sh.ang.toFixed(2);
    if(key!==aimConeKey){aimConeKey=key;if(aimConeGeo)aimConeGeo.dispose();aimConeGeo=new THREE.CircleGeometry(sh.len,24,Math.PI/2-sh.ang,sh.ang*2);aimCone.geometry=aimConeGeo;}
    aimCone.rotation.z=Math.PI;dist=sh.len;}
  else if(sh.t==='self'){aimCirc.visible=aimRing.visible=true;aimG.rotation.y=0;aimCirc.scale.setScalar(sh.r);aimRing.scale.setScalar(sh.r);aimCirc.position.set(0,0,0);aimRing.position.set(0,.01,0);dist=2;}
  else{dist=Math.max(1.5,sh.max*k);aimLine.visible=aimCirc.visible=aimRing.visible=true;aimLine.scale.set(.18,dist,1);aimLine.rotation.z=Math.PI;
    aimCirc.scale.setScalar(sh.r);aimRing.scale.setScalar(sh.r);aimCirc.position.set(0,0,dist);aimRing.position.set(0,.01,dist);}
  if(!cancel)aimOv={x:dx,z:dz,d:dist};else aimOv=null;}
function aimRelease(fire){const st=aimSt;if(!st)return;if(st.on&&fire)aimTick();aimSt=null;aimG.visible=false;st.btn.classList.remove('aiming');
  if(st.slot==='atk')atkHeld=false;
  if(!fire){aimOv=null;aimHold=0;return;}   // appui interrompu (geste de l'iPhone, 2e doigt…) : on oublie la direction visée (avant : le héros restait tourné vers elle)
  if(!player)return;
  if(!st.on){if(st.slot==='atk'&&st.auto)return;if(st.slot==='atk'&&mode==='online'){atkHeld=true;setTimeout(()=>{if(!aimSt)atkHeld=false;},160);return;}cast(player,st.slot);return;}          // appui bref : visée automatique (un tir, même très bref)
  const l=Math.hypot(st.dx,st.dy);if(l<AIM_DEAD){aimOv=null;toast('Visée annulée');return;}
  if(aimOv){player.aim.set(player.pos.x+aimOv.x*aimOv.d,0,player.pos.z+aimOv.z*aimOv.d);
    if(mode==='online'){aimHold=.35;if(st.slot==='atk'){atkHeld=true;setTimeout(()=>{if(!aimSt)atkHeld=false;},160);}else cast(player,st.slot);}
    else{if(!cast(player,st.slot))aimQ={slot:st.slot,x:aimOv.x,z:aimOv.z,d:aimOv.d,t:.6};aimHold=.12;}}}
function aimBtn(sel,slot){const b=$(sel);
  b.addEventListener('pointerdown',ev=>{ev.preventDefault();ev.stopPropagation();if(!player)return;
    if(aimSt){if(performance.now()-(aimSt.t||0)<1500)return;aimRelease(false);}   // visée restée accrochée (doigt perdu, plus aucun mouvement) : elle ne bloque plus les boutons
    aimSt={slot,id:ev.pointerId,x0:ev.clientX,y0:ev.clientY,dx:0,dy:0,on:false,btn:b,t:performance.now()};try{b.setPointerCapture(ev.pointerId);}catch(err){}
    if(slot==='atk'){aimSt.auto=true;atkHeld=true;}});   // l'attaque part dès que le doigt touche le bouton (avant : au relâchement → impression de retard) ; glisser passe ensuite en visée manuelle
  b.addEventListener('pointermove',ev=>{if(!aimSt||ev.pointerId!==aimSt.id)return;aimSt.t=performance.now();aimSt.dx=ev.clientX-aimSt.x0;aimSt.dy=ev.clientY-aimSt.y0;
    if(!aimSt.on&&aimDrag&&Math.hypot(aimSt.dx,aimSt.dy)>(locked&&!locked.dead?AIM_LOCK:AIM_DEAD)){aimSt.on=true;b.classList.add('aiming');if(slot==='atk')atkHeld=false;}});
  b.addEventListener('pointerup',ev=>{if(aimSt&&ev.pointerId===aimSt.id)aimRelease(true);});
  b.addEventListener('pointercancel',ev=>{if(aimSt&&ev.pointerId===aimSt.id)aimRelease(false);});
  b.addEventListener('lostpointercapture',ev=>{if(aimSt&&ev.pointerId===aimSt.id&&aimSt.btn===b)aimRelease(false);});}
aimBtn('#b-atk','atk');aimBtn('#b-s1','s1');aimBtn('#b-s2','s2');
// remise à zéro de la visée : fin de partie, mort, appli en arrière-plan (sinon le héros pouvait rester tourné vers un endroit, boutons bloqués)
function aimReset(){if(aimSt)aimSt.btn.classList.remove('aiming');aimSt=null;aimOv=null;aimQ=null;aimHold=0;aimG.visible=false;atkHeld=false;}
{const pd=$('#b-atk').closest('#pad')||$('#b-atk').parentElement;new MutationObserver(()=>{if(pd.classList.contains('hide'))aimReset();}).observe(pd,{attributes:true,attributeFilter:['class']});}
document.addEventListener('visibilitychange',()=>{if(document.hidden)aimReset();});
function aimOptTxt(){const b=$('#aimopt');if(b)b.textContent=`Visée par glissement : ${aimDrag?'activée':'désactivée'}`;}
if($('#aimopt')){$('#aimopt').classList.toggle('hide',!touch);aimOptTxt();$('#aimopt').addEventListener('click',()=>{aimDrag=!aimDrag;try{localStorage.setItem('fa-aimdrag',aimDrag?'1':'0');}catch(err){}aimOptTxt();});}

/* ---------- boucle ---------- */
const camT=new V3();let menuA=0,last=performance.now(),clock=0;
const lerpA=(a,b,t)=>{let d=((b-a+Math.PI)%TAU+TAU)%TAU-Math.PI;return a+d*t;};
function updEnt(e,dt){const h=e.h;if(h.anim)heroAnimate(e,dt);
  if(e.net){if(!netEnt(e,dt))return;}else{
  if(e.dead){h.rig.rotation.x=Math.max(-Math.PI/2,h.rig.rotation.x-dt*6);e.respawn-=dt;e.lbl.style.display='none';
    if(e.respawn<=0&&state==='play'){if(e.monster)e.gone=true;else if(mode==='coop'||mode==='boss')place(e,new V3(rnd(3),0,rnd(3)+(mode==='boss'?7:0)));else spawn(e);}return;}
  for(const k in e.cd)e.cd[k]=Math.max(0,e.cd[k]-dt);
  e.stun-=dt;e.slow-=dt;e.inv-=dt;e.ghost-=dt;e.flash-=dt;e.whirl-=dt;e.animT-=dt;e.invis-=dt;e.reveal-=dt;e.parry-=dt;
  if(e.poison){const P=e.poison;P.t-=dt;P.acc+=dt;if(P.acc>=.5){P.acc=0;hit(P.src,e,Math.max(1,Math.round(P.dps*.5)),{dot:true});}if(P.t<=0)e.poison=null;}
  if(e.dead)return;
  e.en=Math.min(e.C.en,e.en+dt*12*e.mod.enRegM);
  const ox=e.pos.x,oz=e.pos.z;
  if(e.dash){const D=e.dash;e.pos.addScaledVector(D.dir,D.sp*dt);D.t-=dt;
    spawnP(new V3(e.pos.x,1,e.pos.z),D.kind==='charge'?fxc(e,0xffb040):D.kind==='iai'?fxc(e,0xff6a5a):0xbfe8ff,new V3(rnd(.5),.5,rnd(.5)),.3,.7);
    if(D.kind==='iai')for(const o of ents)if(o.team!==e.team&&!o.dead&&!D.hit.has(o)&&flat(e.pos,o.pos)<1.7){D.hit.add(o);hit(e,o,40*e.mod.s1Dmg,{kb:D.dir,kbF:.6});slashFx(o,D.dir,0xff6a5a);}
    if(D.kind==='charge')for(const o of ents)if(o.team!==e.team&&!o.dead&&!D.hit.has(o)&&flat(e.pos,o.pos)<1.3){D.hit.add(o);hit(e,o,28*e.mod.s2Dmg,{stun:1.1,kb:D.dir,kbF:1.6});ringFx(o.pos,.3,1.8,0xffe08a,.3,1);D.t=0;shake=Math.max(shake,e.isPlayer?.2:0);}
    if(D.t<=0)e.dash=null;}
  else if(e.stun<=0){const sp=e.C.speed*e.spdM*(e.slow>0?.5:1)*(e.animT>0&&e.animType!=='whirl'?.55:1);e.pos.addScaledVector(e.mv,sp*dt);}
  e.pos.addScaledVector(e.kb,dt);e.kb.multiplyScalar(Math.exp(-9*dt));
  {const q=CARTES.pushOut(OBST,e.pos.x,e.pos.z,e.rad||.45);e.pos.x=q.x;e.pos.z=q.z;}
  const dc=Math.hypot(e.pos.x,e.pos.z);if(dc>R-.8){e.pos.x*=(R-.8)/dc;e.pos.z*=(R-.8)/dc;}
  if(dt>0)e.vel.set((e.pos.x-ox)/dt,0,(e.pos.z-oz)/dt);   // dt=0 pendant le chargement : 0/0 donnait NaN et rendait les adversaires invisibles pour tout le combat
  if(e.stun<=0&&!e.dash){const ax=e.aim.x-e.pos.x,az=e.aim.z-e.pos.z;
    if(e.isPlayer&&(aimOv||locked||(!touch&&mouse.has)))e.face=Math.atan2(ax,az);
    else if(e.animT>0||(!e.isPlayer&&e.ai.target))e.face=Math.atan2(ax,az);
    else if(e.mv.lengthSq()>.01)e.face=Math.atan2(e.mv.x,e.mv.z);}
  else if(e.dash)e.face=Math.atan2(e.dash.dir.x,e.dash.dir.z);
  }
  // animation
  h.root.position.copy(e.pos);{const r0=h.root.rotation.y,f=Number.isFinite(e.face)?e.face:0;h.root.rotation.y=Number.isFinite(r0)?lerpA(r0,f,1-Math.exp(-18*dt)):f;}
  const sp=Math.min(e.vel.length(),12),amt=Math.min(1,sp/4);e.phase+=dt*sp*1.5;
  const sw=Math.sin(e.phase);h.legs[0].rotation.x=sw*.75*amt;h.legs[1].rotation.x=-sw*.75*amt;
  let ra=-sw*.5*amt,la=sw*.5*amt,rz=0,lz=0;
  if(e.animT>0){const k=1-e.animT/e.animD;
    if(e.animType==='slash'){ra=-2.7+k*2.6;rz=-.4+k*.8;}
    else if(e.animType==='cast'){ra=-1.5;}
    else if(e.animType==='shoot'){la=-1.55;ra=-1.35+k*.4;}
    else if(e.animType==='nova'){ra=la=-2.6;}
    else if(e.animType==='charge'){la=-1.4;ra=-.2;}
    else if(e.animType==='whirl'){ra=la=-1.5;rz=-.9;lz=.9;}}
  if(e.stun>0){ra=la=.2;}
  h.arms[0].rotation.set(ra,0,rz);h.arms[1].rotation.set(la,0,lz);
  h.rig.rotation.y=e.whirl>0?h.rig.rotation.y+dt*26:0;
  h.rig.rotation.x=e.stun>0?Math.sin(clock*20)*.06:0;
  h.rig.position.y=Math.abs(sw)*.07*amt;
  if(h.bst)beastPose(e,h,dt);   // créatures du mode Boss (js/boss.js, js/betes.js)
  // ennemi à moitié caché (buisson, invisibilité) : il luit en violet pour qu'on le repère quand même de près
  const sh=e._semi&&player&&e.team!==player.team,em=(e.flash>0?1:e.slow>0?.45:e.stun>0?.3:sh?.45+.25*Math.sin(clock*7):0)*(h.bst?.35:1),ec=e.flash>0?0xffffff:e.slow>0?0x4fb8ff:sh?0xb070ff:0xffd060;
  for(const m of h.mats)if(m.emissive){m.emissive.setHex(ec);m.emissiveIntensity=em;}   // certaines matières (or poli, plumes) ne s'allument pas : on les saute
  if(h.orb)h.orb.scale.setScalar(1+Math.sin(clock*6)*.12);
  h.root.visible=!(e.ghost>0&&Math.floor(clock*16)%2);
  if(e.stun>0&&Math.random()<.3)spawnP(new V3(e.pos.x+rnd(.4),2.5,e.pos.z+rnd(.4)),0xffe07a,new V3(0,.6,0),.4,.3);
  if(h.spin)h.spin.rotation.y+=dt*2.4;if(h.wings)for(const [g,sd,b] of h.wings)g.rotation.y=b+Math.sin(clock*3.2)*.22*sd;
  if(h.aura)auraTick(h.aura,dt,clock);if(h.glow)h.glow.material.opacity=.65+.35*Math.sin(clock*5);
  if(h.specCol!=null&&Math.random()<h.specRate)spawnP(new V3(e.pos.x+rnd(.5),.4+Math.random()*1.8,e.pos.z+rnd(.5)),h.specCol,new V3(0,.8,0),.6,.3);
  if(e.auraCol!=null&&Math.random()<(touch?.45:.8)){const a=Math.random()*TAU,r=.55+Math.random()*.35;spawnP(new V3(e.pos.x+Math.cos(a)*r,.1+Math.random()*.4,e.pos.z+Math.sin(a)*r),e.auraCol,new V3(-Math.sin(a)*.6,1.5+Math.random(),Math.cos(a)*.6),.8,.45);}
  if(e.slow>0&&Math.random()<.25)spawnP(new V3(e.pos.x+rnd(.5),.4+Math.random()*1.8,e.pos.z+rnd(.5)),0x9fe8ff,new V3(0,.3,0),.5,.35);
  // étiquette
  tv.set(e.pos.x,2.75,e.pos.z).project(cam);
  // nom caché tant que le squelette sort de terre ou hors de l'écran ; on ne réécrit la page que si quelque chose a changé (sinon le téléphone rame)
  const ugr=e.monster&&h.anim&&h.anim.hold>0,ls=e.lbl.style;
  if(tv.z<1&&!ugr&&tv.x>-1.25&&tv.x<1.25&&tv.y>-1.25&&tv.y<1.25){if(ls.display)ls.display='';
    const tr=`translate(${Math.round((tv.x*.5+.5)*W)}px,${Math.round((-tv.y*.5+.5)*H)}px) translate(-50%,-100%)`;if(e._lt!==tr){ls.transform=tr;e._lt=tr;}
    const w=Math.round(e.hp/e.maxHp*100)+'%';if(e._lw!==w){e.bar.style.width=w;e._lw=w;}}
  else if(ls.display!=='none')ls.display='none';}
function separate(){for(let i=0;i<ents.length;i++)for(let j=i+1;j<ents.length;j++){const a=ents[i],b=ents[j];if(a.dead||b.dead)continue;
  const dx=b.pos.x-a.pos.x,dz=b.pos.z-a.pos.z,d=Math.hypot(dx,dz),mr=a.rad+b.rad;if(d<mr&&d>0){const p=(mr-d)/2/d;a.pos.x-=dx*p;a.pos.z-=dz*p;b.pos.x+=dx*p;b.pos.z+=dz*p;}}}
function updProj(dt){for(let i=projs.length-1;i>=0;i--){const p=projs[i],m=p.m;
  if(p.homing){let best=null,bd=9;for(const o of ents)if(o.team!==p.owner.team&&!o.dead&&!hiddenFrom(o,p.owner)){const d=flat(m.position,o.pos);if(d<bd){bd=d;best=o;}}
    if(best){const want=new V3(best.pos.x-m.position.x,0,best.pos.z-m.position.z).normalize();p.d.lerp(want,1-Math.exp(-5*dt)).normalize();}}
  if(!p.gl){p.gl=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:p.col,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true}));p.gl.scale.setScalar(p.trail<1?1.1:2.2);m.add(p.gl);}   // halo autour du projectile
  m.position.addScaledVector(p.d,p.sp*dt);p.left-=p.sp*dt;
  if(Math.random()<p.trail)spawnP(m.position,p.col,new V3(rnd(.4),rnd(.4),rnd(.4)),.3,.6);
  if(Math.random()<p.trail*.6)spawnP(m.position.clone().addScaledVector(p.d,-.3),0xffffff,new V3(rnd(.6),rnd(.6),rnd(.6)),.22,.28,0,sparkTex);
  let dead=p.left<=0||Math.hypot(m.position.x,m.position.z)>R;
  if(CARTES.hitsObst(OBST,m.position.x,m.position.z))dead=true;
  if(!dead)for(const o of ents)if(o.team!==p.owner.team&&!o.dead&&!p.hitS.has(o)&&flat(m.position,o.pos)<.35+o.rad){p.hitS.add(o);hit(p.owner,o,p.dmg,{kb:p.d,kbF:.4,slow:p.slow,poison:p.poison,drain:p.drain});
    if(!p.pierce){dead=true;break;}burst(m.position,p.col,8,3,m.position.y,.5,.3);}
  if(dead){burst(m.position,p.col,10,4,m.position.y,.5,.35);ringFx({x:m.position.x,z:m.position.z},.2,1.1,p.col,.22,m.position.y);scene.remove(m);if(p.gl)p.gl.material.dispose();projs.splice(i,1);}}}
function updFx(dt){
  PTS.glow.n=PTS.spark.n=0;const sc=renderer.getDrawingBufferSize(PSZ).y/(2*Math.tan(cam.fov*Math.PI/360));
  for(let i=parts.length-1;i>=0;i--){const p=parts[i];p.life-=dt;if(p.life<=0){parts.splice(i,1);continue;}
    p.p.addScaledVector(p.v,dt);p.v.y-=p.grav*dt;if(p.spin)p.rot+=p.spin*dt;const k=p.life/p.max,S=p.S,j=S.n++;
    S.pos[j*3]=p.p.x;S.pos[j*3+1]=p.p.y;S.pos[j*3+2]=p.p.z;S.col[j*3]=p.r;S.col[j*3+1]=p.g;S.col[j*3+2]=p.b;S.sz[j]=p.size*(.4+k*.6);S.al[j]=k;S.ro[j]=p.rot;}
  for(const S of [PTS.glow,PTS.spark]){S.m.uniforms.uScale.value=sc;S.g.setDrawRange(0,S.n);if(S.n)for(const a of Object.values(S.g.attributes))a.needsUpdate=true;}
  fxL.intensity=Math.max(0,fxL.intensity-dt*9);
  if(kitFlames.length)kitTick(performance.now()/1000);
  if(BUSHG.length)bushTick(performance.now()/1000,dt);
  for(let i=fx.length-1;i>=0;i--){const f=fx[i];f.t+=dt;const k=Math.min(1,f.t/f.dur);f.upd(k);
    if(k>=1){scene.remove(f.m);(f.mat||f.m.material).dispose();if(f.end)f.end();fx.splice(i,1);}}}
function hud(){if(!player)return;const e=player;if(window.deskHud)deskHud();
    for(const s of['atk','s1','s2','dodge']){const b=$('#b-'+s),sk=skOf(e,s);b.style.setProperty('--p',e.cd[s]/sk.cd);
    const t=b.querySelector('.t');if(t)t.textContent=e.cd[s]>0&&s!=='atk'?Math.ceil(e.cd[s]):'';}
  const m=Math.max(0,Math.ceil(matchT));$('#timer').textContent=mode==='coop'?`Vague ${Math.max(1,coop.wave)} / ${WAVES}`:mode==='boss'?`Boss ${bossSel+1} / ${BOSSES.length}`:`${Math.floor(m/60)}:${String(m%60).padStart(2,'0')}`;
  $('#banner').textContent=e.out?'Éliminé : plus de vies':e.dead?`Réapparition dans ${Math.ceil(e.respawn)}`:bannerT>0?bannerMsg:'';}
const monLeft=()=>ents.filter(e=>e.monster&&!e.summon&&!e.dead).length+(coop?coop.queue.length:0);
function banner(t,d){bannerMsg=t;bannerT=d;}
const heroesByDmg=()=>ents.filter(e=>e.team==='hero'&&!e.summon).sort((a,b)=>b.dmgDone-a.dmgDone);
const fmtDmg=n=>n>=10000?(n/1000).toFixed(1).replace('.',',')+' k':String(Math.round(n));
function score(){const el=$('#score');el.textContent='';
  if(mode==='coop'||mode==='boss'){const rows=mode==='boss'?[]:[['Monstres',monLeft()]];for(const h of heroesByDmg())rows.push([h.isPlayer?'Toi':h.name,fmtDmg(h.dmgDone),h.isPlayer]);   // dégâts de chaque héros, en direct
    for(const [t,v,me] of rows){const c=document.createElement('span');c.className='chip'+(me?' me':'');c.textContent=t;const b=document.createElement('b');b.textContent=v;c.appendChild(b);el.appendChild(c);}return;}
  ents.filter(o=>!o.summon).sort(rankCmp).forEach(o=>{const c=document.createElement('span');c.className='chip'+(o.isPlayer?' me':'')+(o.out?' out':'');c.textContent=o.name;
    if(o.lives!=null){const h=document.createElement('i');h.className='lives';h.textContent=o.out?'✖':'♥'.repeat(o.lives);c.appendChild(h);}
    const b=document.createElement('b');b.textContent=o.kills;c.appendChild(b);el.appendChild(c);});}
// Classement : encore en vie d'abord (plus de vies, puis plus d'éliminations), puis les éliminés du dernier au premier sorti.
function rankCmp(a,b){if(!!a.out!==!!b.out)return a.out?1:-1;if(a.out)return (b.outAt||0)-(a.outAt||0);
  return ((b.lives??0)-(a.lives??0))||(b.kills-a.kills)||(a.deaths-b.deaths);}
let pvpEndT=0;
function pvpCheck(){if(state!=='play'||pvpEndT)return;const alive=ents.filter(e=>!e.out&&!e.summon);
  if(alive.length<=1||player.out)pvpEndT=setTimeout(()=>{pvpEndT=0;endGame();},player.out?1600:1100);}

/* ---------- buissons, invisibilité, contournement des murs ---------- */
const MELEE=['guerrier','assassin','ronin'];
const inBushE=e=>BUSHES.length>0&&CARTES.inBush(BUSHES,e.pos.x,e.pos.z);
// Caché pour « viewer » : dans un buisson ou invisible, à plus de 3,2 de distance, et pas révélé (il vient d'attaquer ou d'être touché).
function hiddenFrom(o,viewer){if(!viewer||o.team===viewer.team||o.reveal>0||o.monster)return false;if(!(o.invis>0||inBushE(o)))return false;return flat(o.pos,viewer.pos)>3.2;}
function steer(e){if(e.mv.lengthSq()<.01)return;const ax=e.pos.x+e.mv.x*1.4,az=e.pos.z+e.mv.z*1.4;
  for(const o of OBST){const c=CARTES.closest(o,ax,az);if(Math.hypot(ax-c.x,az-c.z)<o.r+.7){const sx=-e.mv.z*e.ai.strafe,sz=e.mv.x*e.ai.strafe;e.mv.set(e.mv.x*.3+sx,0,e.mv.z*.3+sz).normalize();return;}}}
function visTick(){for(const e of ents){if(e.monster)continue;const hid=player&&e!==player&&hiddenFrom(e,player)&&!e.dead;
    if(hid!==!!e._hid){e._hid=hid;if(hid)e.h.root.visible=false;}if(hid){e.h.root.visible=false;e.lbl.style.display='none';}
    const semi=!hid&&(e.invis>0||inBushE(e))&&!e.dead;if(semi!==!!e._semi){e._semi=semi;for(const m of e.h.mats){m.transparent=semi||m.userData.tr;m.opacity=semi?.62:1;}}}}

/* ---------- flèches au bord de l'écran : montrent où sont les ennemis hors de vue ---------- */
// Pas pour un ennemi caché (buisson, invisibilité) : la flèche trahirait sa cachette. En Horde, seulement les 5 monstres les plus proches.
const EDGE=[],EDGE_V=new THREE.Vector3();
function edgeTick(){let n=0;
  if(state==='play'&&player&&!player.dead){cam.updateMatrixWorld();const list=[];
    for(const e of ents){if(e===player||e.dead||e._hid||e.dummy||e.out||e.team===player.team)continue;
      EDGE_V.set(e.pos.x,1,e.pos.z).project(cam);let x=EDGE_V.x,y=EDGE_V.y;const back=EDGE_V.z>1;if(back){x=-x;y=-y;}
      if(!back&&Math.abs(x)<.96&&Math.abs(y)<.96)continue;                 // déjà visible à l'écran
      list.push([flat(e.pos,player.pos),x,y,e]);}
    list.sort((a,b)=>a[0]-b[0]);
    for(const [d,x,y,e] of list.slice(0,(mode==='coop'||mode==='boss')?5:6)){
      let a=EDGE[n];if(!a){a=document.createElement('div');a.className='edgear';a.innerHTML='<i></i>';labels.appendChild(a);EDGE[n]=a;}n++;
      const m=touch?40:32,hw=W/2-m,hh=H/2-m,px=x*W/2,py=-y*H/2,k=Math.min(hw/Math.max(Math.abs(px),1e-3),hh/Math.max(Math.abs(py),1e-3));
      const s=d<14?1.15:d<24?.95:.75;                                         // plus grosse quand l'ennemi est proche
      a.style.display='';a.style.opacity=d<24?'1':'.7';a.classList.toggle('mon',!!e.monster);
      a.style.transform=`translate(${W/2+px*k}px,${H/2+py*k}px) rotate(${Math.atan2(py,px)}rad) scale(${s})`;}}
  for(let i=n;i<EDGE.length;i++)if(EDGE[i].style.display!=='none')EDGE[i].style.display='none';}

/* ---------- zone finale : se resserre dans les combats longs ---------- */
const ZONE_T0=62,ZONE_T1=18,ZONE_MIN=5;let zoneR=R,zoneDmgT=0,zoneWarn=0;
const zoneMat=addMat(0xb04aff);zoneMat.opacity=.28;const zoneWall=add(new THREE.CylinderGeometry(1,1,5,72,1,true),zoneMat,0,2.5,0);zoneWall.visible=false;
const zoneRingM=addMat(0xd08aff);zoneRingM.opacity=.8;const zoneRing=add(new THREE.RingGeometry(.985,1,96),zoneRingM,0,.07,0);zoneRing.rotation.x=-Math.PI/2;zoneRing.visible=false;
/* Affichage de la zone : compte à rebours avant qu'elle se resserre, alerte, barre de progression, bord rouge si on est dehors. */
let zoneKey='';
function zoneHud(k,out){const el=$('#zone');if(k==null){if(zoneKey){zoneKey='';el.classList.add('hide');$('#zvig').classList.remove('on');$('#zwarn').classList.add('hide');}return;}
  const left=Math.ceil(matchT-ZONE_T0),st=out?'out':left>0?(left<=10?'soon':'wait'):k<1?'act':'fin',txt=out?'Hors de la zone !':left>0?`Zone dans ${Math.floor(left/60)}:${String(left%60).padStart(2,'0')}`:k<1?'La zone se resserre':'Zone finale';
  const key=st+txt;if(key!==zoneKey){zoneKey=key;el.className=st;el.querySelector('svg').innerHTML=st==='wait'?'<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>':ICO.warn;$('#zonet').textContent=txt;}
  $('#zonep').style.width=(left>0?(1-Math.min(1,(matchT-ZONE_T0)/(MATCH-ZONE_T0))):k)*100+'%';$('#zvig').classList.toggle('on',out);}
let zoneAlertT=0;
function zoneAlert(t,sub){const w=$('#zwarn');w.innerHTML=`${svg(ICO.warn)}<div><b></b><span></span></div>`;w.querySelector('b').textContent=t;w.querySelector('span').textContent=sub;
  w.classList.remove('hide','go');void w.offsetWidth;w.classList.add('go');sfx('roar');vib(80);clearTimeout(zoneAlertT);zoneAlertT=setTimeout(()=>w.classList.add('hide'),3200);}
function zoneTick(dt){const on=(mode==='pvp'||mode==='online')&&state==='play';
  if(!on){zoneR=R;zoneWall.visible=zoneRing.visible=false;zoneWarn=0;zoneHud(null);return;}
  if(matchT<=ZONE_T0+10&&zoneWarn===0){zoneWarn=1;zoneAlert('Attention !','La zone se resserre dans 10 secondes');}
  const k=matchT>=ZONE_T0?0:matchT<=ZONE_T1?1:(ZONE_T0-matchT)/(ZONE_T0-ZONE_T1);zoneR=R-(R-ZONE_MIN)*k;
  zoneWall.visible=zoneRing.visible=k>0;zoneWall.scale.set(zoneR,1,zoneR);zoneRing.scale.set(zoneR,zoneR,1);zoneMat.opacity=.2+.1*Math.sin(clock*4);
  if(k>0&&zoneWarn===1){zoneWarn=2;zoneAlert('La zone se resserre !','Reste à l\'intérieur du cercle violet');}
  const out=!!player&&!player.dead&&k>0&&Math.hypot(player.pos.x,player.pos.z)>zoneR;zoneHud(k,out);
  if(player&&!player.dead&&k>0&&Math.hypot(player.pos.x,player.pos.z)>zoneR&&Math.random()<dt*20)spawnP(new V3(player.pos.x,1,player.pos.z),0xc070ff,new V3(rnd(1),1,rnd(1)),.5,.8);
  if(mode==='online')return;                                   // en ligne, le serveur applique les dégâts
  zoneDmgT+=dt;if(zoneDmgT<.5)return;zoneDmgT=0;
  for(const e of ents)if(!e.dead&&!e.monster&&Math.hypot(e.pos.x,e.pos.z)>zoneR){const n=Math.max(5,Math.round(e.maxHp*.035));e.ghost=0;hit(null,e,n,{zone:true});}}

/* ---------- soins : 4 emplacements qui se régénèrent ---------- */
const LIVES=3,HEAL_REGEN=12,HEAL_PCT=.4,HEAL_R=1.2;
const HEAL_POS=[0,1,2,3].map(i=>new V3(Math.cos(i*TAU/4)*7,0,Math.sin(i*TAU/4)*7));
const healMat=new THREE.MeshBasicMaterial({color:0x5dff8a});let healsOn=false;
const heals=HEAL_POS.map(p=>{const g=new THREE.Group();g.position.copy(p);g.visible=false;scene.add(g);
  const cross=new THREE.Group();cross.position.y=1;g.add(cross);
  add(new THREE.BoxGeometry(1,.32,.32),healMat,0,0,0,cross);add(new THREE.BoxGeometry(.32,1,.32),healMat,0,0,0,cross);
  const ringMat=addMat(0x5dff8a);ringMat.opacity=.55;const ring=add(new THREE.RingGeometry(.8,1,32),ringMat,0,.05,0,g);ring.rotation.x=-Math.PI/2;
  const glow=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:0x5dff8a,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,opacity:.7}));glow.scale.setScalar(1.8);cross.add(glow);
  return {p,g,cross,ringMat,on:true,t:0};});
function healsReset(on){healsOn=on;for(const h of heals){h.on=true;h.t=0;h.g.visible=on;h.cross.visible=true;h.ringMat.opacity=.55;}}
function healSet(h,on){if(on===h.on)return;h.on=on;h.cross.visible=on;h.ringMat.opacity=on?.55:.12;if(on){ringFx(h.p,.3,1.6,0x5dff8a,.45);h.cross.scale.setScalar(.2);}}
function healNear(e,max){let best=null,bd=max;for(const h of heals)if(h.on&&healsOn){const d=flat(e.pos,h.p);if(d<bd){bd=d;best=h;}}return best;}
function healFx(e,n){burst(e.pos,0x5dff8a,22,4,1.2,.6,.5);ringFx(e.pos,.4,2.2,0x5dff8a,.45);floatText(e,'+'+n,'#6dff9a');sfx('heal',e);}
function healsTick(dt){if(!healsOn)return;
  for(const h of heals){h.cross.position.y=1+Math.sin(clock*3+h.p.x)*.15;h.cross.rotation.y+=dt*1.6;if(h.cross.scale.x<1)h.cross.scale.setScalar(Math.min(1,h.cross.scale.x+dt*3));
    if(mode==='online')continue;                                   // en ligne, le serveur décide
    if(!h.on){h.t-=dt;if(h.t<=0)healSet(h,true);continue;}
    for(const e of ents)if(!e.dead&&!e.monster&&!e.dummy&&e.hp<e.maxHp&&flat(e.pos,h.p)<HEAL_R){
      const n=Math.round(Math.min(e.maxHp-e.hp,e.maxHp*HEAL_PCT));e.hp+=n;healFx(e,n);h.t=HEAL_REGEN;healSet(h,false);break;}}}
let scoreSig='';
function loop(now){requestAnimationFrame(loop);let dt=Math.min(.05,(now-last)/1000);gfxTick(Math.min(.25,(now-last)/1000));last=now;clock+=dt;
  if(window.FA_HOLD||window.FA_PAUSE)dt=0;   // écran de chargement encore affiché : le combat attend (voir depart.js)
  hitstop=0;   // plus de ralenti à l'impact : avec beaucoup de monstres (vagues 6 à 10) il se déclenchait sans arrêt et donnait une impression de lag
  for(const [m,op] of runeMats)m.opacity=op*(.75+.25*Math.sin(clock*2));
  motes.rotation.y+=dt*.03;
  if(state==='play'){if(mode==='pvp'){matchT-=dt;if(matchT<=0)endGame();}
    playerInput();for(const e of ents)if(!e.isPlayer&&!e.dead&&!e.dummy&&!e.net)(e.monster?thinkMon:think)(e,dt);
    for(const e of ents)updEnt(e,dt);if(mode!=='online')separate();updProj(dt);if(net)netFrame(dt);
    if(ents.some(e=>e.gone)){for(const e of ents)if(e.gone){scene.remove(e.h.root);freeObj(e.h.root);e.lbl.remove();if(locked===e)setLock(null);}ents=ents.filter(e=>!e.gone);}
    healsTick(dt);zoneTick(dt);visTick();
    if(mode==='boss'&&state==='play')bossTick(dt);
    if(mode==='coop'&&state==='play')coopTick(dt);
    if(mode==='train'&&state==='play')trainTick(dt);
    if(intro&&!intro.i){intro.dist+=player.vel.length()*dt;if(intro.dist>3)tutoEv('move');}
    if(mode==='tuto'&&tuto&&!tuto.done&&TSTEPS[tuto.i].k==='move'){tuto.dist+=player.vel.length()*dt;if(tuto.dist>6)tutoEv('move');}
    bannerT-=dt;
    const sig=(mode==='coop'||mode==='boss')?`${coop?coop.wave:'b'}|${monLeft()}|`+heroesByDmg().map(h=>h.name+fmtDmg(h.dmgDone)).join():ents.map(e=>e.kills+':'+e.lives).join();if(sig!==scoreSig){scoreSig=sig;score();}hud();}
  else if(state==='end'){for(const e of ents)updEnt(e,dt*.25);}
  updFx(dt);
  if(locked){lockRing.position.set(locked.pos.x,.08,locked.pos.z);lockRing.rotation.y+=dt*1.6;const sc=(locked.monster?MON[locked.kind].scale:1)*(1+Math.sin(clock*6)*.06);lockRing.scale.setScalar(sc);$('#thp').style.width=(locked.hp/locked.maxHp*100)+'%';}
  reticle.visible=state==='play'&&!touch&&mouse.has&&player&&!player.dead&&!locked;if(reticle.visible)reticle.position.set(player.aim.x,.06,player.aim.z);
  if(state==='menu'){menuA+=dt*.08;camT.set(0,0,0);cam.position.set(Math.sin(menuA)*30,19,Math.cos(menuA)*30);cam.lookAt(0,0,0);}
  else{camT.lerp(player.pos,1-Math.exp(-8*dt));shake=Math.max(0,shake-dt);
    const D=window.deskCam?deskCam(dt):null,cx=camT.x+(D?D.lx:0),cz=camT.z+(D?D.lz:0);   // ordinateur : la caméra regarde un peu vers la souris
    cam.position.set(cx+rnd(shake*.6),camT.y+19*camDist,cz+12.5*camDist+rnd(shake*.6));cam.lookAt(cx,camT.y+.8,cz);if(D)deskShadow();}
  edgeTick();if(state==='menu'&&typeof roomRender==='function'&&roomRender(dt))return;renderer.render(scene,cam);}
keep(waveGeo,slashGeo,orbGeo,orbMat,arrowGeo,arrowMat,footGeo,blobGeo,blobMat,bushGeo,capGeo,dotGeo);   // formes communes : jamais libérées
