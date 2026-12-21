/* Fantasy Arena.io · Musique : composée ici et jouée en direct par le navigateur (Web Audio), aucun fichier à télécharger.
   Un thème pour le menu et un thème de combat par arène ; on passe de l'un à l'autre en fondu.
   Respecte le bouton « Son » (sourdine) et se met en pause quand l'appli passe en arrière-plan.

   Écriture des thèmes :
   - ch  : un accord par mesure, "basse:note note note" (ex. "C3:C4 E4 G4")
   - bass: 16 cases par mesure : x = note de basse, o = une octave au-dessus, . = rien
   - arp : arpège sur les notes de l'accord (every = toutes les N doubles-croches, pat = indices des notes, 3+ = octave au-dessus)
   - dr  : batterie sur 16 cases (k grosse caisse, s caisse claire, h charleston, c shaker, t taïko, m tom)
   - mel : mélodie en croches, mesures séparées par | ; une note commence, « . » la prolonge, « - » est un silence */
const MUS=(()=>{
  let out=null,rev=null,nbuf=null,cur=null,curName=null,next=0,step=0,bus=null,B=null;
  const VOL=.62,LOOK=.5;   // LOOK : on prépare les notes une demi-seconde à l'avance (résiste aux ralentissements du téléphone)
  const NOTE={C:0,D:2,E:4,F:5,G:7,A:9,B:11};
  const mid=n=>{const m=/^([A-G])([#b]?)(-?\d)$/.exec(n);return 12*(+m[3]+1)+NOTE[m[1]]+(m[2]==='#'?1:m[2]==='b'?-1:0);};
  const hz=m=>440*Math.pow(2,(m-69)/12);

  // Instruments (réglages d'une voix de synthèse)
  const I={
    harp:{w:'triangle',v:.075,pluck:.9,lp:3200,rev:.35},
    koto:{w:'triangle',v:.09,pluck:.55,lp:2600,rev:.3,n:2,det:6},
    bell:{w:'sine',v:.07,pluck:1.6,rev:.5,ring:2.76},
    glass:{w:'sine',v:.045,pluck:.9,rev:.55,ring:4.1},
    flute:{w:'sine',v:.1,a:.06,r:.25,vib:.006,rev:.35},
    shaku:{w:'sine',v:.11,a:.1,r:.35,vib:.012,rev:.45,breath:1},
    brass:{w:'sawtooth',v:.07,a:.03,r:.15,lp:1700,fenv:1.8,fd:.25,n:2,det:9,rev:.25},
    lowbrass:{w:'sawtooth',v:.075,a:.02,r:.12,lp:1300,fenv:2,fd:.2,n:2,det:12,rev:.2},
    strings:{w:'sawtooth',v:.035,pluck:.16,lp:2600,n:2,det:7,rev:.2},
    pad:{w:'sawtooth',v:.028,a:.5,r:.8,lp:850,n:2,det:9,rev:.55},
    darkpad:{w:'sawtooth',v:.032,a:.3,r:.6,lp:650,n:3,det:14,rev:.45},
    bass:{w:'triangle',v:.16,a:.005,r:.08,lp:900},
    fatbass:{w:'sawtooth',v:.085,a:.004,r:.06,lp:520,fenv:2.4,fd:.09,n:2,det:10}};

  const THEMES={
    menu:{fill:'c.cc',bpm:100,                                      // joyeux et accueillant (do majeur)
      ch:['C3:C4 E4 G4','G2:B3 D4 G4','A2:A3 C4 E4','F2:A3 C4 F4','C3:C4 E4 G4','G2:B3 D4 G4','F2:A3 C4 F4','G2:B3 D4 G4'],
      pad:I.pad,bass:'x.......x...o...',bi:I.bass,arp:{every:2,pat:[0,1,2,3,2,1,2,1],i:I.harp},
      dr:{k:'x.......x.......',c:'..c...c...c...c.'},
      mel:'E5 . G5 . C6 . G5 . | D5 . G5 . B5 . A5 G5 | A5 . . C6 B5 . A5 . | F5 . A5 . G5 . F5 E5 | E5 . G5 . C6 . E6 . | D6 . B5 . G5 . A5 B5 | C6 . A5 . F5 . A5 G5 | G5 . . . - - - -',mi:I.bell},
    temple:{fill:'smss',bpm:128,                                    // donjon : combat épique (ré mineur)
      ch:['D2:D4 F4 A4','D2:D4 F4 A4','Bb1:Bb3 D4 F4','Bb1:Bb3 D4 F4','C2:C4 E4 G4','C2:C4 E4 G4','A1:A3 C#4 E4','A1:A3 C#4 E4'],
      pad:I.pad,bass:'x.o.x.o.x.o.x.oo',bi:I.fatbass,arp:{every:1,pat:[0,1,2,1],i:I.strings},
      dr:{k:'x..x..x.x...x...',s:'....s.......s...',h:'h.h.h.h.h.h.h.hh',t:'..............t.'},
      mel:'D5 . . . A4 . D5 E5 | F5 . E5 . D5 . C5 . | D5 . . . F5 . Bb5 . | A5 . . . G5 F5 G5 . | E5 . . . G5 . C6 . | Bb5 . A5 . G5 . E5 . | A5 . . . C#5 . E5 . | A5 . . . - - - -',mi:I.brass},
    bambou:{fill:'t.tt',bpm:112,                                    // forêt de bambous : koto, shakuhachi et taïkos (gamme japonaise)
      ch:['E2:E4 B4 E5','E2:E4 B4 E5','F2:F4 A4 C5','E2:E4 B4 E5','A2:A4 C5 E5','F2:F4 A4 C5','E2:E4 B4 E5','E2:E4 B4 E5'],
      pad:null,bass:'x.......x.x.....',bi:I.bass,arp:{every:2,pat:[0,1,2,1,3,2,1,2],i:I.koto},
      dr:{t:'t.......t.t.....',s:'............s...',c:'c...c...c...c...'},
      mel:'B4 . . . A4 . B4 . | E5 . . . . . - - | F5 . E5 . C5 . A4 . | B4 . . . . . - - | A4 . C5 . E5 . F5 . | E5 . . C5 A4 . . . | B4 . A4 . F4 . E4 . | E4 . . . . . - -',mi:I.shaku},
    volcan:{fill:'mmss',bpm:140,                                    // cratère : lourd et menaçant (do mineur harmonique)
      ch:['C2:C4 Eb4 G4','C2:C4 Eb4 G4','Db2:Db4 F4 Ab4','Db2:Db4 F4 Ab4','C2:C4 Eb4 G4','C2:C4 Eb4 G4','Bb1:Bb3 D4 F4','G1:G3 B3 D4'],
      pad:I.darkpad,bass:'xxx.xx.xxxx.xx.x',bi:I.fatbass,arp:null,
      dr:{k:'x.x.x..xx.x.x...',s:'....s.......s..s',h:'..h...h...h...h.',m:'............mmm.'},
      mel:'C5 . . . G4 . C5 D5 | Eb5 . D5 . C5 . G4 . | Db5 . . . F5 . Ab5 . | G5 . F5 . Db5 . C5 . | C5 . Eb5 . G5 . C6 . | Bb5 . . . G5 . Eb5 . | F5 . D5 . Bb4 . D5 . | B4 . . . D5 . G5 .',mi:I.lowbrass},
    neige:{fill:'....',bpm:108,                                     // sommet enneigé : cloches de cristal et flûte (la mineur)
      ch:['A2:A3 C4 E4','F2:F3 A3 C4','C3:C4 E4 G4','G2:G3 B3 D4','A2:A3 C4 E4','F2:F3 A3 C4','G2:G3 B3 D4','E2:E3 G#3 B3'],
      pad:I.pad,bass:'x.......x.......',bi:I.bass,arp:{every:1,pat:[3,4,5,4,3,5,4,5],i:I.glass},
      dr:{k:'x.......x.......',h:'..h...h...h...h.'},
      mel:'E5 . . . A5 . . B5 | C6 . . . A5 . F5 . | G5 . . . E5 . C5 . | D5 . . . . . G5 . | E5 . . . A5 . C6 . | D6 . C6 . A5 . F5 . | G5 . . . D5 . B4 . | G#5 . . . E5 . - -',mi:I.flute},
    desert:{fill:'tmtm',bpm:118,                                    // ruines du désert : gamme orientale, percussions sèches (mi)
      ch:['E2:E4 G#4 B4','E2:E4 G#4 B4','F2:F4 A4 C5','E2:E4 G#4 B4','A2:A4 C5 E5','F2:F4 A4 C5','D2:D4 F4 A4','E2:E4 G#4 B4'],
      pad:null,bass:'x..x..x.x..x..x.',bi:I.bass,arp:{every:2,pat:[0,2,1,2,3,2,1,2],i:I.koto},
      dr:{t:'x..x..x...x.....',s:'....s.....s.s...',c:'c.ccc.ccc.ccc.cc'},
      mel:'E5 . F5 . G#5 . F5 E5 | B4 . . . E5 . . . | F5 . A5 . G#5 F5 E5 . | G#5 . F5 . E5 . . . | A5 . . . C6 . B5 A5 | A5 . G#5 . F5 . E5 . | D5 . F5 . A5 . F5 . | E5 . . . - - - -',mi:I.shaku},
    tombes:{fill:'t..t',bpm:104,                                    // cimetière : cloches et nappes sombres (ré mineur)
      ch:['D2:D4 F4 A4','Bb1:Bb3 D4 F4','G1:G3 Bb3 D4','A1:A3 C#4 E4','D2:D4 F4 A4','Bb1:Bb3 D4 F4','G1:G3 Bb3 D4','A1:A3 C#4 E4'],
      pad:I.darkpad,bass:'x.....x.x.....x.',bi:I.fatbass,arp:{every:2,pat:[3,2,1,2,4,2,1,2],i:I.glass},
      dr:{k:'x.......x..x....',s:'....s.......s...',h:'..h...h...h...h.'},
      mel:'A5 . . . F5 . D5 . | F5 . . . . . D5 . | G5 . . F5 D5 . Bb4 . | C#5 . . . . . E5 . | A5 . . . D6 . A5 . | Bb5 . A5 . F5 . . . | G5 . Bb5 . A5 . G5 . | E5 . . . C#5 . - -',mi:I.bell},
    celeste:{fill:'smss',bpm:126,                                   // palais céleste : grandiose et lumineux (ré majeur)
      ch:['D2:D4 F#4 A4','A1:A3 C#4 E4','B1:B3 D4 F#4','G1:G3 B3 D4','D2:D4 F#4 A4','A1:A3 C#4 E4','G1:G3 B3 D4','A1:A3 C#4 E4'],
      pad:I.pad,bass:'x...x.o.x...x.o.',bi:I.bass,arp:{every:1,pat:[0,1,2,3,4,3,2,1],i:I.harp},
      dr:{k:'x...x...x...x...',s:'....s.......s...',h:'..h...h...h...h.'},
      mel:'F#5 . . . A5 . D6 . | C#6 . . . A5 . E5 . | D5 . F#5 . B5 . A5 . | G5 . . . B5 . D6 . | F#6 . E6 . D6 . A5 . | C#6 . B5 . A5 . E5 . | G5 . B5 . D6 . B5 . | A5 . . . C#6 . E6 .',mi:I.brass}};

  // Prépare chaque thème : accords en numéros de notes, mélodie en liste d'événements
  for(const k in THEMES){const T=THEMES[k];T.chords=T.ch.map(s=>{const [b,t]=s.split(':');return{b:mid(b),t:t.split(' ').map(mid)};});T.bars=T.ch.length;
    const tok=T.mel.split(/\s+/).filter(x=>x&&x!=='|'),ev=[];let last=null;
    tok.forEach((x,i)=>{if(x==='.'){if(last)last.len++;}else if(x==='-'){last=null;}else{last={i,m:mid(x),len:1};ev[i]=last;}});T.ev=ev;}

  function init(){if(out||!ac)return;out=ac.createGain();out.gain.value=VOL;out.connect(master);
    rev=ac.createConvolver();const L=Math.floor(ac.sampleRate*2.4),b=ac.createBuffer(2,L,ac.sampleRate);   // réverbération : salle douce
    for(let c=0;c<2;c++){const d=b.getChannelData(c);for(let i=0;i<L;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/L,3);}rev.buffer=b;
    const rg=ac.createGain();rg.gain.value=.5;rev.connect(rg);rg.connect(out);
    nbuf=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=nbuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;}

  function voice(t,f,dur,o){
    const g=ac.createGain(),lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=o.lp||6000;lp.connect(g);g.connect(B.dry);
    if(o.rev){const s=ac.createGain();s.gain.value=o.rev;g.connect(s);s.connect(B.wet);}
    const a=o.a||.004,v=o.v,end=o.pluck?t+a+o.pluck+.05:t+Math.max(a,dur)+(o.r||.1)+.05;
    g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+a);
    if(o.pluck)g.gain.exponentialRampToValueAtTime(.0001,t+a+o.pluck);
    else{g.gain.setValueAtTime(v,t+Math.max(a,dur));g.gain.exponentialRampToValueAtTime(.0001,t+Math.max(a,dur)+(o.r||.1));}
    if(o.fenv){lp.frequency.setValueAtTime((o.lp||6000)*o.fenv,t);lp.frequency.exponentialRampToValueAtTime(o.lp||6000,t+(o.fd||.2));}
    const n=o.n||1,osc=[];for(let i=0;i<n;i++){const s=ac.createOscillator();s.type=o.w;s.frequency.value=f;s.detune.value=n>1?(i/(n-1)-.5)*2*(o.det||0):0;s.connect(lp);osc.push(s);}
    if(o.ring){const s=ac.createOscillator(),rg=ac.createGain();s.type='sine';s.frequency.value=f*o.ring;rg.gain.value=.35;s.connect(rg);rg.connect(lp);osc.push(s);}   // harmonique de cloche
    if(o.vib){const l=ac.createOscillator(),lg=ac.createGain();l.frequency.value=5;lg.gain.setValueAtTime(0,t);lg.gain.linearRampToValueAtTime(f*o.vib,t+.3);l.connect(lg);for(const s of osc)lg.connect(s.frequency);l.start(t);l.stop(end);}
    if(o.breath){const s=ac.createBufferSource(),bp=ac.createBiquadFilter(),bg=ac.createGain();s.buffer=nbuf;bp.type='bandpass';bp.frequency.value=f*2;bp.Q.value=2;   // souffle de la flûte
      bg.gain.setValueAtTime(.0001,t);bg.gain.linearRampToValueAtTime(v*.5,t+.05);bg.gain.exponentialRampToValueAtTime(.0001,t+.35);s.connect(bp);bp.connect(bg);bg.connect(g);s.start(t);s.stop(t+.4);}
    for(const s of osc){s.start(t);s.stop(end);}}

  function noiseHit(t,type,freq,q,v,dec){const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=nbuf;f.type=type;f.frequency.value=freq;f.Q.value=q;
    g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+dec);s.connect(f);f.connect(g);g.connect(B.dry);s.start(t,Math.random()*.5);s.stop(t+dec+.02);}
  function thump(t,f0,f1,v,dec,w='sine'){const o=ac.createOscillator(),g=ac.createGain();o.type=w;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+dec*.6);
    g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+dec);o.connect(g);g.connect(B.dry);o.start(t);o.stop(t+dec+.02);}
  const DRUM={k:t=>thump(t,140,45,.5,.3),s:t=>{noiseHit(t,'bandpass',1900,.8,.2,.16);thump(t,210,160,.12,.1,'triangle');},
    h:t=>noiseHit(t,'highpass',7500,.7,.07,.045),c:t=>noiseHit(t,'bandpass',5200,1.2,.06,.07),
    t:t=>{thump(t,95,52,.55,.55);noiseHit(t,'lowpass',400,.7,.15,.12);},m:t=>thump(t,170,90,.3,.22),
    x:t=>noiseHit(t,'highpass',4500,.5,.07,1.1)};   // x : cymbale douce au début de chaque boucle

  function play(T,s,t,spb){const bar=Math.floor(s/16)%T.bars,i=s%16,C=T.chords[bar];
    if(T.pad&&i===0)for(const m of C.t)voice(t,hz(m),spb*15,T.pad);
    const b=T.bass[i];if(b==='x'||b==='o')voice(t,hz(C.b+(b==='o'?12:0)),spb*1.5,T.bi);
    if(T.arp&&i%T.arp.every===0){const n=C.t.length,k=T.arp.pat[(i/T.arp.every)%T.arp.pat.length],m=C.t[k%n]+12*Math.floor(k/n);voice(t,hz(m),spb,T.arp.i);}
    for(const d in T.dr)if(T.dr[d][i]!=='.')DRUM[d](t);
    if(bar===T.bars-1&&i>=12&&T.fill[i-12]!=='.')DRUM[T.fill[i-12]](t);   // petit roulement qui annonce la reprise
    if(s===0&&T.fill!=='....')DRUM.x(t);
    if(i%2===0){const e=T.ev[(bar*16+i)/2];if(e)voice(t,hz(e.m),e.len*2*spb*.92,T.mi);}}

  function tick(){if(!ac||!out||!cur||!bus||ac.state!=='running')return;const spb=60/cur.bpm/4,len=cur.bars*16;B=bus;
    if(next<ac.currentTime+.02){const k=Math.ceil((ac.currentTime+.06-next)/spb);step=(step+k)%len;next+=k*spb;}   // retard : on saute les notes manquées mais on reste sur le temps
    while(next<ac.currentTime+LOOK){play(cur,step,next,spb);next+=spb;step=(step+1)%len;}}

  /* Changement de thème : chaque thème joue dans son propre canal (son direct + réverbération).
     L'ancien canal baisse en fondu, ce qui coupe aussi les notes déjà préparées ; le nouveau monte en même temps. */
  function fade(g,to,t0,d){g.gain.cancelScheduledValues(t0);g.gain.setValueAtTime(g.gain.value,t0);g.gain.linearRampToValueAtTime(to,t0+d);}
  function switchTo(name){const now=ac.currentTime,first=!bus;
    if(bus){const o=bus;fade(o.dry,0,now,.9);fade(o.wet,0,now,1.4);setTimeout(()=>{try{o.dry.disconnect();o.wet.disconnect();}catch(err){}},4000);}
    curName=name;cur=name?THEMES[name]:null;bus=null;
    if(cur){bus={dry:ac.createGain(),wet:ac.createGain()};bus.dry.connect(out);bus.wet.connect(rev);
      for(const g of[bus.dry,bus.wet]){g.gain.setValueAtTime(0,now);g.gain.linearRampToValueAtTime(1,now+(first?.4:1));}
      step=0;next=now+.1;}}

  // Quel thème doit jouer maintenant
  function wanted(){if(muted)return null;if(state==='play'||state==='end')return THEMES[mapId]?mapId:'temple';return 'menu';}
  setInterval(()=>{if(!ac)return;init();const w=wanted();if(w!==curName)switchTo(w);tick();},50);
  document.addEventListener('visibilitychange',()=>{if(!ac)return;try{if(document.hidden)ac.suspend();else ac.resume();}catch(err){}});   // pas de musique quand l'appli est en arrière-plan
  return {THEMES,get playing(){return curName;}};
})();
