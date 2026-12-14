// Verfolgung über einen kleinen Sichtgraphen der begehbaren Flure
const bestie=new T.Group(),maul=new T.Group(),kabel=[],fleisch=new T.Group()
let ki,schreckLicht
function monsterBauen(){
 welt.add(bestie);bestie.add(fleisch,maul);bestie.visible=false
 const farben=[0x51241d,0x793f2c,0x673e24,0x485426,0x331915,0x92632e,0x372820,0x916a45]
 function brocken(g,x,y,z,w,h,d,c,lit=false){
  let b=new T.Mesh(new T.IcosahedronGeometry(1,1),mat(c,lit));b.position.set(x,y,z);b.scale.set(w,h,d);g.add(b);b.castShadow=!lit;return b
 }
 brocken(fleisch,0,.78,0,.53,.85,.39,0x311615)
 for(let i=0;i<97;i++){
  const t=i*.731,y=Math.random()*1.61,h=.08+Math.random()*.22,r=.21+Math.sin(y*2)*.14
  brocken(fleisch,Math.sin(t)*r,y+.12,Math.cos(t)*r*.77,h,h*1.25,h*.88,farben[i%8]).rotation.z=i
 }
 maul.position.set(0,1.31,.4)
 brocken(maul,0,0,0,.335,.428,.14,0x6e201e)
 brocken(maul,0,0,.057,.301,.37,.11,0x0b0706)
 for(let s of [-1,1]){
  brocken(maul,s*.17,.32,.067,.105,.093,.069,0x140e0c)
  brocken(maul,s*.17,.32,.125,.043,.039,.034,0xffd789,true)
  for(let i=-5;i<6;i++){
   let l=.086+Math.random()*.145,m=new T.Mesh(new T.ConeGeometry(.035,l,5),mat(0xcab381))
   m.position.set(i*.046,s*(.235-.004*i*i),.173-.002*i*i);m.rotation.z=(s>0?Math.PI:0)+Math.random()*.39;maul.add(m)
  }
 }
 for(let i=0;i<16;i++){
  let s=i%2?1:-1,l=.7+Math.random()*.93
  let kurve=new T.CatmullRomCurve3([new T.Vector3(),new T.Vector3(s*.36,-.22,.19),new T.Vector3(s*(.29+Math.random()*.4),-l*.7,-.31),new T.Vector3(s*.68,-l,.11)])
  let m=new T.Mesh(new T.TubeGeometry(kurve,10,.019+Math.random()*.024,5,false),mat([0x111515,0x151413,0x38241e,0x846536][i%4]))
  m.position.set(s*.25,l,0);bestie.add(m);kabel.push(m)
 }
 schreckLicht=licht(bestie,0,1.77,1.03,0xff6a43,1.43,2.4)
}
function dist(a,b){return Math.hypot(a.x-b.x,a.z-b.z)}
// Schnitt des Wegsegments mit den aufgeweiteten Kollisionsrechtecken.
function sicht(a,b,r=.04){
 const dx=b.x-a.x,dz=b.z-a.z
 for(let h of hindernisse){
  if(!h.an)continue
  let x=h.w*.5+r,z=h.d*.5+r,u=h.x-a.x,v=h.z-a.z
  if(Math.abs(dx)<1e-6&&Math.abs(u)>x||Math.abs(dz)<1e-6&&Math.abs(v)>z)continue
  let s1=dx?(u-x)/dx:-Infinity,s2=dx?(u+x)/dx:Infinity,t1=dz?(v-z)/dz:-Infinity,t2=dz?(v+z)/dz:Infinity
  if(Math.max(0,Math.min(s1,s2),Math.min(t1,t2))<=Math.min(1,Math.max(s1,s2),Math.max(t1,t2)))return false
 }
 return true
}
const knoten=[
 [26.6,32],[26.6,34.25],[21.2,34.25],[21.2,32.7],[14.2,34.25],[14.2,32],[9.15,34.25],
 [9.15,24],[7.2,23.76],[7.2,22],[3,23.98],[9.15,19],[8,16],[2.5,16],[2.1,13],[2,3],[8,3],[8.8,8.5],
 [12,8.5],[15.4,6.42],[16.3,4],[13.4,3.4],[20.7,6.42],[21,8.65],[27,8.7],[33.5,8.71],[33,5.4],[30.4,5.4],
 [34.45,8.8],[34.45,11.55],[32.6,11.5],[36.02,11.6],[38.1,11.55],[36.02,19.9],[33.78,19.9],
 [36.02,25.9],[39.35,25.9],[36.02,29.55],[39,29.55],[39,33.6],[33.98,28.7],[34.2,32],[31,34.2],
 [31,37.7],[35.5,37.7],[30.5,34.2],[30.5,32.45],[18.1,7.75],[8.65,35.9],[18.1,6.42],[36.02,28.7],[33.5,26.8]
].map(([x,z])=>({x,z}))
function netz(){
 for(let n of knoten)n.nachbarn=knoten.filter(b=>n!==b&&dist(b,n)<15&&sicht(n,b,.185))
}
function route(a,b){
 if(sicht(a,b,.18))return [b]
 let queue=knoten.filter(n=>sicht(a,n,.18)),weg=new Map(queue.map(n=>[n,[n]]))
 while(queue.length){
  const n=queue.shift(),pfad=weg.get(n)
  if(sicht(n,b,.18))return pfad.concat(b)
  for(let j of n.nachbarn)if(!weg.has(j)){weg.set(j,pfad.concat(j));queue.push(j)}
 }
 return []
}
const eisMaterial=new T.MeshPhongMaterial({color:0x98daf7,emissive:0x174861,shininess:85,flatShading:true})
function vereisen(an){
 bestie.traverse(m=>{
  if(!m.isMesh)return
  if(an){m.userData.warm=m.material;m.material=eisMaterial}
  else if(m.userData.warm)m.material=m.userData.warm
 })
}
function frisch(){
 vereisen(false)
 ki={modus:'wartet',plan:[],ziel:null,nächste:0,bis:0,herz:0,schritt:0,schacht:0,ablenkung:0,frist:0,wechsel:0}
 bestie.visible=kälte.visible=false;lichtEis.intensity=0;schreckLicht.intensity=1.43;bestie.rotation.set(0,0,0);gefahr=0
}
function ausSchacht(i,warte=1.8){
 let {x,z}=auslässe[i]
 if(i===1){x=25;z=32.25}
 bestie.position.set(x,i===3?-1.98:3,z);bestie.visible=false
 Object.assign(ki,{modus:'schacht',schacht:i,bis:zeit+warte,wechsel:zeit+31,plan:[],nächste:0,ziel:null,frist:zeit+warte+2.6})
 if(abstand(x,z)<16)Ton.kratzen(clamp((x-p.x)/8,-.85,.85))
}
function folge(ziel,tempo,dt){
 let pos=bestie.position
 if(zeit>ki.nächste||!ki.ziel||dist(ki.ziel,ziel)>.7){
  ki.nächste=zeit+.43;ki.ziel={x:ziel.x,z:ziel.z};ki.plan=route(pos,ki.ziel)
 }
 let q=ki.plan[0]
 if(!q)return
 let d=dist(q,pos),a=Math.min(1,dt*tempo/(d||1))
 pos.x+=(q.x-pos.x)*a;pos.z+=(q.z-pos.z)*a
 bestie.rotation.y=Math.atan2(q.x-pos.x,q.z-pos.z)
 if(d<.1)ki.plan.shift()
}
function monsterTick(dt){
 if(phase<6||verloren||ki.modus==='eis')return
 let m=bestie.position,d=dist(p,m)
 const sk=.94+plattenAnzahl*.082
 bestie.scale.setScalar(sk);fleisch.scale.y=1+.038*Math.sin(zeit*5)
 maul.rotation.z=.13*Math.sin(zeit*3)
 kabel.forEach((k,i)=>{k.rotation.y=Math.sin(i+zeit*4)*.43;k.rotation.z=Math.sin(i+zeit*2.7)*.22})
 if(ki.modus==='schacht'){
  gefahr=0
  if(zeit<ki.bis)return
  bestie.visible=true
  m.y=(ki.schacht===3?-2:3)*Math.max(0,1-(zeit-ki.bis)/1.44)
  if(m.y!==0)return
  ki.modus='streift';ki.patrouille=null
 }
 if(!bestie.visible)return
 gefahr=clamp(1-d/10,0,1)
 if(zeit>ki.herz&&d<8){ki.herz=zeit+.48+d*.083;Ton.herz()}
 if(zeit>ki.schritt&&d<14){
  ki.schritt=zeit+(ki.modus==='jagt'?.41:.84)
  let pan=clamp(((m.x-p.x)*Math.cos(p.yaw)-(m.z-p.z)*Math.sin(p.yaw))/Math.max(d,1),-.94,.94)
  Ton.fx(132,27,.56,.45*gefahr+.04,'triangle',0,pan);Ton.fx(910,100,.46,.36*gefahr+.03,'rauschen',.035,pan)
 }
 let nah=sicht(m,p,.06),sieht=nah&&!versteckt&&d<(duck?3.4:lampe?9:6.7),laut=lauf&&geht&&d<14
 if(phase===12){
  if(zeit>ki.frist)folge(p,1.25,dt)
  if(zeit>ki.frist&&d<.82&&nah)jumpscare()
  return
 }
 if(zeit<ki.ablenkung){
  ki.modus='drucker';folge(knoten[34],3.7,dt)
  if(lauf&&d<2.8&&nah){ki.ablenkung=0;ki.modus='hört';ki.spur={x:p.x,z:p.z}}
  if(d<.57&&nah&&!versteckt&&!duck&&zeit>ki.frist)jumpscare()
  return
 }
 if(zeit>ki.frist&&nah&&d<.78&&(!versteckt||versteckt>8))return jumpscare()
 if(sieht||laut){
  ki.modus=sieht?'jagt':'hört';ki.bis=zeit+10;ki.spur={x:p.x,z:p.z};ki.wechsel=zeit+25
 }else if(['jagt','hört','drucker'].includes(ki.modus)){
  ki.modus='sucht';ki.bis=zeit+10;ki.spur=ki.spur||knoten[34]
 }
 if(ki.modus==='sucht'&&zeit>ki.bis){ki.modus='streift';ki.patrouille=null}
 if(ki.modus==='streift'){
  if(zeit>ki.wechsel&&d>7){
   let liste=phase<8?[0,1]:phase<10?[0,4]:[4,2]
   let i=liste.find(i=>i!==ki.schacht&&dist(p,auslässe[i])>5)
   if(i!==undefined)return ausSchacht(i)
  }
  if(!ki.patrouille||dist(m,ki.patrouille)<.45||zeit>ki.bis){
   let liste=phase<8?[1,6,7,12,14,17]:phase<10?[17,19,21,24,25,27]:[28,30,31,33,35,37]
   ki.patrouille=knoten[liste[Math.floor(Math.random()*liste.length)]];ki.bis=zeit+12
  }
  folge(ki.patrouille,1.42,dt)
 }else if(ki.spur){
  if(ki.modus==='sucht'&&dist(m,ki.spur)<.35){
   const nahpunkte=knoten.filter(n=>dist(n,m)>1.5&&dist(n,m)<5&&sicht(m,n,.2))
   if(nahpunkte.length)ki.spur=nahpunkte[Math.floor(Math.random()*nahpunkte.length)]
   else bestie.rotation.y+=dt
  }
  folge(ki.spur,ki.modus==='jagt'?3.19:ki.modus==='hört'?2.54:1.55,dt)
 }
}
function jumpscare(){
 if(verloren)return
 verloren=gesperrt=true;versteckt=0;ereignisse=[];Ton.still();treffer={start:zeit}
 $('hud').hidden=true;blitz('#020405',.145)
 let m=bestie.position
 p.yaw=Math.atan2(p.x-m.x,p.z-m.z);p.pitch=0;duck=false;lampe=true
 später(.145,()=>{Ton.schreck();beben=.14;blitz('#7f140f44',.16)})
 später(.85,()=>blitz('#050303',3))
 später(1.48,()=>dialog('Erwischt',plattenAnzahl?'Weiter bei Festplatte H'+plattenAnzahl+'.':'Zurück zum Blackout an der Treppe Südwest.','Erneut versuchen',()=>beginnen(true)))
}

