const T=THREE,$=s=>document.getElementById(s),bytes=s=>Uint8Array.from(atob(s),x=>x.charCodeAt(0))
const renderer=new T.WebGLRenderer({canvas:$('bild'),antialias:true,powerPreference:'high-performance'})
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap
const welt=new T.Scene(),menü=new T.Scene(),kamera=new T.PerspectiveCamera(70,1,.035,65),vorschau=new T.PerspectiveCamera(44,1,.1,30)
welt.background=new T.Color(0x0a141a);welt.fog=new T.FogExp2(0x1a292c,.041)
menü.background=new T.Color(0x071115);menü.fog=new T.FogExp2(0x0b191c,.061)
welt.add(kamera);kamera.rotation.order='YXZ'
const modelle={},figuren=[],namen=['Samuel','Jonas','Christopher','Marvin'],ids=namen.map(n=>n.toLowerCase())
async function modelleLaden(){
 const loader=new T.GLTFLoader()
 await Promise.all(Object.keys(MODELLE).map(async id=>{
  const g=(await loader.parseAsync(bytes(MODELLE[id]).buffer,'')).scene
  g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}})
  modelle[id]=g
 }))
}
const würfel=new T.BoxGeometry(),mats=new Map(),flach=new Map()
function mat(c,unlit=false){
 if(c.isMaterial)return c
 const liste=unlit?flach:mats
 if(!liste.has(c))liste.set(c,unlit?new T.MeshBasicMaterial({color:c}):new T.MeshLambertMaterial({color:c}))
 return liste.get(c)
}
function box(g,x,y,z,w,h,d,c,leuchtet=false){
 const m=new T.Mesh(würfel,mat(c,leuchtet));m.scale.set(w,h,d);m.position.set(x,y,z);g.add(m)
 m.receiveShadow=true;m.castShadow=!leuchtet;return m
}
function licht(g,x,y,z,farbe,stärke,weite=6){
 let l=new T.PointLight(farbe,stärke,weite,1.7);l.position.set(x,y,z);g.add(l);return l
}
function leinwand(w,h){
 const c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d')
}
function textur(ctx){
 const map=new T.CanvasTexture(ctx.canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;return map
}
function schrift(g,x,y,z,w,h,text,r=0,bg='#182328',fg='#f1f0df',hell=false){
 const a=leinwand(512,Math.max(48,Math.round(512*h/w)))
 a.fillStyle=bg;a.fillRect(0,0,512,a.canvas.height);a.textAlign='center';a.textBaseline='middle'
 let zeilen=text.split('|'),höhe=a.canvas.height/zeilen.length
 a.font='bold '+Math.min(94,höhe*.61)+'px Arial';a.fillStyle=fg
 zeilen.forEach((s,i)=>a.fillText(s,256,höhe*(i+.52),480))
 const m=new T.Mesh(new T.PlaneGeometry(w,h),new (hell?T.MeshBasicMaterial:T.MeshLambertMaterial)({map:textur(a)}))
 m.rotation.y=r;m.position.set(x,y,z);g.add(m);return m
}
function boden(g,x,z,w,d){
 let a=leinwand(512,512)
 for(let i=0;i<512;i+=64)for(let j=0;j<512;j+=64){
  let l=24+Math.random()*5;a.fillStyle='hsl(190,9%,'+l+'%)';a.fillRect(i,j,63,63)
  for(let k=0;k<64;k+=2){a.fillStyle='#84908a18';a.fillRect(i+k,j,1,63)}
 }
 let map=textur(a);map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(w/4,d/4)
 box(g,x,-.06,z,w,.12,d,new T.MeshLambertMaterial({map}))
}
function bündle(g){
 // Statische Quader nach Materialart zusammenfassen. Die Farben bleiben an den Ecken.
 let sammlung={}
 for(const m of [...g.children]){
  if(m.geometry!==würfel||m.material.map||m.userData.bewegt||m.material.transparent)continue
  let k=m.material.isMeshBasicMaterial?'hell':'raum'
  m.updateMatrix();let geo=würfel.clone().applyMatrix4(m.matrix),arr=[]
  for(let i=0;i<24;i++)arr.push(...m.material.color.toArray())
  geo.setAttribute('color',new T.Float32BufferAttribute(arr,3))
  ;(sammlung[k]??=[]).push(geo);g.remove(m)
 }
 for(let [k,liste] of Object.entries(sammlung)){
  let m=new T.Mesh(T.mergeGeometries(liste),new (k==='hell'?T.MeshBasicMaterial:T.MeshLambertMaterial)({vertexColors:true}))
  m.receiveShadow=true;m.castShadow=k!=='hell';g.add(m)
 }
}
function fenster(g,x,z,breite,r=0,start=false){
 const o=new T.Group();o.position.set(x,0,z);o.rotation.y=r;g.add(o)
 let n=Math.max(1,Math.round(breite/1.35))
 for(let i=0;i<n;i++){
  const w=breite/n,u=-breite/2+w*(i+.5)
  box(o,u,1.65,0,w,.04,.11,0x293d3d)
  if(start){
   box(o,u,1.65,-.08,w,1.99,.05,0x244756,true)
   for(let j=0;j<19;j++)box(o,u,.78+j*.095,.03,w,.05,.07,0x192225).rotation.x=.32
  }
  box(o,u-w/2,1.65,0,.066,2.1,.13,0x293234)
 }
 box(o,0,.7,0,breite,.1,.24,0x64726c);box(o,0,2.65,0,breite,.12,.19,0x333e3e);bündle(o)
}
let pcBild
function monitor(g,x,y,z,r,display){
 let o=new T.Group();o.position.set(x,y,z);o.rotation.y=r;g.add(o)
 box(o,0,.026,0,.29,.04,.2,0x151b1c);box(o,0,.16,0,.048,.3,.06,0x1e2526)
 box(o,0,.355,0,.7,.42,.055,0x101617)
 if(display){
  const screen=schrift(o,0,.36,.032,.66,.37,display,0,'#1442ab','#def4ff',true)
  if(g===welt)pcBild=screen
 }
 else box(o,0,.36,.031,.66,.38,.01,0x091116)
 box(o,.3,.166,.031,.012,.008,.01,0x73ebb7,true)
 box(o,0,.035,.36,.46,.032,.15,0x192022)
 for(let j=0;j<5;j++)box(o,0,.054,.3+j*.029,.43,.005,.006,0x73787a)
 box(o,.35,.04,.35,.072,.055,.11,0x292f31);bündle(o)
}
function tisch(g,x,z,w=1.8,d=.84){
 box(g,x,.765,z,w,.067,d,0x918576)
 for(let s of [-1,1]){
  box(g,x+s*(w/2-.12),.375,z,.075,.75,d*.8,0x485256)
  box(g,x+s*(w/2-.12),.037,z,.13,.06,d*.9,0x202c2e)
 }
}
function stuhl(g,x,z,r=0){
 let o=new T.Group();o.position.set(x,0,z);o.rotation.y=r;g.add(o)
 box(o,0,.47,0,.5,.1,.49,0x232c30);box(o,0,.79,.22,.46,.6,.1,0x263336).rotation.x=.12
 box(o,0,.24,0,.08,.42,.08,0x657077)
 for(let a=0;a<3;a++)box(o,0,.07,0,.05,.06,.6,0x141b1d).rotation.y=a*1.047
 for(let s of [-1,1])box(o,s*.265,.65,0,.05,.06,.38,0x192123)
 bündle(o)
}
function regal(g,x,z,w=1,r=0){
 let o=new T.Group();g.add(o);o.position.set(x,0,z);o.rotation.y=r
 for(let s of [-1,1])box(o,s*w/2,1,z*0,.045,2,.41,0x65706b)
 for(let i=0;i<5;i++){
  box(o,0,i*.45+.15,0,w,.04,.42,0x9ba095)
  for(let j=0;j<w*9-1;j++){
   let u=-w*.5+.09+j*.106;if(Math.random()<.16)continue
   box(o,u,i*.45+.355,0,.093,.37,.31,[0x485657,0x7f382b,0x405666,0x868771][Math.floor(Math.random()*4)])
   box(o,u,i*.45+.39,.16,.066,.136,.01,0xc8c9b9)
  }
 }
 bündle(o)
}
const fokus=licht(menü,0,1.9,1.6,0xffd8b5,3.8,3.3)
function auswahlBauen(){
 boden(menü,0,0,18,14);box(menü,0,3.54,0,18,.1,14,0x4d5656)
 box(menü,0,1.7,-3.6,18,3.6,.15,0x46534f)
 fenster(menü,-3.4,-3.43,4,0,true);fenster(menü,3.4,-3.43,4,0,true)
 for(let s of [-1,1]){
  tisch(menü,3.55*s,-1.45,3.3,1.05);monitor(menü,3.42*s,.81,-1.5,-s*.44,s<0?' :( | Systemfehler | 0x000000EF':null)
  monitor(menü,4.22*s,.81,-1.49,-s*.12);stuhl(menü,3.88*s,-.5,s*.23)
  regal(menü,s*1.18,-3,1.05)
  for(let j=0;j<8;j++)box(menü,s*2.7,.828+j*.022,-1.48,.43,.02,.28,0x99988a).rotation.y=Math.random()*.15
  box(menü,0,3.37,s*.8,14,.08,.08,0x71777c)
  licht(menü,2.7*s,2.2,-1.8,0x8ddaff,5,5)
 }
 // Eine einzelne warme Schreibtischleuchte
 box(menü,2.65,.84,-1.1,.31,.05,.22,0x171715)
 box(menü,2.65,1.17,-1.1,.044,.66,.04,0x161b18).rotation.z=-.23
 box(menü,2.6,1.5,-1.1,.45,.04,.05,0x1c1917).rotation.z=.22
 let schirm=new T.Mesh(new T.CylinderGeometry(.085,.18,.18,12),mat(0xb17032))
 schirm.position.set(2.4,1.4,-1.1);menü.add(schirm)
 box(menü,2.4,1.3,-1.1,.27,.025,.22,0xffedb5,true)
 licht(menü,2.4,1.25,-1.06,0xffa452,3.3,3.6)
 licht(menü,-3.4,1.25,-1.1,0x4d9dff,2,2.2)
 menü.add(new T.HemisphereLight(0xc9deda,0x8e9ba8,.35))
 let key=new T.DirectionalLight(0xffebce,1.02);key.position.set(-2,3,4);menü.add(key)
 let rim=new T.DirectionalLight(0x7bebff,1.75);rim.position.set(1,2,-4);menü.add(rim)
 for(let i=0;i<4;i++){
  let f=modelle[ids[i]].clone();f.position.x=(i-1.5)*1.31;menü.add(f);figuren.push(f)
  const a=leinwand(128,128),v=a.createRadialGradient(64,64,0,64,64,64)
  v.addColorStop(0,'#000f');v.addColorStop(1,'#0000');a.fillStyle=v;a.fillRect(0,0,128,128)
  let m=new T.Mesh(new T.PlaneGeometry(1.65,1.1),new T.MeshBasicMaterial({map:textur(a),transparent:true,depthWrite:false}))
  m.rotation.x=-Math.PI/2;m.position.set(f.position.x,.012,0);menü.add(m)
 }
 bündle(menü)
}
const hindernisse=[],türen={},objekte=[],lampen=[],notlicht=[],auslässe=[],räume=new T.Group()
welt.add(räume)
const raumlicht=new T.HemisphereLight(0xe4f6ff,0xa5aaa0,1.55),sonne=new T.DirectionalLight(0xfff0d7,.68)
sonne.position.set(-3,6,2);welt.add(raumlicht,sonne)
const umfeld=licht(welt,0,2.48,0,0xeaffff,3.5,6),rot=licht(welt,0,2.35,0,0xff2510,0,5)
const tasche=new T.SpotLight(0xfff3d9,0,22,.55,.69,1.35)
tasche.castShadow=true;tasche.shadow.mapSize.set(1024,1024);tasche.shadow.bias=-.0003;tasche.shadow.normalBias=.018;tasche.shadow.camera.near=.08
tasche.position.set(.13,-.13,-.12);tasche.target.position.set(.03,-.05,-6);kamera.add(tasche,tasche.target)
function sperre(x,z,w,d,an=true){
 const h={x,z,w,d,an};hindernisse.push(h);return h
}
function fest(x,y,z,w,h,d,c){sperre(x,z,w,d);return box(räume,x,y,z,w,h,d,c)}
function objekt(x,z,name,aktion,reichweite=1.65,y=1.15){
 let o={x,z,name,aktion,reichweite,y};objekte.push(o);return o
}
function mauer(x,z,w,d,art){
 if(w<.001||d<.001)return
 const waag=w>d,h=PLAN.höhe
 if(art==='hof'){
  box(räume,x,.35,z,w,.7,d,0x75837e);box(räume,x,(h+2.65)/2,z,w,h-2.65,d,0x748780)
  fenster(welt,x,z,waag?w:d,waag?0:Math.PI/2)
 }else{
  box(räume,x,h/2,z,w,h,d,art==='außen'?0x7f9290:0xb8c1b6)
  box(räume,x,1.01,z,w+.014,.065,d+.014,0x3e615d)
  box(räume,x,.51,z,w+.009,.98,d+.009,0x667f7b)
 }
 box(räume,x,.062,z,w+.03,.124,d+.03,0x243134)
 sperre(x,z,w,d)
}
function wändeBauen(){
 const b=PLAN.dicke,H=PLAN.höhe,h=PLAN.türhöhe
 for(let [x,z,X,Z,art] of PLAN.wände){
  let quer=z===Z,a=quer?x:z,e=quer?X:Z
  let lücken=PLAN.türen.filter(t=>quer?t[3]==='x'&&t[2]===z&&t[1]>x&&t[1]<X:t[3]==='z'&&t[1]===x&&t[2]>z&&t[2]<Z).sort((a,b)=>a[quer?1:2]-b[quer?1:2])
  function teil(end){let m=(a+end)/2; mauer(quer?m:x,quer?z:m,quer?end-a:b,quer?b:end-a,art)}
  for(let [id,u,v,dir,w,status,titel,s] of lücken){
   let p=quer?u:v
   teil(p-w/2);a=p+w/2
   const gruppe=new T.Group();gruppe.position.set(u,0,v);gruppe.rotation.y=quer?0:Math.PI/2;welt.add(gruppe)
   box(gruppe,0,(H+h)/2,0,w,H-h,b,0x9caaa2)
   for(let sign of [-1,1])box(gruppe,sign*(w/2-.027),h/2,0,.054,h,b+.065,0x303f40)
   box(gruppe,0,h-.045,0,w,.09,b+.06,0x303f40)
   const tür=new T.Group();gruppe.add(tür)
   box(tür,0,h/2,0,w-.06,h-.06,.085,status==='code'?0x33474c:id==='BT'?0x8f2f25:0x654e3b)
   box(tür,0,1.59,0,w*.51,.43,.094,0x192528);box(tür,w*.31,1.04,0,.22,.042,.17,0xc8caca)
   if(status==='code'){
    box(tür,-.27,1.37,s*.072,.17,.3,.087,0x101515)
    for(let i=0;i<12;i++)box(tür,-.32+i%3*.05,1.42-Math.floor(i/3)*.045,s*.12,.028,.022,.01,0x95c6b7,true)
    box(tür,-.27,1.48,s*.12,.12,.033,.01,0xff2819,true)
   }
   if(titel)schrift(gruppe,0,2.43,s*.094,Math.min(w+.5,1.7),.26,titel,s>0?0:Math.PI,'#142d31','#e9eee4',true)
   const offen=status==='offen'||status==='defekt';tür.visible=!offen
   türen[id]={id,x:u,z:v,tür,gruppe,status,titel,block:sperre(u,v,quer?w:b,quer?b:w,!offen)}
   if(id==='S4'){
    for(let i=0;i<4;i++)schrift(gruppe,0,.42+i*.38,-.045,2.38,.13,'///   GESPERRT   ///   GESPERRT   ///',Math.PI,'#f8bc38','#16150d').rotation.z=(i%2?.13:-.11)
    sperre(u,v,2.42,.16)
    for(let i=0;i<6;i++)box(gruppe,0,-.11-i*.14,.25+i*.42,2.4,.15,.4,0x718082)
   }
   if(id==='S5'||id==='S4'||id==='BT')schrift(gruppe,0,2.78,s*.12,.67,.23,'↘  AUSGANG',s>0?0:Math.PI,'#12674c','#cbffe0',true)
   bündle(gruppe);bündle(tür)
  }
  teil(e)
 }
}
function schalten(id,offen){
 const d=türen[id];d.tür.visible=!offen;d.block.an=!offen
}
function leuchte(x,z,quer=false){
 const g=new T.Group();welt.add(g);g.position.set(x,PLAN.höhe-.1,z);if(quer)g.rotation.y=Math.PI/2
 box(g,0,0,0,.48,.12,1.3,0x343e3f)
 const m=box(g,0,-.065,0,.41,.026,1.22,0xf5fff2,true)
 const n=box(g,0,-.088,0,.19,.04,.19,0xff3921,true)
 n.visible=false;lampen.push(m);notlicht.push(n)
}
function sitzen(an){
 kollege.position.y=an?-.39:0
 for(const seite of ['L','R']){
  const bein=kollege.getObjectByName('leg'+seite)
  bein.rotation.x=an?-1.07:0
  bein.scale.y=an?.75:1
 }
}
function büro(){
 boden(welt,20.5,20.5,41,41)
 for(let [x,z,w,d] of [[20.5,5,41,10],[5,20.1,10,20.2],[36.2,20.1,9.6,20.2],[20.5,35.6,41,10.8]]){
  box(räume,x,PLAN.höhe+.06,z,w,.12,d,0x858f8b)
  for(let i=-w/2;i<w/2;i+=1.2)box(räume,x+i,PLAN.höhe-.01,z,.022,.02,d,0x505c5b)
  for(let i=-d/2;i<d/2;i+=1.2)box(räume,x,PLAN.höhe-.01,z+i,w,.02,.022,0x505c5b)
 }
 box(räume,20.7,.005,20.1,21.15,.01,20,0x071517,true)
 wändeBauen()
 for(let x=9;x<32;x+=3.6)leuchte(x,34.26,true)
 for(let z=8;z<34;z+=4)leuchte(9.15,z)
 for(let x=12;x<35;x+=4)leuchte(x,x>16&&x<20?6.4:8.55,true)
 for(let z=11;z<32;z+=3.6)leuchte(36,z)
 for(let [x,z] of [[36,37],[39,39],[31,38],[21,32],[25,32],[14.2,32],[5,8],[5,14],[30,6],[39,26],[39,32],[33,17],[2,23],[16,3]])leuchte(x,z,true)
 // IT und Zeiterfassung
 for(let i=0;i<2;i++){
  let x=36+i*2.65;tisch(räume,x,36.98,2.3);sperre(x,36.98,2.3,.84)
  monitor(welt,x,.8,36.87,0,i?null:':(   | Der PC konnte nicht starten. | SYSTEMFEHLER   0x000000EF')
  if(i)stuhl(welt,x,37.83)
  box(räume,x+.86,.98,36.93,.26,.36,.44,0x1a2325)
  for(let j=0;j<6;j++)box(räume,x+.86,.94+j*.026,37.153,.18,.009,.01,0x4b6162)
 }
 fenster(welt,37,40.86,7,Math.PI,true)
 regal(welt,40.6,39.7,1.7,-Math.PI/2);sperre(40.6,39.7,.5,1.8)
 fest(29.72,1.41,37.75,.29,.57,.45,0x233434)
 schrift(welt,29.88,1.48,37.75,.39,.2,'23:57 | ZEITERFASSUNG',Math.PI/2,'#174637','#abffbd',true)
 box(räume,29.88,1.28,37.75,.02,.035,.24,0x76ffbb,true)
 schrift(welt,29.61,1.97,37.75,1.35,.24,'Zeiterfassung',Math.PI/2,'#223334','#efffff',true)
 schrift(welt,36,1.92,35.092,1.6,.33,'IT  /  Nachtdienst',0,'#1b393a','#c8dcd4')
 for(let i=0;i<4;i++){
  const m=box(räume,35.48+.31*i,1.49,35.1,.26,.32,.017,i===1?0xe8c65c:0xd9d8bf);m.rotation.z=.12*Math.sin(i*3.4)
  box(räume,35.48+.31*i,1.62,35.12,.025,.025,.02,0xc33625)
 }
 regal(welt,39.6,35.46,2.3);sperre(39.6,35.46,2.3,.54)
 // Chef und Telefonbox
 tisch(räume,20.35,31.42,2.6);sperre(20.35,31.42,2.6,.84);monitor(welt,19.7,.8,31.43,.25)
 stuhl(welt,20.1,30.77,Math.PI)
 türen.S2.papier=box(welt,20.97,.81,31.6,.38,.015,.42,0xfffbeb);türen.S2.papier.visible=false
 fest(14.2,.9,30.69,1.61,.08,.63,0x716253)
 box(räume,14.2,1.07,30.83,.43,.24,.31,0x212526);türen.S6.hörer=box(welt,14.2,1.23,30.86,.51,.1,.12,0x0a0f10)
 box(räume,14.2,1.51,30.37,1.12,.46,.085,0x172327)
 schrift(welt,14.2,1.51,30.42,1.06,.38,'Nebenstelle 06',0,'#131f1d','#a9ccc2',true)
 türen.S6.display=schrift(welt,14.2,1.51,30.428,1.06,.38,'KEINE NUMMER|VERBUNDEN',0,'#270c08','#ff6858',true)
 türen.S6.service=schrift(welt,14.2,1.51,30.43,1.06,.38,'Druckerservice|VERBUNDEN',0,'#071b16','#99ffc6',true)
 türen.S6.schwarz=box(welt,14.2,1.51,30.44,1.06,.38,.008,0x030605,true)
 for(let i=0;i<12;i++)box(räume,14.15+i%3*.05,1.13-Math.floor(i/3)*.047,30.99,.035,.025,.01,0x97aaa1)
 türen.S6.led=box(welt,14.37,1.12,31,.025,.034,.01,0xfe311a,true)
 for(let s of [-1,1])box(räume,14.2+s*.72,1.15,33.39,.38,2.18,.024,new T.MeshLambertMaterial({color:0x9de7ef,transparent:true,opacity:.22}))
 // Küche und Wegweiser
 for(let [x,z,w] of [[25.35,30.73,5.55],[1.65,21.5,2.8]]){
  if(x<3){
   sperre(x,z,w,.76)
   for(let s of [-1,1])box(räume,x+s*(w/2-.07),.47,z,.11,.94,.76,0x657270)
  }else fest(x,.47,z,w,.94,.76,0x657270)
  box(räume,x,.96,z,w+.05,.06,.8,0xcfcfbb)
  for(let i=0;i<w-.7;i+=.8){box(räume,x-w/2+i+.4,1.93,z,.78,.85,.58,0xb6b8aa);if(x>3)box(räume,x-w/2+i+.42,.79,z+.39,.18,.035,.04,0x101517)}
 }
 for(let [x,z,r,s] of [[29.61,36.1,1.57,'↓ Treppe Südost'],[7.31,36.4,1.57,'↑  B1   /   Nordflügel'],[18,33.61,0,'← Telefonbox'],[31.85,6.7,1.57,'Empfang'],[36.88,30.8,-1.57,'Serverraum  →']]){
  schrift(welt,x,1.7,z,1.15,.23,s,r,'#174546','#d7ece3',true)
 }
 schrift(welt,32.88,1.84,36.48,1.32,.25,'Treppe Südwest  →',-Math.PI/2,'#174546','#d7ece3',true)
 for(let [i,[x,z]] of PLAN.lüftung.entries()){
  let y=i===3?.036:2.86
  box(räume,x,y,z,1.03,.095,.8,0x12191b)
  for(let j=0;j<12;j++)box(räume,x,y+(i===3?.061:-.061),z-.36+j*.065,.99,.028,.026,0x656c6e)
  auslässe.push({x,z})
 }
}

