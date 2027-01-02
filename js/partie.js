/* Fantasy Arena.io · Partie : démarrage, fin de combat et initialisation
   Fichier chargé dans l'ordre par index.html : les fichiers partagent les mêmes variables globales. */

/* ---------- partie ---------- */
const selCls=c=>{if(!owns(c))return openCharBuy(c);chosen=c;save.cls=c;viewCls=null;persist();};
renderPortraits();
document.addEventListener('click',ev=>{const bc0=ev.target.closest('[data-buyc]');if(bc0){audioOn();openCharBuy(bc0.dataset.buyc);return;}
  const cn=ev.target.closest('.cnode');if(cn){audioOn();selCls(cn.dataset.c);sfx('click');renderCards();if(!$('#panel').classList.contains('hide'))renderPanel();return;}
  const sn=ev.target.closest('.snode');if(sn){audioOn();openSheet(sn.dataset.c,sn.dataset.s);return;}
  const bc=ev.target.closest('[data-buyc]');if(bc){audioOn();openCharBuy(bc.dataset.buyc);return;}
  const cb=ev.target.closest('[data-cbuy]');if(cb&&!cb.disabled){buyChar(cb.dataset.cbuy,cb.dataset.cur);}});
/* ---------- achat de personnages (cristaux ou or) ---------- */
function openCharBuy(c){const C=CLASSES[c],P=C.paid,own=owns(c),img=portraitOf(c,{tier:2});
  const sk=['atk','s1','s2'].map(k=>`<li>${svg(ICON[C[k].icon])}<span><b>${k==='atk'?'Attaque':C[k].name}</b></span></li>`).join('');
  const base=CLASSES.guerrier,cmp=(v,ref,u='')=>`${v}${u}${v>ref?` <span style="color:#6dff9a">▲</span>`:''}`;
  const act=own?`<p class="bigtxt">${svg(ICO.check,'mini')} Débloqué</p><button class="go" data-cbuy="${c}" data-cur="play">Choisir</button>`
    :`${c===CARTES.GIFT.cls?`<p class="giftl">${svg(ICO.gift,'mini')} <span>Offert dans ${giftLeft()} ${giftLeft()>1?'combats':'combat'}</span></p>`:''}<div class="row"><button class="go" data-cbuy="${c}" data-cur="cry" ${save.cry<P.cry?'disabled':''}>${svg(ICO.gem,'mini')} ${P.cry} cristaux</button><button class="go alt2" data-cbuy="${c}" data-cur="gold" ${save.gold<P.gold?'disabled':''}>${svg(ICO.coin,'mini')} ${P.gold.toLocaleString('fr-FR')} or</button></div><button class="go alt2" data-try="${c}">${svg(ICO.play,'mini')} Essayer gratuitement</button><p class="sum">Tu as ${svg(ICO.gem,'mini')} ${save.cry} et ${svg(ICO.coin,'mini')} ${save.gold.toLocaleString('fr-FR')}.</p>`;
  $('#sheet').innerHTML=`<div class="dbox">${img?`<div class="sprev big" style="--rc:#b070ff"><img src="${img}" alt="${C.name}"></div>`:''}<h2>${C.name}</h2><p class="sum">${C.desc}</p>
    <ul class="bon"><li>${svg(ICO.heart)}<span>Vie ${cmp(C.hp,base.hp)}</span></li><li>${svg(ICO.boot)}<span>Vitesse ${cmp(C.speed,base.speed)}</span></li>${sk}</ul>${act}<button class="go alt" id="shx">Fermer</button></div>`;
  $('#sheet').classList.remove('hide');}
function buyChar(c,cur){const P=CLASSES[c].paid;
  if(cur==='play'){if(owns(c)){selCls(c);renderCards();$('#sheet').classList.add('hide');if(!$('#panel').classList.contains('hide'))renderPanel();}return;}
  if(owns(c))return;if(cur==='cry'){if(save.cry<P.cry)return;save.cry-=P.cry;}else{if(save.gold<P.gold)return;save.gold-=P.gold;}
  save.chars.push(c);track('purchase',{type:'char',id:c,cur,amount:cur==='cry'?P.cry:P.gold});sfx('chest');
  selCls(c);persist();wallet();renderPortraits();renderCards();toast(`${CLASSES[c].name} débloqué !`);openCharBuy(c);if(!$('#panel').classList.contains('hide'))renderPanel();}
function openSkin(id){const k=SKINS[id],own=save.cos.owned.includes(id),on=save.cos.cls[k.cls]===id,img=portraitOf(k.cls,{tier:0,skinId:id}),rc=RAR[k.r].c;
  const act=own?`<button class="go" data-skq="${id}">${on?'Retirer':'Équiper'}</button>`:`<button class="go" data-skb="${id}" ${save.cry<k.price?'disabled':''}>Acheter · ${svg(ICO.gem,'mini')} ${k.price}</button>`;
  $('#sheet').innerHTML=`<div class="dbox"><div class="sk360" id="sk360" style="--rc:${rc}">${img?`<img src="${img}" alt="Aperçu ${esc(k.n)}">`:''}<span class="sk360t">360°</span></div>
    <div class="chips sk360b"><button data-v3="idle" class="on">Repos</button><button data-v3="run">Course</button><button data-v3="atk">Attaque</button></div><h2>${k.n}</h2><p class="sum"><span class="rchip" style="--rc:${rc}">${RAR[k.r].n}</span> · ${CLASSES[k.cls].name}</p><p>${k.d}</p><p class="sum">Apparence uniquement : aucun avantage en combat. Visible par les autres joueurs en ligne.</p>${act}<button class="go alt" id="shx">Fermer</button></div>`;
  $('#sheet').classList.remove('hide');
  skin360($('#sk360'),k.cls,Object.assign({},myLook(k.cls),{skinId:id}));}
function openCos(id){const c=cosOf(id);if(!c)return;const own=cosOwn(id),on=save.cos[c.type]===id,au=c.type==='aura',wg=c.type==='wing',M=c.arena&&CARTES.MAPS[c.arena];
  const act=!own&&M?`<button class="go" disabled>${svg(ICO.lock,'mini')} Atteins ${M.tro} trophées (${esc(M.n)})</button>`:own?`<button class="go" data-ce="${id}">${on?'Retirer':'Équiper'}</button>`:c.pass?`<button class="go" disabled>${svg(ICO.crown,'mini')} Passe</button>`:`<button class="go" data-cb="${id}" ${save.cry<c.price?'disabled':''}>Acheter · ${svg(ICO.gem,'mini')} ${c.price}</button>`;
  $('#sheet').innerHTML=`<div class="dbox"><div class="sk360" id="sk360" style="--rc:${hex(c.c)}"><span class="sk360t">360°</span></div>
    <div class="chips sk360b"><button data-v3="idle"${au?' class="on"':''}>Repos</button><button data-v3="run">Course</button><button data-v3="atk"${au?'':' class="on"'}>Attaque</button></div><h2>${c.n}</h2><p class="sum">${COST[c.type]} · ${CLASSES[chosen].name}</p>
    <p>${wg?`<b>${c.d}</b><br>Sur le dos de tous tes héros, dans la chambre et en combat. Gratuites : elles se débloquent avec l'arène ${esc(M.n)}.`:au?`${c.d?`<b>${c.d}</b><br>`:''}Lumineuse au sol, autour de ton héros, pendant toute la partie.`:'Couleur de tes attaques et de tes sorts, pour tous tes héros.'}</p><p class="sum">Apparence uniquement : aucun avantage en combat. Visible par les autres joueurs en ligne.</p>${act}<button class="go alt" id="shx">Fermer</button></div>`;
  $('#sheet').classList.remove('hide');
  skin360($('#sk360'),chosen,wg?Object.assign({},myLook(chosen),{wing:id}):myLook(chosen),wg?{}:au?{aura:c.c}:{fx:c.c});}
/* ---------- aperçu 3D à 360° d'un skin ----------
   Même modèle, mêmes matières (mates sur téléphone), même éclairage et mêmes animations qu'en partie.
   Le personnage tourne tout seul ; on le fait pivoter en glissant le doigt. Un seul moteur de rendu, réutilisé. */
let V3D=null;
/* sol de l'aperçu des skins : cercle doré gravé avec les armes de la classe (épées croisées, arc, bâtons, dagues, katanas, faux) */
const FLOOR_EMB={};
/* ban=false : le sol (cercle doré seul) ; ban=true : l'étendard du fond, avec les armes de la classe */
function floorEmblem(cls,ban){const key=ban?'ban:'+cls:'sol';if(FLOOR_EMB[key])return FLOOR_EMB[key];const N=512,cv=document.createElement('canvas');cv.width=N;cv.height=ban?N*2:N;const x=cv.getContext('2d'),C=N/2;
  const G='#e8c050',D='#8a6a20';x.lineJoin=x.lineCap='round';
  if(ban){   // tissu indigo à pointe, bordure dorée, barre de suspension en haut
    const cloth=()=>{x.beginPath();x.moveTo(56,60);x.lineTo(456,60);x.lineTo(456,840);x.lineTo(256,990);x.lineTo(56,840);x.closePath();};
    const gr=x.createLinearGradient(0,60,0,990);gr.addColorStop(0,'#232a66');gr.addColorStop(1,'#12153a');cloth();x.fillStyle=gr;x.fill();
    x.save();x.translate(256,525);x.scale(.86,.88);x.translate(-256,-525);cloth();x.restore();x.strokeStyle=G;x.lineWidth=6;x.stroke();
    x.fillStyle=G;x.fillRect(24,34,464,26);for(const px of[24,488]){x.beginPath();x.arc(px,47,20,0,Math.PI*2);x.fill();}
    x.strokeStyle=D;x.lineWidth=3;x.strokeRect(24,34,464,26);
    const at=(ang,f)=>{x.save();x.translate(C,470);x.scale(.86,.86);x.rotate(ang);f();x.restore();};drawWeapons(x,cls,at,G,D);}
  else{x.strokeStyle=G;x.globalAlpha=1;x.lineWidth=9;x.beginPath();x.arc(C,C,236,0,Math.PI*2);x.stroke();x.lineWidth=3;x.beginPath();x.arc(C,C,214,0,Math.PI*2);x.stroke();
  for(let i=0;i<24;i++){const a=i/24*Math.PI*2,r1=i%2?218:212,r2=232;x.beginPath();x.moveTo(C+Math.cos(a)*r1,C+Math.sin(a)*r1);x.lineTo(C+Math.cos(a)*r2,C+Math.sin(a)*r2);x.stroke();}   // graduations
  }
  const t=new THREE.CanvasTexture(cv);t.encoding=THREE.sRGBEncoding;return FLOOR_EMB[key]=t;}
function drawWeapons(x,cls,at,G,D){const poly=(pts)=>{x.beginPath();pts.forEach(([a,b],i)=>i?x.lineTo(a,b):x.moveTo(a,b));x.closePath();x.fillStyle=G;x.fill();x.strokeStyle=D;x.lineWidth=3;x.stroke();},
    bar=(x0,y0,x1,y1,w)=>{x.strokeStyle=D;x.lineWidth=w+4;x.beginPath();x.moveTo(x0,y0);x.lineTo(x1,y1);x.stroke();x.strokeStyle=G;x.lineWidth=w;x.stroke();},
    dot=(a,b,r)=>{x.beginPath();x.arc(a,b,r,0,Math.PI*2);x.fillStyle=G;x.fill();x.strokeStyle=D;x.lineWidth=3;x.stroke();};
  const sword=L=>{poly([[0,-L],[13,-L+28],[11,40],[-11,40],[-13,-L+28]]);bar(-46,46,46,46,12);bar(0,52,0,100,12);dot(0,110,12);},
    katana=()=>{x.beginPath();x.moveTo(-4,-200);x.quadraticCurveTo(16,-60,8,60);x.lineTo(-6,60);x.quadraticCurveTo(0,-60,-14,-186);x.closePath();x.fillStyle=G;x.fill();x.strokeStyle=D;x.lineWidth=3;x.stroke();dot(1,70,20);bar(1,84,1,150,11);},
    dagger=()=>{poly([[0,-150],[15,-110],[12,20],[-12,20],[-15,-110]]);bar(-34,26,34,26,11);bar(0,30,0,74,11);dot(0,82,10);},
    staff=(orb)=>{bar(0,-170,0,190,11);orb==='skull'?(()=>{dot(0,-186,26);x.fillStyle=D;for(const s of[-1,1]){x.beginPath();x.arc(s*9,-190,6,0,Math.PI*2);x.fill();}})():dot(0,-188,24);bar(-20,-160,20,-160,8);},
    scythe=()=>{bar(0,-180,0,190,10);x.beginPath();x.moveTo(0,-176);x.quadraticCurveTo(-120,-200,-170,-120);x.quadraticCurveTo(-110,-160,-4,-146);x.closePath();x.fillStyle=G;x.fill();x.strokeStyle=D;x.lineWidth=3;x.stroke();};
  const X=(f,a=.62)=>{at(-a,f);at(a,f);};
  ({guerrier:()=>X(()=>sword(200)),ronin:()=>X(katana,.55),assassin:()=>X(dagger,.7),mage:()=>X(()=>staff('orb'),.5),necro:()=>{at(-.5,scythe);at(.5,()=>staff('skull'));},
    archer:()=>{at(0,()=>{x.strokeStyle=D;x.lineWidth=15;x.beginPath();x.arc(0,40,190,Math.PI*1.18,Math.PI*1.82);x.stroke();x.strokeStyle=G;x.lineWidth=11;x.stroke();
      const a0=Math.PI*1.18,a1=Math.PI*1.82;x.strokeStyle=G;x.lineWidth=3;x.beginPath();x.moveTo(Math.cos(a0)*190,40+Math.sin(a0)*190);x.lineTo(Math.cos(a1)*190,40+Math.sin(a1)*190);x.stroke();});
      X(()=>{bar(0,-170,0,170,6);poly([[0,-196],[14,-166],[-14,-166]]);poly([[0,150],[12,182],[0,172],[-12,182]]);},.32);}})[cls]?.();}
const ATK_ANIM={guerrier:'slash',ronin:'slash',assassin:'slash',mage:'cast',necro:'cast',archer:'shoot'};
function skin360(box,cls,look,cx){stop360();if(!box)return;
  try{if(!V3D){const r=new THREE.WebGLRenderer({antialias:true,alpha:true});r.outputEncoding=THREE.sRGBEncoding;r.setPixelRatio(Math.min(devicePixelRatio,2));
      const sc=new THREE.Scene();sc.add(new THREE.HemisphereLight(0x7f98ff,0x22142a,LOWGFX?.6:.85));   // les lumières de l'arène
      const sn=new THREE.DirectionalLight(0xffe0c0,.85);sn.position.set(-10,30,14);sc.add(sn);const pl=new THREE.PointLight(0x3aa8ff,1.2,14);pl.position.set(0,4,2);sc.add(pl);
      const fl=new THREE.Mesh(new THREE.CircleGeometry(1.6,40),std(0x141830));fl.rotation.x=-Math.PI/2;sc.add(fl);
      const em=new THREE.Mesh(new THREE.PlaneGeometry(3.15,3.15),new THREE.MeshBasicMaterial({transparent:true,depthWrite:false}));em.position.y=.006;em.rotation.z=0;fl.add(em);em.rotation.x=0;em.position.set(0,0,.006);fl.em=em;
      const bn=new THREE.Group(),bm=new THREE.MeshBasicMaterial({transparent:true,alphaTest:.05,color:0xb8b8c0});for(const sd of[-1,1]){const b=new THREE.Mesh(new THREE.PlaneGeometry(1.05,2.05),bm);b.position.set(1.3*sd,1.6,-1.6);b.rotation.y=-.18*sd;bn.add(b);}sc.add(bn);bn.material=bm;fl.ban=bn;   // deux étendards en arrière-plan, de chaque côté du héros
      const cam=new THREE.PerspectiveCamera(32,1,.1,60);V3D={r,sc,cam,fl};}
    const W=box.clientWidth||240,H=box.clientHeight||280,v=V3D;v.r.setSize(W,H);v.cam.aspect=W/H;v.cam.updateProjectionMatrix();
    const h=makeHero(cls,0x2f6fd0,0x4fd1ff,null,look);v.sc.add(h.root);
    box.querySelector('img')?.remove();box.prepend(v.r.domElement);
    const st={h,box,mode:cx&&cx.fx!=null?'atk':'idle',ang:.5,drag:null,idleT:0,last:performance.now(),raf:0,atkT:0,fxo:[],n:0};V3D.st=st;
    v.fl.visible=!cx;if(v.fl.em){v.fl.em.material.map=floorEmblem(cls);v.fl.em.material.needsUpdate=true;v.fl.ban.visible=!cx;v.fl.ban.material.map=floorEmblem(cls,true);v.fl.ban.material.needsUpdate=true;}   // sans le sol clair : la vraie couleur des auras et des sorts ressort sur le fond sombre
    for(const ch of h.root.children)if(ch.geometry===blobGeo||ch.geometry===footGeo)ch.visible=false;   // jamais d'anneau lumineux sous le héros dans l'aperçu (on dirait une aura)
    if(cx&&cx.aura!=null)st.aura=auraMesh(h.root,cx.aura);
    if(cx)st.cx=cx;
    const el=v.r.domElement;el.style.touchAction='none';
    el.onpointerdown=ev=>{st.drag={x:ev.clientX,a:st.ang};st.idleT=2.5;try{el.setPointerCapture(ev.pointerId);}catch(e){}};
    el.onpointermove=ev=>{if(st.drag){st.ang=st.drag.a+(ev.clientX-st.drag.x)*.012;st.idleT=2.5;}};
    el.onpointerup=el.onpointercancel=()=>{st.drag=null;};
    $('#sheet').querySelectorAll('[data-v3]').forEach(b=>b.onclick=ev=>{ev.stopPropagation();st.mode=b.dataset.v3;st.atkT=0;
      $('#sheet').querySelectorAll('[data-v3]').forEach(x=>x.classList.toggle('on',x===b));});
    const tick=now=>{if(V3D.st!==st)return;if(!document.body.contains(box)||$('#sheet').classList.contains('hide')){stop360();return;}
      st.raf=requestAnimationFrame(tick);const dt=Math.min(.05,(now-st.last)/1000);st.last=now;
      if(st.idleT>0)st.idleT-=dt;else if(!st.drag)st.ang+=dt*.6;h.root.rotation.y=st.ang;
      const A=h.anim;if(A){const atk=ATK_ANIM[cls];
        if(st.mode==='run')playClip(A,'run',.2);
        else if(st.mode==='atk'){st.atkT-=dt;if(st.atkT<=0){st.atkT=1.1;playClip(A,atk,.06,true,.45);if(st.cx)prevFx(st,cls,v.sc);}}
        else playClip(A,'idle',.2);A.mixer.update(dt);}
      for(const [g,sd,b] of h.wings||[])g.rotation.y=b+Math.sin(now/1000*3.2)*.22*sd;   // comme en partie
      if(h.spin)h.spin.rotation.y+=dt*2.4;if(h.glow)h.glow.material.opacity=.65+.35*Math.sin(now/1000*5);
      if(st.aura){auraTick(st.aura,dt,now/1000);if(Math.random()<dt*9)prevP(st,v.sc,st.cx.aura,new THREE.Vector3(rnd(.8),.1,rnd(.8)),new THREE.Vector3(0,1.2+Math.random(),0),.9,.22);}
      if(st.cx&&st.cx.fx!=null&&!A&&st.mode==='atk'){st.atkT-=dt;if(st.atkT<=0){st.atkT=1.1;prevFx(st,cls,v.sc);}}
      for(let i=st.fxo.length-1;i>=0;i--){const o=st.fxo[i];o.t+=dt;const k=o.t/o.life;if(k>=1){v.sc.remove(o.m);o.m.material.dispose();if(o.own)o.m.geometry.dispose();st.fxo.splice(i,1);continue;}
        if(o.v){o.m.position.addScaledVector(o.v,dt);if(o.g)o.v.y-=o.g*dt;}if(o.up)o.up(o,k,dt);else{o.m.material.opacity=(1-k)*(o.op||1);if(o.s0)o.m.scale.setScalar(o.s0*(1-k*.5));}}
      v.cam.position.set(0,2.7,7.2);v.cam.lookAt(0,1.22,0);v.r.render(v.sc,v.cam);};
    st.raf=requestAnimationFrame(tick);}
  catch(err){console.warn('Aperçu 3D indisponible',err);}}
// petites particules lumineuses de l'aperçu (comme celles du jeu)
function prevP(st,sc,c,p,v,life,s,g){const m=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:c,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true}));
  m.position.copy(p);m.scale.setScalar(s);sc.add(m);st.fxo.push({m,v,life,t:0,s0:s,g});return m;}
// un coup dans la couleur de l'effet : projectile (mage, archer, nécro) ou entaille (corps à corps), et une onde de sort tous les 3 coups
function prevFx(st,cls,sc){const c=st.cx.fx,h=st.h,dir=new THREE.Vector3(Math.sin(st.ang),0,Math.cos(st.ang));st.n++;
  h.root.updateMatrixWorld(true);const hb=h.model&&h.model.getObjectByName('handslotr'),hp=new THREE.Vector3(0,1.3,0).addScaledVector(dir,.5);if(hb)hb.getWorldPosition(hp);
  const ranged=cls==='mage'||cls==='necro'||cls==='archer',delay=ranged?.18:.12;
  setTimeout(()=>{if(V3D.st!==st)return;
    if(ranged){const o=prevP(st,sc,c,hp.clone().setY(1.3),dir.clone().multiplyScalar(cls==='archer'?9:7),.5,cls==='archer'?.45:.75);o.op=1;
      o.up=(o,k)=>{o.m.material.opacity=1;if(Math.random()<.8)prevP(st,sc,c,o.m.position.clone(),new THREE.Vector3(rnd(.4),rnd(.4),rnd(.4)),.35,o.s0*.55);
        if(k>.93&&!o.hit){o.hit=1;for(let i=0;i<16;i++)prevP(st,sc,i%4?c:0xffffff,o.m.position.clone(),new THREE.Vector3(rnd(4),Math.random()*3,rnd(4)),.5,.3);}};}
    else{const m=new THREE.Mesh(new THREE.RingGeometry(.7,1.15,24,1,-1.1,2.2),new THREE.MeshBasicMaterial({color:c,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));
      m.rotation.x=-Math.PI/2;m.rotation.z=Math.atan2(dir.x,dir.z)-Math.PI/2;m.position.set(0,1.0,0);sc.add(m);
      st.fxo.push({m,life:.3,t:0,own:1,up:(o,k)=>{o.m.material.opacity=(1-k);o.m.scale.setScalar(1+k*.35);}});
      for(let i=0;i<14;i++){const a=Math.atan2(dir.x,dir.z)+rnd(1),p=new THREE.Vector3(Math.sin(a)*1,1+rnd(.3),Math.cos(a)*1);prevP(st,sc,i%4?c:0xffffff,p,new THREE.Vector3(Math.sin(a)*2,Math.random()*1.5,Math.cos(a)*2),.45,.28);}}
    if(st.n%3===0){const w=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.MeshBasicMaterial({map:waveTex,color:c,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));
      w.rotation.x=-Math.PI/2;w.position.y=.06;sc.add(w);st.fxo.push({m:w,life:.55,t:0,own:1,up:(o,k)=>{o.m.scale.setScalar(.4+k*2.4);o.m.material.opacity=1-k;}});
      for(let i=0;i<22;i++){const a=Math.random()*TAU;prevP(st,sc,i%4?c:0xffffff,new THREE.Vector3(0,.6,0),new THREE.Vector3(Math.cos(a)*3.2,1+Math.random()*2,Math.sin(a)*3.2),.6,.32,3);}}},delay*1000);}
function stop360(){if(!V3D||!V3D.st)return;const st=V3D.st;V3D.st=null;cancelAnimationFrame(st.raf);
  for(const o of st.fxo){V3D.sc.remove(o.m);o.m.material.dispose();if(o.own)o.m.geometry.dispose();}
  if(st.h.anim)st.h.anim.mixer.stopAllAction();V3D.sc.remove(st.h.root);if(typeof freeObj==='function')freeObj(st.h.root);}
function openSheet(c,id){const x=specOf(c,id),pr=save.prog[c],open=pr.lvl>=SPEC_L,on=pr.spec===id;
  const has=specHas(c,id),kinfo=`<p class="sum">${svg(ICO.vkey,'mini')} Clés de voie : ${save.vkeys}</p>`;
  const act=!open?`<p class="sum">${svg(ICO.lock,'mini')} Niveau ${SPEC_L} · encore ${SPEC_L-pr.lvl} niveau${SPEC_L-pr.lvl>1?'x':''}</p>`:on?`<p class="bigtxt">${svg(ICO.check,'mini')} Active</p>${(save.specOwn[c]||[]).length?`<p class="sum">${svg(ICO.vkey,'mini')} Voie débloquée : change gratuitement quand tu veux.</p>`:''}`
    :!pr.spec?`<button class="go" data-sp="${id}" data-c="${c}">Choisir</button>`
    :has?`<button class="go" data-sp="${id}" data-c="${c}">${svg(ICO.vkey,'mini')} Activer · gratuit</button>`
    :`${save.vkeys>0?`<button class="go" data-vk="${id}" data-c="${c}">${svg(ICO.vkey,'mini')} Débloquer avec une clé</button>`:''}${save.adKey<AD_KEY?`<button class="go alt2" data-vad="${id}" data-c="${c}">${svg(ICO.cam,'mini')} Clé gratuite · pub ${save.adKey}/${AD_KEY}</button><p class="sum">Une seule fois : regarde ${AD_KEY} pubs pour gagner une clé de voie.</p>`:''}${kinfo}<button class="go alt" data-sp="${id}" data-c="${c}" ${save.gold<RESPEC?'disabled':''}>Changer · ${svg(ICO.coin,'mini')} ${RESPEC}</button><p class="sum">Avec l'or, l'ancienne voie n'est pas gardée.</p>`;
  const tryB=on?'':`<button class="go alt2" data-try="${c}" data-tsp="${id}">${svg(ICO.play,'mini')} Essayer cette voie</button>`;
  const pimg=portraitOf(c,{tier:3,spec:id});
  $('#sheet').innerHTML=`<div class="dbox">${pimg?`<div class="sprev${open?'':' lk'}"><img src="${pimg}" alt="Aperçu ${x.n}"><span class="sbadge">${svg(x.ic)}</span></div>`:`<div class="sbig${open?'':' locked'}">${svg(x.ic)}</div>`}<h2>${x.n}</h2><p class="sum">${CLASSES[c].name}</p><ul class="bon">${x.d.map(t=>`<li>${svg(ICO.up)}<span>${t}</span></li>`).join('')}</ul>${act}${tryB}<button class="go alt" id="shx">Fermer</button></div>`;
  $('#sheet').classList.remove('hide');}
$('#sheet').addEventListener('click',ev=>{if(ev.target.id==='sheet'||ev.target.id==='shx'){$('#sheet').classList.add('hide');return;}
  const fq=ev.target.closest('[data-feq]');if(fq){equipItem(fq.dataset.feq);persist();renderPortraits();$('#sheet').classList.add('hide');if(!$('#panel').classList.contains('hide'))renderPanel();toast('Objet équipé !');return;}
  const tb=ev.target.closest('[data-try]');if(tb){startTrial(tb.dataset.try,tb.dataset.tsp||null);return;}
  const sl=ev.target.closest('[data-sellok]');if(sl){doSell(sl.dataset.sellok);return;}
  const aw=ev.target.closest('[data-arw]');if(aw){save.cos.wing=aw.dataset.arw;persist();renderPortraits();renderCards();aw.disabled=true;aw.textContent='Équipé';sfx('click');return;}
  const ap=ev.target.closest('[data-arp]');if(ap||ev.target.closest('[data-arc]')){if(ap){save.arena=ap.dataset.arp;persist();toast('Arène choisie pour tes prochains combats !');}$('#sheet').classList.add('hide');sfx('click');arenaPop();return;}
  if(ev.target.closest('[data-pall]')){passAll();return;}
  if(ev.target.closest('[data-pgo]')){$('#sheet').classList.add('hide');openPanel('pass');return;}
  const pq=ev.target.closest('[data-pceq]');if(pq){const c=cosOf(pq.dataset.pceq);save.cos[c.type]=c.id;persist();renderPortraits();renderCards();$('#sheet').classList.add('hide');if(!$('#panel').classList.contains('hide'))renderPanel();toast('Apparence équipée !');return;}
  if(ev.target.closest('[data-rall]')){claimRoad();$('#sheet').classList.add('hide');return;}
  if(ev.target.closest('[data-rgo]')){$('#sheet').classList.add('hide');openPanel('tro');return;}
  const cb=ev.target.closest('[data-cb],[data-ce]');if(cb){if(cb.disabled)return;const id=cb.dataset.cb||cb.dataset.ce,c=cosOf(id);if(!c)return;
    if(cb.dataset.cb){if(c.pass||save.cry<c.price||save.cos.owned.includes(id))return;save.cry-=c.price;save.cos.owned.push(id);save.cos[c.type]=id;track('purchase',{type:'cos',id,cur:'cry',amount:c.price});sfx('chest');toast(`${c.n} débloqué et équipé !`);}
    else{save.cos[c.type]=save.cos[c.type]===id?null:id;sfx('click');}
    persist();wallet();if(!$('#panel').classList.contains('hide'))renderPanel();openCos(id);return;}
  const sb=ev.target.closest('[data-skb],[data-skq]');if(sb){if(sb.disabled)return;const id=sb.dataset.skb||sb.dataset.skq,k=SKINS[id];
    if(sb.dataset.skb){if(save.cry<k.price||save.cos.owned.includes(id))return;save.cry-=k.price;save.cos.owned.push(id);save.cos.cls[k.cls]=id;track('purchase',{type:'skin',id,cur:'cry',amount:k.price});sfx('chest');toast(`Skin ${k.n} débloqué et équipé !`);}
    else{save.cos.cls[k.cls]=save.cos.cls[k.cls]===id?null:id;sfx('click');}
    persist();wallet();renderPortraits();renderCards();if(!$('#panel').classList.contains('hide'))renderPanel();openSkin(id);return;}
  const vk=ev.target.closest('[data-vk]');if(vk){const c=vk.dataset.c,id=vk.dataset.vk,pr=save.prog[c];   // clé de voie : les deux voies restent débloquées
    if(save.vkeys<1||pr.lvl<SPEC_L||!pr.spec||specHas(c,id))return;save.vkeys--;const L=save.specOwn[c]=save.specOwn[c]||[];for(const x of[pr.spec,id])if(!L.includes(x))L.push(x);
    pr.spec=id;track('vkey_use',{cls:c,spec:id});persist();sfx('lvl');renderPortraits();renderCards();toast(`Voie débloquée : ${specOf(c,id).n} !`);if(!$('#panel').classList.contains('hide'))renderPanel();openSheet(c,id);return;}
  const va=ev.target.closest('[data-vad]');if(va){if(va.disabled||save.adKey>=AD_KEY)return;va.disabled=true;const c=va.dataset.c,id=va.dataset.vad;
    Portal.rewarded().then(ok=>{track('ad',{placement:'spec_key',ok});
      if(ok){save.adKey++;if(save.adKey>=AD_KEY){save.vkeys++;sfx('chest');toast('Clé de voie gagnée !');}else{sfx('coin');toast(`Pub ${save.adKey}/${AD_KEY} : encore une !`);}persist();}
      else if(Portal.kind)toast('Publicité indisponible pour le moment');
      if(!$('#sheet').classList.contains('hide'))openSheet(c,id);});return;}
  const b=ev.target.closest('[data-sp]');if(!b||b.disabled)return;const pr=save.prog[b.dataset.c];if(pr.lvl<SPEC_L)return;
  if(pr.spec&&!specHas(b.dataset.c,b.dataset.sp)){if(save.gold<RESPEC)return;save.gold-=RESPEC;}pr.spec=b.dataset.sp;persist();sfx('lvl');wallet();renderPortraits();renderCards();toast(`Nouvelle apparence : ${specOf(b.dataset.c,b.dataset.sp).n}`);if(!$('#panel').classList.contains('hide'))renderPanel();openSheet(b.dataset.c,b.dataset.sp);});
$('#infob').addEventListener('click',()=>$('#info').classList.toggle('hide'));
selCls(chosen);wallet();
save.diff=save.diff||1;save.matches=save.matches||0;
function clearEnts(){if(typeof gfxReset==='function')gfxReset();document.body.classList.remove('ended');$('#lvlup').classList.add('hide');netStop();healsReset(false);clearTimeout(pvpEndT);pvpEndT=0;for(const e of ents){scene.remove(e.h.root);freeObj(e.h.root);e.lbl.remove();}ents=[];for(const p of projs)scene.remove(p.m);projs.length=0;setLock(null);coop=null;bossFight=null;if(typeof bossBar==='function')bossBar(false);tuto=null;bannerT=0;
  document.querySelectorAll('.pulse').forEach(b=>b.classList.remove('pulse'));}
function setupHud(m){const C=player.C;
  for(const s of['atk','s1','s2']){$('#b-'+s+' svg').innerHTML=ICON[C[s].icon];}
  $('#b-atk .k').textContent=touch?'':'Clic';
  for(const k of['#b-lock','#b-dodge','#b-s1','#b-s2'])$(k+' .k').style.display=touch?'none':'';
  scoreSig='';camT.copy(player.pos);atkHeld=false;aimSt=null;aimOv=null;aimQ=null;
  ['#menu','#end'].forEach(x=>$(x).classList.add('hide'));['#hud','#pad'].forEach(x=>$(x).classList.remove('hide'));
  const tt=m==='tuto'||m==='train';$('#top').classList.toggle('hide',tt);$('#tuto').classList.toggle('hide',!tt);$('#tskip').classList.toggle('hide',!tt);
  $('#tskip').textContent=m==='train'?'Quitter l\'entraînement':'Passer le tutoriel';
  if(touch)$('#joy').classList.remove('hide');}
/* Téléphone (version web) : le combat se joue à l'horizontale. Plein écran + verrouillage en paysage quand le navigateur
   l'accepte (Android) ; sinon on joue aussi bien à la verticale : la caméra recule (camDist) et les boutons se resserrent. */
function goLandscape(){if(!touch||window.Capacitor||window.FA_CG)return;   // CrazyGames gère lui-même le plein écran et l'orientation
  const d=document.documentElement;
  try{const f=document.fullscreenElement||document.webkitFullscreenElement?null:(d.requestFullscreen||d.webkitRequestFullscreen);
    Promise.resolve(f?f.call(d,{navigationUI:'hide'}):0).then(()=>screen.orientation&&screen.orientation.lock&&screen.orientation.lock('landscape')).catch(()=>{});}catch(err){}}
/* Plein écran sur navigateur mobile : les barres du navigateur (onglets, adresse) mangent une partie de l'écran.
   - Android / iPad : le jeu passe en plein écran dès le premier toucher, et un bouton « Plein écran » permet de le refaire.
   - iPhone : Safari n'autorise pas le plein écran pour une page ; le bouton explique comment ajouter le jeu à l'écran d'accueil,
     d'où il s'ouvre ensuite sans aucune barre. */
const isStandalone=()=>matchMedia('(display-mode: fullscreen)').matches||matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const canFS=()=>{const d=document.documentElement;return !!(d.requestFullscreen||d.webkitRequestFullscreen);},inFS=()=>!!(document.fullscreenElement||document.webkitFullscreenElement);
function fsBtnSync(){const b=$('#fsbtn');if(b)b.classList.toggle('hide',inFS()||isStandalone());}
if(touch&&!window.Capacitor&&!window.FA_CG&&!isStandalone()){
  const b=document.createElement('button');b.id='fsbtn';b.className='cur fsb';b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg> Plein écran';
  const w=$('#menu .wallet');if(w)w.prepend(b);
  b.addEventListener('click',()=>{if(canFS())goLandscape();else toast(/iPhone|iPod/.test(navigator.userAgent)?"Pour jouer en plein écran : touche Partager puis « Sur l'écran d'accueil », et ouvre le jeu depuis son icône":"Pour jouer en plein écran : ajoute le jeu à l'écran d'accueil depuis le menu du navigateur",7000);});
  addEventListener('pointerdown',function first(ev){if(ev.target.closest&&ev.target.closest('#fsbtn'))return;removeEventListener('pointerdown',first,true);if(canFS())goLandscape();},true);
  document.addEventListener('fullscreenchange',fsBtnSync);document.addEventListener('webkitfullscreenchange',fsBtnSync);}
/* ---------- terrain d'entraînement : essayer un personnage payant ou une voie avant de l'acheter ----------
   Le héros est prêté (niveau 15 pour une voie, sinon niveau 10 ou le sien s'il est plus haut), sans équipement.
   Deux mannequins et quelques squelettes faibles servent de cibles. Aucune récompense, aucune quête. */
let trial=null,trainT=0;
function startTrial(c,sp){trial={c,sp};$('#sheet').classList.add('hide');$('#panel').classList.add('hide');start('train');}
function exitTrial(){const t=trial;$('#tuto').classList.remove('mini');clearEnts();player=null;state='menu';['#hud','#pad','#joy','#tuto','#tskip'].forEach(x=>$(x).classList.add('hide'));
  $('#menu').classList.remove('hide');wallet();renderCards();if(t&&!t.room){if(t.sp)openSheet(t.c,t.sp);else openCharBuy(t.c);}}   // venu par la porte de la chambre : on y retourne simplement
function trainTick(dt){if(ents.filter(e=>e.monster&&!e.summon&&!e.dead).length>=3)return;trainT-=dt;if(trainT>0)return;trainT=2.5;
  const e=makeEnt('monstre','Squelette',false,0,'mon','imp');e.atkM=.35;const a=Math.random()*TAU;place(e,new V3(Math.cos(a)*11,0,Math.sin(a)*11));ents.push(e);
  e.lbl.querySelector('b').textContent='Squelette';burst(e.pos,0x9a4aff,18,5,1,.8,.6);}
function start(m){audioOn();goLandscape();mode=m;intro=m==='pvp'&&introWanted()?{i:0,dist:0}:null;clearEnts();buildMap(m==='pvp'?arenaNow():m==='boss'?bossArena():'temple');['#panel','#daily'].forEach(x=>$(x).classList.add('hide'));
  const tr=m==='train'&&trial,pc=tr?trial.c:chosen,pr=tr?{lvl:trial.sp?Math.max(SPEC_L,save.prog[pc].lvl):Math.max(10,save.prog[pc].lvl),spec:trial.sp}:save.prog[chosen],others=Object.keys(CLASSES).filter(c=>c!==chosen);
  const sk=tr?null:cosOf(save.cos.skin);player=makeEnt(pc,'Toi',true,sk?sk.c:0x2f6fd0,'hero',null,sk?sk.t:null,tr?{tier:tierOf(pr.lvl,pr.spec),spec:pr.spec}:myLook(chosen));applyStats(player,pr.lvl,pr.spec,tr?null:bonus());if(!tr)applyCos(player);ents=[player];
  if(m==='pvp'){player.team='Toi';const easy=intro?.25:Math.min(save.diff,[.4,.45,.5,.6,.7,.8][save.matches]||9);   // les premiers combats montent en douceur
    for(const [c,n,col] of [[intro?'ronin':others[0],'Ryu',0xa8322a],[intro?'mage':others[1],'Mei',0x2e7d5b],[intro?'necro':pick(Object.keys(CLASSES)),'Kaito',0x7a3d9a]]){
      const l=intro?1:Math.max(1,Math.min(MAXL,pr.lvl+Math.round(rnd(2)))),bs=l>=SPEC_L?pick(SPECS[c]).id:null,e=makeEnt(c,n,false,col,n,null,null,{tier:tierOf(l,bs),spec:bs,skinId:botSkin(c)});applyStats(e,l,bs);
      e.maxHp=Math.round(e.maxHp*(intro?.3:.85*Math.sqrt(easy)));e.atkM*=intro?.08:.62*easy;e.spdM*=.92;ents.push(e);}
    ents.forEach((e,i)=>{spawn(e,i);e.lives=intro&&e!==player?2:LIVES;e.out=false;});}
  else if(m==='coop'){for(const [c,n,col] of [[others[0],'Lin',0x2e7d5b],[others[1],'Hana',0x8a6d2a]]){const as=pr.lvl>=SPEC_L?pick(SPECS[c]).id:null,e=makeEnt(c,n,false,col,'hero',null,null,{tier:tierOf(pr.lvl,as),spec:as,skinId:botSkin(c)});applyStats(e,pr.lvl,as);e.atkM*=.85;ents.push(e);}
    ents.forEach((e,i)=>place(e,new V3((i-1)*2.6,0,3)));coop={wave:0,cleared:0,pause:2.5,queue:[],spawnT:0};banner('Prépare-toi : les monstres arrivent !',2.5);}
  else if(m==='boss')bossSetup(pr,others);
  else if(m==='train'){for(const x of[-3.2,3.2]){const d=makeEnt('guerrier','Mannequin',false,0x8a7a5a,'dummy');d.dummy=true;d.maxHp=d.hp=2000;ents.push(d);place(d,new V3(x,0,-3));}
    place(player,new V3(0,0,5));trainT=1.5;}
  else{const d=makeEnt('guerrier','Mannequin',false,0x8a7a5a,'dummy');d.dummy=true;d.maxHp=600;ents.push(d);place(player,new V3(0,0,6));place(d,new V3(0,0,-3));tuto={i:0,c:0,dist:0,done:false};}
  for(const e of ents)e.lbl.querySelector('b').textContent=e.dummy?'Mannequin':`${e.name} · niv. ${e.lvl}`;
  ents.forEach(e=>e.ghost=0);healsReset(m!=='tuto');
  setupHud(m);
  matchT=MATCH;  state='play';$('#hud').classList.toggle('first',!!intro);$('#tuto').classList.remove('intro');if(intro)introShow();if(m==='tuto')showTuto();if(m==='train'){const sp=trial.sp?specOf(trial.c,trial.sp):null;showTuto(`Entraînement : ${sp?sp.n:CLASSES[trial.c].name}`);$('#tuto').classList.remove('mini');$('#tuto').insertAdjacentHTML('beforeend','<small>Essaie l\'attaque, les 2 compétences et l\'esquive</small>');setTimeout(()=>{if(mode==='train')$('#tuto').classList.add('mini');},4000);}score();if(!window.FA_HOLD)Portal.start();matchStart=performance.now();track(m==='tuto'?'tuto_start':'match_start',{mode:m,cls:chosen});}
let bossRes=null,matchStart=0,lastGold=0,lastXp=0,lastPr=null,lastLv=1;
function endGame(coopWin){if(state!=='play'||mode==='tuto'||mode==='train')return;state='end';atkHeld=false;const first=!!intro;if(first){introHide();intro=null;save.tuto=true;track('tuto_done');}
  const pr=save.prog[chosen],before=pr.lvl,ol=$('#rank');ol.textContent='';let win,gold,xp,n,luck,troGain=null;
  const row=(pos,name,sub,right,me,out)=>{const li=document.createElement('li');li.className=(me?'me':'')+(out?' out':'');
    li.innerHTML=`<span class="medal m${pos}">${pos}</span><span class="rn"><b></b><small></small></span><span class="rk">${right}</span>`;
    li.querySelector('b').textContent=name;li.querySelector('small').textContent=sub;ol.appendChild(li);};
  const hearts=(n,out)=>out?'<span class="elim">Éliminé</span>':`<span class="hearts">${svg(ICO.heart).repeat(Math.max(0,n||0))}</span>`,kl=(k,ic=ICO.sword)=>`<span class="kills">${svg(ic)}${k}</span>`;
  const sb=e=>{const sp=specOf(e.cls,e.spec);return `${sp?sp.n:e.C.name} · niv. ${e.lvl}`;};
  if(mode==='online'){const rk=net.rank||[],me=rk.findIndex(r=>r.id===net.me),pl=Math.max(0,me),top=rk[0]||{},same=(x,y)=>x&&y&&!x.out&&!y.out&&x.lives===y.lives&&x.kills===y.kills,tie=same(rk[0],rk[1]);win=!tie&&me===0;
    const tieMe=tie&&same(rk[pl],top);endHead(tieMe?'tie':win?'win':'lose',tieMe?'Personne ne l\'emporte':win?'Champion de la partie en ligne':`${top.name||'?'} l'emporte`);
    rk.forEach((r,i)=>row(i+1,r.name+(r.bot?' (bot)':''),(CLASSES[r.cls]?CLASSES[r.cls].name:'')+(r.id===net.me&&r.rd?` · rang ${r.rd>0?'+':''}${r.rd}`:''),kl(r.kills)+(r.lives!=null||r.out?hearts(r.lives,r.out):''),r.id===net.me,r.out));
    const k=(rk[pl]||{}).kills||0;player.kills=k;troGain=CARTES.troDelta('online',pl,save.tro);gold=40+k*20+[80,40,20,10][pl];xp=100+k*40+[150,80,40,20][pl]+(win?100:0);n=win?2:1;luck=1+k*.15+(win?.5:0);if(win)qEv('win');netStop();}
  else if(mode==='pvp'){const rk=ents.filter(e=>!e.summon).sort(rankCmp);const tie=!rk[1].out&&rankCmp(rk[0],rk[1])===0;win=!tie&&rk[0]===player;
    const tieMe=tie&&rankCmp(player,rk[0])===0;endHead(tieMe?'tie':win?'win':'lose',tieMe?'Match nul au sommet':win?(ents.filter(e=>!e.out&&!e.summon).length===1?'Dernier survivant de l\'arène':'Tu domines l\'arène'):`${rk[0].name} l'emporte`);
    rk.forEach((e,i)=>row(i+1,e.name,sb(e),kl(e.kills)+hearts(e.lives,e.out),e.isPlayer,e.out));
    const place=rk.indexOf(player);troGain=CARTES.troDelta('pvp',place,save.tro);gold=40+player.kills*20+[80,40,20,10][place];xp=100+player.kills*40+[150,80,40,20][place]+(win?100:0);n=win?2:1;luck=1+player.kills*.15+(win?.5:0);if(win)qEv('win');}
  else if(mode==='boss'){win=!!coopWin;const B=bossFight.B,bi=B.i,R=bossEnd(win);endHead(win?'win':'lose',win?`${B.n} est vaincu${B.f?'e':''}`:`${B.n} l'emporte`);
    const hs=heroesByDmg(),tot=hs.reduce((s,e)=>s+e.dmgDone,0)||1;
    hs.forEach((e,i)=>row(i+1,e.name,`${sb(e)} · ${Math.round(e.dmgDone/tot*100)} % des dégâts`,`<span class="kills dmgc">${svg(ICO.sword)}${fmtDmg(e.dmgDone)}</span>`,e.isPlayer));
    {const W=bossReward(bi,win);gold=W.gold;xp=W.xp;n=W.n;luck=W.luck;}bossRes=R;}   // récompenses proportionnelles au rang du boss (boss.js)
  else{const w=coop.cleared;win=!!coopWin;endHead(win?'win':'lose',win?`Les ${WAVES} vagues sont repoussées`:`La horde l'emporte à la vague ${coop.wave}`);
    const hs=heroesByDmg(),tot=hs.reduce((s,e)=>s+e.dmgDone,0)||1;   // classement aux dégâts infligés
    hs.forEach((e,i)=>row(i+1,e.name,`${sb(e)} · ${Math.round(e.dmgDone/tot*100)} % des dégâts`,`<span class="kills dmgc">${svg(ICO.sword)}${fmtDmg(e.dmgDone)}</span>`+kl(e.kills,ICO.skull),e.isPlayer));
    gold=30+w*50+player.kills*5;xp=80+w*90+player.kills*8;n=win?2:1;luck=1+w*.18;}
  if(troGain!=null){const bestB=save.troBest||0,mapB=CARTES.mapFor(bestB);save.tro=Math.max(0,(save.tro||0)+troGain);save.troBest=Math.max(bestB,save.tro);
const mapA=CARTES.mapFor(save.troBest);
    if(mapA!==mapB)setTimeout(()=>arenaPop(),1300);   // après l'éventuelle fenêtre « Niveau supérieur »
    const road=CARTES.ROAD.filter(r=>!r.map&&r.t>bestB&&r.t<=save.troBest);if(road.length)setTimeout(()=>toast('Récompense de la route des trophées disponible !'),2200);}   // la fenêtre de rappel s'ouvre au retour au menu
  if(mode!=='online')save.diff=win?Math.min(1.25,save.diff+.05):Math.max(.6,save.diff-.07);save.matches++;giftCheck();if(save.giftNew)setTimeout(()=>giftPop(),1500);qEv('match');qEv('cls',1,chosen);
  const lootLvl=pr.lvl,ct=chestTier(luck),won=awardChest(ct,n,luck,lootLvl,first),CH=CHEST[ct];addXp(pr,xp);const ptBefore=passTier();save.pass.xp+=xp;const ptGain=passTier()-ptBefore;
  Portal.stop();track('match_end',{mode,cls:chosen,win:!!win,kills:player.kills,dur:Math.round((performance.now()-matchStart)/1000)});if(pr.lvl>before)track('level_up',{cls:chosen,lvl:pr.lvl});lastGold=gold;lastXp=xp;lastPr=pr;lastLv=before;
  const miles=[];for(const L of Object.keys(MILE).map(Number))if(before<L&&pr.lvl>=L){const M=MILE[L],it=genItem(M.r);save.gold+=M.g;save.bag.push(it);miles.push({L,M,it});}
  save.gold+=gold;
  refillMarket();persist();wallet();renderCards();renderQuests();
  const lv=pr.lvl>before,t0=tierOf(before,pr.spec),t1=tierOf(pr.lvl,pr.spec);if(t1>t0)renderPortraits();
  let h=`<h3 class="eh">Récompenses</h3><div class="rchips"><span class="rchip xp"><b>XP</b>+${xp}</span><span class="rchip">${svg(ICO.coin)}+${gold}</span>${troGain!=null?`<span class="rchip${troGain<0?' neg':''}">${svg(ICO.trophy)}${troGain>0?'+':''}${troGain}</span>`:''}${ptGain>0?`<button class="rchip" data-open2="pass">${svg(ICO.crown)}Palier ${passTier()}</button>`:''}</div>
    <div class="lvline"><span>${esc(player.C.name)}</span><b>niv. ${before}${lv?` → ${pr.lvl}`:''}</b>${lv?'<em>Niveau supérieur !</em>':''}</div>${xpBar(pr)}`;
  if(mode==='boss'&&bossRes&&bossRes.first)h+=`<div class="notice bfirst">${svg(ICO.trophy,'mini')} Première victoire contre ce boss : <span class="cur gold">+${bossRes.gold}</span> <span class="cur cry">+${bossRes.cry}</span>${bossRes.next?`<br>Boss suivant débloqué : <b>${bossRes.next.n}</b>`:'<br>Tous les boss sont vaincus !'}</div>`;
  if(pr.lvl>=SPEC_L&&!pr.spec)h+=`<div class="notice espec">Niveau ${SPEC_L} : choisis ta spécialisation ! <button class="go sm" data-open2="cls">Choisir</button></div>`;
  /* coffre gagné : rangé dans un emplacement du camp, il s'ouvre après un délai (js/coffres.js) */
  h+=`<div class="wonchest t-${CTYPE[ct].k}">${chestSvg(ct)}<div><p class="chname">${CH.n} gagné !</p>`
    +(won.full?`<p class="sum">Tes 4 emplacements sont pleins : le coffre est converti en <span class="cur gold">+${won.gold}</span></p>`
      :first?`<p class="sum">Ton premier coffre est déjà prêt !</p><button class="go sm" data-a="firstchest">Ouvrir !</button>`
      :`<p class="sum">Il s'ouvre en <b>${fmtT(CTYPE[ct].dur)}</b>. Retrouve-le dans tes coffres au camp.</p><button class="go sm" data-a="seechest">Voir mes coffres</button>`)
    +`<p class="sum codds">Chances de ce coffre (${player.C.name} niv. ${lootLvl}) :</p>${oddsRow(luck,lootLvl)}</div></div>`
    +`<button class="go sm adb" data-a="ad">${svg(ICO.cam,'mini')} Or ×2 (+${gold}) · XP ×2 (+${xp})</button>`;
  $('#loot').innerHTML=h;$('#loot').classList.remove('opened');['#hud','#pad','#joy'].forEach(x=>$(x).classList.add('hide'));document.body.classList.add('ended');
  document.body.classList.remove('chestwait');
  $('#egoal').innerHTML=goalsHTML();$('#again').textContent=mode==='coop'?'Repartir':mode==='boss'?(bossRes&&bossRes.next?'Boss suivant':'Réessayer'):first?'Combat suivant':'Revanche';$('#end').classList.remove('hide');$('#end').scrollTop=0;if(first)setTimeout(()=>firstChest(),1700);if(lv)setTimeout(()=>showLvl(before,pr,miles,t0,t1),650);}
/* En-tête de fin : bannière dorée (victoire), rouge (défaite) ou grise (égalité) et une phrase sous le titre. */
function endHead(kind,sub){const e=$('#end');e.classList.remove('win','lose','tie');e.classList.add(kind);$('#etitle').textContent={win:'Victoire !',lose:'Défaite',tie:'Égalité'}[kind];$('#esub').textContent=sub||'';}
/* Fenêtre « Niveau supérieur » : nouveau niveau, nouveau rang, récompenses de palier et spécialisation. */
function showLvl(before,pr,miles,t0,t1){const d=$('#lvlup'),it=[],por=portraits[chosen];
  if(t1>t0)it.push(`<li>${svg(ICO.star)}<span>Nouveau rang : <b>${RANKS[t1]}</b><small>${UNLOCK[t1]}</small></span></li>`);
  for(const m of miles)it.push(`<li>${svg(ICO.gift)}<span>Récompense du niveau ${m.L}<small>+${m.M.g} or et <b style="color:${RAR[m.it.r].c}">${esc(m.it.name)}</b> dans ton sac</small></span></li>`);
  if(pr.lvl>=SPEC_L&&!pr.spec)it.push(`<li>${svg(ICO.crown)}<span>Spécialisation disponible<small>Choisis la voie de ton héros</small></span><button class="go sm" data-lv="cls">Choisir</button></li>`);
  d.innerHTML=`<div class="lvbox"><div class="lvconf"><div class="lvrays"></div>${'<i></i>'.repeat(16)}</div><p class="lvtag">Niveau supérieur !</p>
    <div class="lvhero">${por?`<img src="${por}" alt="">`:''}<div class="lvnum"><small>Niveau</small><b id="lvtitle">${pr.lvl}</b></div></div>
    <p class="lvcls">${esc(player.C.name)} passe du niveau ${before} au niveau ${pr.lvl}</p>${it.length?`<ul class="lvrw">${it.join('')}</ul>`:''}
    <button class="go" data-lv="ok">Continuer</button></div>`;
  d.classList.remove('hide');sfx('lvl');vib(60);d.querySelector('[data-lv=ok]').focus();}
$('#lvlup').addEventListener('click',ev=>{const b=ev.target.closest('[data-lv]');if(!b&&ev.target.id!=='lvlup')return;$('#lvlup').classList.add('hide');if(b&&b.dataset.lv==='cls')openPanel('cls');});
/* ---------- ouverture du coffre ----------
   1. le coffre tremble, plus longtemps et plus fort si le meilleur objet est rare (lueur et rayons de sa couleur) ;
   2. il s'ouvre dans un éclair et une gerbe d'étincelles ;
   3. les objets sortent du coffre un par un, du moins rare au plus rare, chacun avec son effet. */
const lootFxOff=matchMedia('(prefers-reduced-motion: reduce)').matches;
function sparks(x,y,col,n,sp){for(let i=0;i<n;i++){const b=document.createElement('b'),a=Math.random()*TAU,d=sp*(.4+Math.random()*.8);b.className='spk';
  b.style.cssText=`left:${x}px;top:${y}px;--c:${col};--tx:${Math.cos(a)*d}px;--ty:${Math.sin(a)*d-sp*.25}px;animation-duration:${.6+Math.random()*.6}s`;document.body.appendChild(b);setTimeout(()=>b.remove(),1300);}}
function lflash(x,y,col,k){const f=document.createElement('div');f.className='lflash';f.style.cssText=`--c:${col};--x:${x}px;--y:${y}px;--k:${k}`;document.body.appendChild(f);setTimeout(()=>f.remove(),900);}
const ctr=el=>{const r=el.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2];};
function openChest(){const c=$('#chest');if(!c||c.dataset.o)return;c.dataset.o=1;document.body.classList.remove('chestwait');audioOn();const best=+c.dataset.best||0,col=RAR[best].c;
  const charge=lootFxOff?150:[450,550,750,1000,1400][best];c.style.setProperty('--sd',charge+'ms');c.classList.add('charge');sfx('click');if(best>=3)vib(20);
  setTimeout(()=>{c.classList.remove('charge');c.classList.add('open');sfx('chest');vib(best>=3?60:30);$('#chint').textContent='';$('#loot').classList.add('opened');
    const [x,y]=ctr(c);if(!lootFxOff){sparks(x,y,col,[10,16,26,40,56][best],[70,90,120,160,200][best]);lflash(x,y,col,[.25,.35,.5,.75,1][best]);if(best>=3){const e=$('#loot');e.classList.remove('jolt');void e.offsetWidth;e.classList.add('jolt');}}
    $('#citems').classList.remove('hide');c.scrollIntoView({behavior:lootFxOff?'auto':'smooth',block:'center'});
    const cs=[...document.querySelectorAll('#citems .lootc')].sort((a,b)=>(+a.className.match(/r(\d)/)[1])-(+b.className.match(/r(\d)/)[1]));
    let t=lootFxOff?0:450;cs.forEach(w=>{const r=+w.className.match(/r(\d)/)[1];if(r>=3&&!lootFxOff)t+=450;   // petit suspense avant un objet légendaire ou mythique
      setTimeout(()=>{w.scrollIntoView({block:'nearest'});const [cx,cy]=ctr($('#chest')),[wx,wy]=ctr(w);w.style.setProperty('--fx',(cx-wx)+'px');w.style.setProperty('--fy',(cy-wy)+'px');w.classList.add('fly');
        setTimeout(()=>{w.classList.add('landed');if(lootFxOff)return;const [lx,ly]=ctr(w),rc=RAR[r].c;sfx(['click','coin','kill','lvl','boom'][r]);
          if(r>=2)sparks(lx,ly,rc,[0,0,14,24,36][r],[0,0,80,110,150][r]);if(r>=3){lflash(lx,ly,rc,r===4?.8:.5);vib(40);}if(r===4)sfx('lvl');},560);},t);
      t+=lootFxOff?0:(r>=2?520:380);});},charge);}
$('#loot').addEventListener('click',ev=>{if(ev.target.closest('#chest'))openChest();if(ev.target.closest('[data-a=seechest]')){$('#back').click();return;}
  const ad=ev.target.closest('[data-a=ad]');if(ad&&!ad.disabled){ad.disabled=true;Portal.rewarded().then(ok=>{track('ad',{placement:'double_gold',ok});
    if(ok){save.gold+=lastGold;const pr=lastPr,lv0=pr?pr.lvl:0;if(pr){addXp(pr,lastXp);   // pub regardée : or et XP doublés
        const L=document.querySelector('#end .lvline');if(L){L.querySelector('b').textContent=`niv. ${lastLv}${pr.lvl>lastLv?` → ${pr.lvl}`:''}`;const xb=L.nextElementSibling,bl=xb&&xb.nextElementSibling;if(xb&&xb.classList.contains('xpb')){xb.outerHTML=xpBar(pr);if(bl)bl.remove();}}
        if(pr.lvl>lv0){toast('Niveau supérieur !');renderPortraits();}}
      persist();wallet();ad.innerHTML=svg(ICO.check,'mini')+' Or et XP doublés !';sfx('coin');}else if(Portal.kind){ad.remove();toast('Publicité indisponible pour le moment');}else{ad.disabled=false;}});}});
$('#loot').addEventListener('keydown',ev=>{if((ev.key==='Enter'||ev.key===' ')&&ev.target.id==='chest'){ev.preventDefault();openChest();}});
$('#play').addEventListener('click',()=>start('pvp'));$('#coop').addEventListener('click',()=>start('coop'));$('#boss').addEventListener('click',()=>bossPick());
/* Tant que le coffre n'est pas ouvert, les boutons Revanche / Équipement / Retour au camp le montrent au lieu de partir. */
document.querySelector('#end .ebar').addEventListener('click',ev=>{const c=$('#chest');if(!c||c.dataset.o||!ev.target.closest('button'))return;
  ev.stopImmediatePropagation();ev.preventDefault();c.scrollIntoView({behavior:'smooth',block:'center'});c.classList.remove('nudge');void c.offsetWidth;c.classList.add('nudge');
  sfx('click');vib(20);toast("Ouvre d'abord ton coffre !");},true);
$('#retuto').addEventListener('click',()=>start('tuto'));$('#again').addEventListener('click',()=>mode==='online'?startOnline():start(mode));
$('#tskip').addEventListener('click',()=>{if(mode==='train'){exitTrial();return;}save.tuto=true;track('tuto_skip',{step:tuto?tuto.i:0});persist();start('pvp');});
$('#back').addEventListener('click',()=>{try{screen.orientation&&screen.orientation.unlock&&screen.orientation.unlock();}catch(err){}clearEnts();player=null;state='menu';$('#end').classList.add('hide');$('#menu').classList.remove('hide');if(dailyLater){dailyLater=false;$('#daily').classList.remove('hide');}wallet();renderCards();renderQuests();setTimeout(()=>{arenaPop();giftPop();roadRemind();passRemind();},450);});
const sndTxt=()=>{$('#snd').innerHTML=svg(muted?ICO.mute:ICO.spk)+(muted?'Son coupé':'Son');};sndTxt();
$('#snd').addEventListener('click',()=>{muted=!muted;try{localStorage.setItem('fa-mute',muted?'1':'0');}catch(err){}audioOn();sndTxt();sfx('coin');});
renderCards();checkDaily();renderQuests();track('session_start',{portal:Portal.kind||'web'});persist();
if(!/claude\.ai|claudeusercontent|anthropic/.test(location.host)&&location.protocol.startsWith('http')){const l=document.createElement('link');l.rel='manifest';l.href='manifest.json';document.head.appendChild(l);}
/* Précompile les effets (sorts, particules) pour éviter une saccade la première fois qu'ils apparaissent. */
try{const wg=new THREE.Group();wg.position.set(0,-50,0);
  wg.add(new THREE.Mesh(ringGeo,addMat(0xffffff)),new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true})),
    new THREE.Mesh(orbGeo,orbMat),new THREE.Mesh(arrowGeo,arrowMat),new THREE.Mesh(blobGeo,blobMat));
  scene.add(wg);renderer.compile(scene,cam);scene.remove(wg);}catch(err){}
requestAnimationFrame(loop);
giftCheck();persist();   // joueurs qui ont déjà fait assez de combats
setTimeout(()=>{arenaPop();giftPop();roadRemind(true);passRemind();},1800);   // au lancement : rappel s'il reste des récompenses d'arène à récupérer
