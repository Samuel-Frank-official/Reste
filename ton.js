// Geräusche und Raumklang aus Web Audio. Sprache wird lokal dekodiert.
const Ton=(()=>{
 let ac,master,noise,brumm,luft,stumm=false,aktiv=[],sprache={},hall
 function bus(v,dest){
  const g=ac.createGain();g.gain.value=v;g.connect(dest||master);return g
 }
 function quelle(w,f){
  let s
  if(w==='rauschen'){s=ac.createBufferSource();s.buffer=noise;s.loop=true}
  else {s=ac.createOscillator();s.type=w;s.frequency.value=f}
  return s
 }
 function start(){
  if(ac){ac.resume();return}
  ac=new AudioContext()
  const limit=ac.createDynamicsCompressor();limit.connect(ac.destination)
  master=bus(stumm?0:.66,limit)
  noise=ac.createBuffer(1,ac.sampleRate*3,ac.sampleRate)
  let d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1
  hall=ac.createConvolver();hall.buffer=ac.createBuffer(2,ac.sampleRate*1.6,ac.sampleRate)
  for(let n=0;n<2;n++){d=hall.buffer.getChannelData(n);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/d.length,3)}
  hall.connect(bus(.27))
  brumm=bus(.03);luft=bus(.02)
  for(const f of [48,49.3,96,145,291]){let s=quelle('sine',f);s.connect(bus(f>140?.14:.65,brumm));s.start()}
  let s=quelle('rauschen'),filter=ac.createBiquadFilter();filter.frequency.value=740;s.connect(filter);filter.connect(luft);s.start()
  for(let [k,v] of Object.entries(STIMMEN))ac.decodeAudioData(bytes(v).buffer).then(b=>sprache[k]=b)
 }
 function fx(f,end,t,v,w='sine',delay=0,pan=0,anstieg=.035,panEnde=pan){
  if(!ac)return
  let now=ac.currentTime+delay,s=quelle(w,f),g=bus(0),p=ac.createStereoPanner()
  p.pan.setValueAtTime(pan,now);p.pan.linearRampToValueAtTime(panEnde,now+t);p.connect(g);g.connect(hall)
  let a=s
  if(w==='rauschen'){
   a=ac.createBiquadFilter();a.type='bandpass';a.Q.value=1.6;a.frequency.value=f;s.connect(a)
  }
  a.connect(p);a.frequency.setValueAtTime(f,now);a.frequency.exponentialRampToValueAtTime(end,now+t)
  g.gain.setValueAtTime(.0001,now);g.gain.exponentialRampToValueAtTime(v,now+Math.min(anstieg,t*.78));g.gain.exponentialRampToValueAtTime(.0001,now+t)
  s.start(now);s.stop(now+t+.05);aktiv.push(s)
  s.onended=()=>{aktiv=aktiv.filter(x=>x!==s);g.disconnect()}
 }
 function stimme(id,rate=1,telefon=false,fern=false,pan=0){
  if(!sprache[id])return
  const düster=telefon&&rate<.95
  for(let i=0;i<=(düster?2:0);i++){
   const s=ac.createBufferSource();s.buffer=sprache[id];s.playbackRate.value=rate*[1,.983,.59][i]
   let f=ac.createBiquadFilter();f.type=telefon?'bandpass':'lowpass';f.frequency.value=fern?430:telefon?(düster?670:1450):6800;f.Q.value=telefon?.58:.1
   let g=bus((fern?.75:1.04)*[1,.49,.38][i]),ort=ac.createStereoPanner()
   ort.pan.value=pan;s.connect(f);f.connect(ort);ort.connect(g);g.connect(bus(düster?1.45:.23,hall));s.start(ac.currentTime+i*.053)
   aktiv.push(s);s.onended=()=>{aktiv=aktiv.filter(x=>x!==s);g.disconnect()}
  }
 }
 function krach(){
  fx(155,24,1.9,.85);fx(600,65,.95,.8,'rauschen');fx(385,150,.9,.13,'triangle',.1)
  fx(98,36,.85,.58,'sine',.36)
 }
 function kratzen(pan=.65){
  for(let i=0;i<8;i++)fx(2000+Math.random()*1900,270,.4,.19,'rauschen',i*.11,pan)
  fx(122,38,2,.44,'triangle',.45,pan);fx(480,95,1.5,.1,'sawtooth',.16,pan)
 }
 function klingeln(v,pan){
  for(let i=0;i<2;i++)for(let j=0;j<7;j++)for(let f of [970,1370,2420])fx(f,f*.97,.16,v*(f>2000?.42:1),'sine',i*.57+j*.053,pan)
 }
 return {start,fx,stimme,krach,kratzen,klingeln,
  still(){aktiv.slice().forEach(s=>s.stop());aktiv=[]},
  pause(b){if(ac)b?ac.suspend():ac.resume()},
  umschalten(){stumm=!stumm;if(ac)master.gain.value=stumm?0:.66;return stumm},
  raum(nacht,nähe,pegel=1){if(ac){brumm.gain.setTargetAtTime((nacht?.035:.055)*pegel,ac.currentTime,.12);luft.gain.setTargetAtTime((.04+nähe*.21)*pegel,ac.currentTime,.12)}},
  atem(pan,v=1){
   fx(340,1280,1.42,.235*v,'rauschen',0,pan,.83,pan*.32)
   fx(81,132,1.21,.064*v,'triangle',0,pan,.75)
   fx(975,185,1.57,.22*v,'rauschen',1.22,pan*.32,.24,pan)
   fx(128,49,1.38,.074*v,'triangle',1.21,pan,.19)
  },
  schacht(pan){
   for(let [i,t] of [0,.16,.71,1.98].entries()){
    const ort=pan*(1-i*.61),v=[.09,.11,.17,.26][i]
    fx(194,64,.55,v,'triangle',t,ort,.008)
    fx(1700,770,.27,v,'rauschen',t,ort,.006)
    fx(622,610,.55,v*.17,'sine',t,ort,.008)
   }
  },
  drucken(){
   fx(150,490,.73,.11,'triangle')
   for(let i=0;i<5;i++){
    fx(234,222,.14,.034,'sawtooth',.19+i*.132)
    fx(2100,840,.26,.12,'rauschen',.23+i*.132)
   }
   fx(120,74,.24,.13,'triangle',.97)
  },
  schreck(){
   krach()
   for(const f of [73,107,153])fx(f*3,f*.43,1.16,.135,'sawtooth',.03,0,.085)
   fx(650,2260,.69,.32,'rauschen',0,-.8,.085,.8)
   fx(670,90,.88,.18,'triangle',.16,.8,.04,-.7)
  },
  piep(gut=true){fx(gut?820:170,gut?1070:100,.3,.19,gut?'sine':'square')},
  schritt(r){fx(145,48,.23,r?.23:.09);fx(1500,270,.21,r?.16:.06,'rauschen')},
  herz(){fx(95,35,.28,.46);fx(79,35,.3,.33,'sine',.23)}
 }
})()
