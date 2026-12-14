// Geräusche, Licht und kurze Reaktionen laufen auf der pausierbaren Spieluhr.
const spruchPaare={
 pc:['Hast du schon die IT angerufen? Ach so. Das sind ja wir.','Soll ich wen holen, der sich auskennt? Ach so. Das bist ja du.'],
 toner:['Ich drucke SCHWARZ! Wozu brauchst du jetzt Magenta?','Du bist ein Drucker. Wieso muss ich dir ein Konto anlegen?'],
 blatt:['Jetzt druckt er! Was ist das? Die Anleitung zum Drucken!','Ich hab einmal auf Drucken geklickt. Im März!'],
 laut:['Wieso steht da offline? Ich steh direkt davor!','Der Drucker hat mir gerade per Mail geschrieben, dass er kein Internet hat.'],
 grusel:['Wer kaut denn da so laut? Ich telefonier hier!','Kann der bitte leiser atmen? Ich versuch mich zu konzentrieren!'],
 hilfe:['Wenn noch einer fragt, ob ich ein Ticket hab, dann schrei ich!','Marvin? Wenn du das bist, dann hör bitte auf, die Decke zu essen.']
}
let effekte,reflex,glasLicht,blatt,stempelAnzeige,schein,treffer
function panVon(x,z){
 return clamp(((x-p.x)*Math.cos(p.yaw)-(z-p.z)*Math.sin(p.yaw))/Math.max(abstand(x,z),.4),-.91,.91)
}
function kollegenSpruch(id,fern=false){
 const name=jonas?'Jonas':'Marvin',dauer=id==='grusel'?3.4:3.85
 const pan=fern?panVon(33,19.5):panVon(kollege.position.x,kollege.position.z)
 Ton.stimme(id+(jonas?'J':'M'),jonas?1.12:.98,false,fern,pan*.73)
 sage(name+(fern?' (gedämpft)':'')+': '+spruchPaare[id][jonas?1:0],dauer)
 effekte.redet=zeit+dauer
}
function details(){
 // Unregelmäßige, feucht glänzende Oberfläche mit kleinen Schimmelflecken.
 const a=leinwand(256,256)
 a.fillStyle='#cec1aa';a.fillRect(0,0,256,256)
 for(let i=0;i<6200;i++){
  const r=Math.random()**4*9+.27
  a.fillStyle=['#2019144a','#5c190f77','#70794261','#ffdead66','#110f0b4a'][i%5]
  a.beginPath();a.arc(Math.random()*256,Math.random()*256,r,0,Math.PI*2);a.fill()
 }
 const haut=textur(a)
 const farben=new Map()
 for(const b of fleisch.children){
  const c=b.material.color.getHex()
  if(!farben.has(c))farben.set(c,new T.MeshPhongMaterial({map:haut,color:c,bumpMap:haut,bumpScale:.024,specular:0x93806b,shininess:27}))
  b.material=farben.get(c)
 }
 // Speichelfäden zwischen den beiden Zahnreihen
 for(let x of [-.173,-.14,.056,.152,.168]){
  let faden=new T.Mesh(new T.CylinderGeometry(.004,.001,.34-Math.abs(x)*.68,4),new T.MeshPhongMaterial({color:0xc2bba3,transparent:true,opacity:.38,shininess:60}))
  faden.position.set(x,0,.184-x*x*.7);faden.rotation.z=Math.sin(x*17)*.12;maul.add(faden)
 }
 renderer.localClippingEnabled=true
 const rand=[new T.Plane(new T.Vector3(0,1,0),-1.325),new T.Plane(new T.Vector3(0,-1,0),1.69),new T.Plane(new T.Vector3(1,0,0),-13.68),new T.Plane(new T.Vector3(-1,0,0),14.72)]
 reflex=maul.clone()
 reflex.traverse(o=>{
  if(!o.isMesh)return
  const auge=o.material.isMeshBasicMaterial
  o.material=new T.MeshBasicMaterial({color:auge?0xffefb4:o.material.color,transparent:true,opacity:auge?.91:.36,depthWrite:false,clippingPlanes:rand})
  o.castShadow=false
 })
 reflex.visible=false;welt.add(reflex)
 glasLicht=licht(welt,14.2,1.63,33.48,0xb7dcea,0,2.7)
 schein=licht(welt,14.2,1.47,30.85,0xa9d7c6,0,1.7)
 stempelAnzeige=schrift(welt,29.89,1.48,37.75,.39,.2,'AUSGESTEMPELT|Bitte gehen.',Math.PI/2,'#174637','#abffbd',true)
 const druck=schrift(welt,20.97,.821,31.6,.36,.404,'IT   /   TICKET  0001|PC startet nicht|Von mir  ·  An mich|Status   OFFEN',0,'#eae8d9','#172525')
 druck.rotation.x=-Math.PI/2;türen.S2.druck=druck
 box(welt,32.594,.958,19.86,.02,.055,.49,0x0b1115)
 blatt=schrift(welt,32.61,.96,19.86,.32,.46,'Testseite|Druck erfolgreich',0,'#eeeeea','#252c2a')
 blatt.rotation.order='YXZ';blatt.rotation.set(-Math.PI/2,Math.PI/2,0,'YXZ')
 blatt.material.side=T.DoubleSide;blatt.visible=false
}
function effekteStart(){
 effekte={redet:0,pc:phase>0?1:0,versuch:-5,zettel:-9,druck:0,fern:0,luft:zeit+13,schreck:-20,atem:0,jagd:false,
  relais:-10,lichtfolge:-10,strecke:0,schrittAb:0,stopp:0}
 türen.S5.tür.position.z=0
 türen.S6.schwarz.visible=false
 reflex.visible=blatt.visible=false;schein.intensity=glasLicht.intensity=0;treffer=null
 $('atem').style.opacity=0
 maul.rotation.set(0,0,0);maul.scale.setScalar(1)
}
function pcFehler(){
 if(!effekte.pc){
  pcBild.visible=true;ziel(1);sage('Bluescreen. Super. Jetzt schreibt sich die IT selbst ein Ticket.',3.1)
  effekte.pc=1
 }else{
  const witze=['Neu gestartet. Jetzt ist er schneller blau.','Problembehandlung abgeschlossen. Problem besteht weiterhin.','Ich geb auf. Der hat vor mir ausgestempelt.']
  sage(witze[(effekte.pc++-1)%witze.length],3)
  pcBild.visible=false;später(.34,()=>pcBild.visible=true)
 }
}
function maschine(){
 if(zeit<effekte.versuch+2)return
 effekte.versuch=zeit;Ton.piep(false)
 const wieder=phase>2
 Ton.stimme(wieder?'stempel2':'stempel',1.14,true)
 if(wieder)sage('„Sie sind bereits ausgestempelt. Bitte stellen Sie die Arbeit ein.“',3.65)
 else{warnung('Arbeitszeitbetrug!');sage(phase<2?ziele[phase]:'Erst an der Zeiterfassung ausstempeln.')}
}
function druckSzene(){
 const folge=['toner','blatt','laut'],id=folge[effekte.druck++%folge.length]
 kollegenSpruch(id)
 später(4,()=>{
  if(phase!==10)return
  Ton.drucken();effekte.zettel=zeit
  if(effekte.druck===1)sage('Es folgt dem Lärm. Mit C geduckt vorbeischleichen …',3.9)
 })
 if(effekte.druck===1)später(8.15,()=>{
  if(phase===10&&p.z>=16.5&&p.z<25.5){kollegenSpruch('blatt');effekte.druck++;spuk=zeit+7}
 })
}
function nahAnruf(t){
 // Die Glasbox hält das Monster draußen. Auf dem dunklen Display zeigt
 // sich seine Spiegelung, beim Umdrehen sieht man es durch die Glastür.
 if(t<0||phase!==5||!gesperrt)return
 schein.intensity=t<10.8?.08:t<16.25?.5:0
 const da=t>16.28&&t<22.86
 bestie.visible=da;reflex.visible=da&&t>18.53
 if(da){
  const vor=clamp((t-16.28)/3.3,0,1),hieb=Math.exp(-((t-21.96)**2)/.013)
  const x=14.2+8.8*(1-vor)**2+.048*Math.sin(t*5)
  bestie.position.set(x,0,34.38-.12*vor-.14*hieb)
  bestie.rotation.y=-Math.PI/2-Math.PI/2*vor
  bestie.scale.setScalar(1.02);maul.rotation.z=.16*Math.sin(t*4)
  maul.scale.y=.74+.11*Math.cos(t*9)+hieb*.36
  schreckLicht.intensity=.22+.85*hieb
  glasLicht.intensity=.36+1.23*hieb
  const sk=.26+.064*(t-18.5)+hieb*.64
  reflex.scale.setScalar(sk);reflex.rotation.z=maul.rotation.z
  reflex.position.set(14.2+clamp(x-14.2,-1,1)*.52,1.47+.018*Math.sin(t*5)-.16*hieb,30.48)
  rot.intensity*=.17;tasche.intensity*=.035
 }else if(t>=22.86){
  glasLicht.intensity=0;schreckLicht.intensity=1.43;maul.scale.setScalar(1)
 }
}
function telefonFolge(){
 Ton.fx(1200,440,3.8,.22,'rauschen');Ton.fx(72,34,10,.4)
 const zeile=(t,key,rate,text,dauer)=>später(t,()=>{Ton.stimme(key,rate,true);sage('„'+text+'“',dauer)})
 später(.46,()=>Ton.fx(560,130,1.94,.39,'rauschen'))
 zeile(1.18,'wer',.73,'Wir wissen, dass Sie noch da sind.',2.74)
 später(3.82,()=>{Ton.herz();beben=.041})
 zeile(4.34,'konto',.74,'Wir haben Zugriff auf Ihr Gerät.',2.84)
 später(7.21,()=>{sage('Die Hacker? Oder …',1.39);Ton.atem(-.88,.75)})
 zeile(8.81,'schwarz',.91,'Schwarz … nur noch zwei Prozent.',2.39)
 später(11.25,()=>{
  Ton.fx(3400,200,.22,.33,'rauschen');Ton.piep()
  türen.S6.display.visible=false;türen.S6.service.visible=true;ziel(5,'Druckerservice')
 })
 zeile(11.52,'ton',1.055,'Grüß Gott! Hier ist der Druckerservice. Es geht um die Tonernachbestellung.',4.62)
 später(16.24,()=>{
  türen.S6.service.visible=false;türen.S6.schwarz.visible=true;Ton.kratzen(.95);beben=.044
  sage('Das kommt aus der Lüftung in der Küche …',1.65)
 })
 zeile(17.99,'kopie',1.04,'Dieses Kratzen im Hintergrund … macht er das auch beim Kopieren?',3.72)
 später(20.3,()=>Ton.fx(87,38,1.57,.14,'sine',0,0,.93))
 später(21.94,()=>{beben=.14;Ton.fx(178,26,1.1,.69,'triangle');Ton.fx(1100,80,.65,.59,'rauschen');Ton.herz()})
 später(22.85,()=>{blitz('#010406',.47);Ton.piep(false);türen.S6.schwarz.visible=false})
 später(23.48,()=>{telefonTür.visible=false;türen.S6.hörer.visible=true;sage('… nur beim beidseitigen Drucken.',2.44)})
 später(26.2,()=>{gesperrt=false;nachtNachAnruf()})
}
function flurgeräusche(dt){
 const e=effekte
 // Die verriegelte Treppentür ruckt im Rahmen.
 const türzeit=zeit-e.relais
 if(türzeit<3.4){
  let z=0
  for(let t of [1.52,2.21,2.48]){
   const d=türzeit-t
   if(d>=0)z-=.078*Math.sin(d*53)*Math.exp(-12*d)
  }
  türen.S5.tür.position.z=z
 }
 // Nach T1 läuft der Stromausfall von der gegenüberliegenden Seite heran.
 const t=zeit-e.lichtfolge
 if(t<3.5){
  const front=36-14*t
  for(const n of notlicht){
   const a=n.parent.position
   if(a.z<10&&a.x>10)n.visible=a.x<front||t>2.66+(a.x-10)/40
  }
  if(t>1.44&&t<2.66&&gefahr<.45){
   rot.intensity*=.04
   tasche.intensity*=t<1.88?.1:.53
  }
 }
 if(phase<6||phase>11||verloren||versteckt||gefahr>.34||ende){e.strecke=0;return}
 if(geht){
  e.strecke+=dt
  e.stopp=zeit
 }else if(e.strecke>1.52&&zeit>e.stopp+.42&&zeit>e.schrittAb){
  // Ein einziger zusätzlicher Schritt, wenn man selbst stehen bleibt.
  const seite=Math.random()<.5?-.73:.73
  Ton.fx(134,49,.36,.19,'triangle',0,seite)
  Ton.fx(740,160,.52,.18,'rauschen',.035,seite)
  e.schrittAb=zeit+19;e.strecke=0
 }else if(zeit>e.stopp+.55)e.strecke=0
}
function lichtstaffel(){
 effekte.lichtfolge=zeit
 for(let i=0;i<7;i++){
  const dt=i*.245
  Ton.fx(1250,216,.2,.08+.023*i,'rauschen',dt,0,.007)
  Ton.fx(137,53,.37,.056+.02*i,'sine',dt,0,.006)
 }
 Ton.fx(49,118,2.5,.21,'triangle',0,0,1.58)
}
function stimmung(dt){
 const e=effekte,t=zeit-anruf
 flurgeräusche(dt)
 türen.S2.druck.visible=türen.S2.papier.visible;stempelAnzeige.visible=phase>=3
 if(kollege.visible){
  const arm=kollege.getObjectByName('armR')
  if(!arm.userData.ruhe)arm.userData.ruhe=arm.rotation.clone()
  const wut=clamp((e.redet-zeit)*4,0,1)
  arm.rotation.x=arm.userData.ruhe.x+wut*(.25*Math.sin(zeit*15)-.34)
  arm.rotation.z=arm.userData.ruhe.z+wut*.13*Math.cos(zeit*9)
  kollege.getObjectByName('head').rotation.y=wut*.29*Math.sin(zeit*8)+.11*Math.sin(zeit*2.4)
 }
 const papier=clamp(zeit-e.zettel,0,1)
 blatt.visible=e.zettel>0;blatt.position.x=32.43+papier*.38;blatt.position.y=.963-.08*papier**3
 blatt.rotation.x=-Math.PI/2+.39*papier**3
 nahAnruf(t)
 if(phase>=6&&!ende&&!verloren){
  const m=bestie.position,pan=panVon(m.x,m.z)
  const jagd=ki.modus==='jagt'
  if(jagd&&!e.jagd&&zeit>e.schreck+8){
   e.schreck=zeit
   Ton.fx(164,29,1.87,.39,'triangle',0,pan)
   Ton.fx(490,55,.92,.16,'rauschen',0,pan)
   beben=.039
  }
  e.jagd=jagd
  if(gefahr>.39&&zeit>e.atem){
   Ton.atem(pan,.36+gefahr*.86);e.atem=zeit+3.3+Math.random()*2.9
  }
  if(zeit>e.luft&&phase<12&&gefahr<.33&&zeit>tonZeit){
   Ton.schacht(Math.random()<.5?-.85:.85);e.luft=zeit+14+Math.random()*16
  }
  if(gefahr>.12&&bestie.visible){
   maul.scale.y=.88+.16*Math.sin(zeit*(jagd?10:4.5))+.17*gefahr
   if(ki.modus!=='schacht')maul.rotation.x=.12*Math.sin(zeit*2.4)
   if(zeit-e.schreck<.34)tasche.intensity*=.28
  }
 }
 if(verloren&&treffer)angriff()
 const puls=(.5+.5*Math.sin(zeit*(5+gefahr*6)))**4
 $('atem').style.opacity=verloren||ende?0:Math.min(1,gefahr*(.52+puls*.54)+(versteckt?.4:0))
 const leise=(t>7&&t<8.7)||(t>16.22&&t<23.4)||versteckt||gefahr>.5
 Ton.raum(dunkel,1/(1+abstand(38,34)*.6),leise?.11:1)
}
function angriff(){
 const t=zeit-treffer.start
 if(t<.145){bestie.visible=false;return}
 bestie.visible=true
 const stoß=clamp((t-.145)/.33,0,1),d=2.28-1.11*(1-(1-stoß)**3)
 bestie.position.set(p.x-Math.sin(p.yaw)*d,1.59-1.31*bestie.scale.y+.035*Math.cos(t*37),p.z-Math.cos(p.yaw)*d)
 bestie.rotation.y=p.yaw;maul.rotation.x=0;maul.rotation.z=.21*Math.sin(t*18)
 maul.scale.y=.61+stoß*.71;schreckLicht.intensity=1.1+.36*Math.sin(t*34)
}

