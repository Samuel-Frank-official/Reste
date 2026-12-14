let codes=[],plattenAnzahl=0,eingabeCode='',türIndex=0,letzterStand=null,versteckPos,umgesehen=false,angestrahlt=false,gefunden=false,streit=false,ende=false,spuk=0
const speicher='reste.nachtschicht.1',orte=[[36,38.62],[21,32.4],[30.4,37.75],[31,40.5],[8.65,36.57],[14.2,32],[1.75,14.2],[9.22,8.5],[30.24,5.6],[34.45,9.33],[39.86,26.06],[36.32,29.55],[39,34.2]]
const aufgaben=['Suche H1 im Schrank unter dem Bildschirm in B1.','Öffne T1 · Nordwesten von B1.','Suche H2 an der Empfangstheke von Reception Rail.','Öffne T2 · Nordost, am Ende des Nordflurs.','Schleiche am Drucker vorbei zum Teamlead-Büro.','Öffne T3 · Serverraum im Ostgang.','Klimaanlage auf Maximum stellen!']
function laden(){
 try{
  let d=JSON.parse(localStorage.getItem(speicher))
  if(d&&[0,1,2,3].includes(d.n)&&ids[d.wahl]&&Array.isArray(d.codes)&&d.codes.length===3&&d.codes.every(c=>/^\d{4}$/.test(c)))return d
 }catch{}
 return letzterStand
}
function speichern(){
 letzterStand={n:plattenAnzahl,wahl,codes:[...codes],gefunden}
 try{localStorage.setItem(speicher,JSON.stringify(letzterStand))}catch{}
}
function löschen(){letzterStand=null;try{localStorage.removeItem(speicher)}catch{}}
function schließen(){hand.visible=false}
function wegweiser(){
 if(gesperrt||versteckt||!orte[phase])return
 const [x,z]=orte[phase],dest={x,z},q=route(p,dest).find(n=>dist(n,p)>.72)||dest
 const winkel=Math.atan2(p.x-q.x,p.z-q.z)-p.yaw
 const dir=['↑','↖','←','↙','↓','↘','→','↗'][(Math.round(winkel/(Math.PI/4))%8+8)%8]
 warnung(dir+'   '+Math.ceil(dist(p,dest))+' m Luftlinie',1.8)
}
function inventar(){
 $('inventar').innerText=codes.slice(0,plattenAnzahl).map((c,i)=>'T'+(i+1)+' · '+c).join('\n')
}
function nachtZiel(n){ziel(n,aufgaben[n-6]);inventar()}
function nachtBauen(){
 ausstattung();monsterBauen()
 for(let i=0;i<3;i++){
  const {x,z}=platten[i],d=türen['T'+(i+1)]
  const o=objekt(x,z,()=>phase===6+2*i?'Festplatte H'+(i+1)+' nehmen':'',()=>nehmen(i),1.85)
  o.sichtbar=()=>i!==1||p.x<31.76
  objekt(d.x,d.z,()=>d.block.an?'T'+(i+1)+' · Code eingeben':'',()=>codeÖffnen(i),1.64)
 }
 for(let key of ['1','2','3','4','5','6','7','8','9','⌫','0','↵']){
  let b=document.createElement('button');b.textContent=key;b.onclick=()=>codeTaste(key);$('pad').append(b)
 }
 objekt(39,34.81,()=>phase===12?'Klimaanlage auf Maximum stellen':'',finale,2.1)
 objekt(33.64,7.48,()=>klappe.visible&&p.pitch>.22?'Nach oben greifen':'',()=>{
  gefunden=true;Ton.piep();warnung('Easter Egg gefunden',3);if(dunkel)speichern()
 },2.1,2.44)
 PLAN.verstecke.forEach(([x,z],i)=>{
  let o=objekt(x,z,()=>phase>=6&&phase<12?versteckNamen[i]:'',()=>verbergen(i,x,z),i===0?1.83:1.55)
  o.sichtbar=()=>{
   if(i===0)return p.x>13.28&&p.x<15.12&&p.z<33.53
   if(i===6)return p.x<3.36&&p.z>21
   if(i===7)return p.x>16.4&&p.x<19.8&&p.z>7.23
   if(i===2)return p.z>23.25&&p.z<24.98
   return sicht(p,{x,z},0)
  }
 })
 for(let [x,z] of [[36,36.98],[38.65,36.98],[20.35,31.42],[12.2,1.8],[16.4,1.8],[33.2,14.2],[33.2,17.1],[39.46,24.76]]){
  objekt(x,z,()=>phase>=6&&phase<12&&duck?'Unter dem Schreibtisch verstecken':'',()=>verbergen(8,x,z),1.38)
 }
}
function verbergen(i,x,z){
 versteckPos={x:p.x,z:p.z,licht:lampe};versteckt=i+1;lampe=false
 p.x=x;p.z=z;p.pitch=0;p.yaw=[Math.PI,Math.PI,0,Math.PI,-Math.PI/2,Math.PI,Math.PI,0,Math.PI][i]
 if(i===0)telefonTür.visible=true
 Ton.fx(190,72,.25,.13);sage(i===8?'Unter dem Tisch. Wenn es zu nah kommt, sieht es dich.':'Ganz still bleiben. Mit E wieder raus.',2.6)
}
function verlassen(){
 p.x=versteckPos.x;p.z=versteckPos.z;lampe=versteckPos.licht;versteckt=0;telefonTür.visible=false;sage('',0)
}
function nachtStart(save){
 frisch();ausrüsten();türen.S6.display.visible=türen.S6.service.visible=false;türen.S6.hörer.visible=true;pcBild.visible=!!save;portrait.getObjectByName('bild').scale.x=1;ende=streit=umgesehen=angestrahlt=false;gefunden=save?.gefunden||false;spuk=0
 klappe.visible=telefonTür.visible=false;portrait.rotation.y=Math.PI/2
 $('punkt').hidden=false
 if(!save)löschen()
 codes=save?.codes||[]
 while(codes.length<3){const c=String(1000+crypto.getRandomValues(new Uint32Array(1))[0]%9000);if(!codes.includes(c))codes.push(c)}
 plattenAnzahl=save?.n||0
 for(let i=0;i<3;i++){
  schalten('T'+(i+1),i+1<plattenAnzahl);platten[i].g.visible=i>=plattenAnzahl
 }
 netz()
 if(!save)return
 dunkel=true;lampe=true;türen.S2.papier.visible=true;schalten('BT',false);lichtAnpassen();netz()
 const [x,z,yaw]=[[8.65,35.6,0],[1.95,14.2,-1.57],[30.4,5.58,-1.57],[39.3,25.9,1.57]][plattenAnzahl]
 Object.assign(p,{x,z,yaw,pitch:0});kollege.visible=false
 if(!plattenAnzahl){ziel(5);klingeln();return}
 nachtZiel(5+plattenAnzahl*2)
 if(plattenAnzahl===3){kollegePlatz();streit=true}
 ausSchacht([1,1,4,2][plattenAnzahl],3.2)
}
function nachtNachAnruf(){
 nachtZiel(6);netz();ausSchacht(1,2.45);spuk=zeit+7
 sage('Die Brandschutztür ist zu. Über B1 komme ich auf die andere Seite.',4)
}
function nehmen(i){
 if(plattenAnzahl!==i||phase!==6+2*i)return
 plattenAnzahl++;platten[i].g.visible=false;Ton.piep();nachtZiel(phase+1);speichern()
 warnung('H'+(i+1)+'   /   '+codes[i],3.3);sage('Code für T'+(i+1)+' gespeichert. Spielstand gesichert.',3)
 if(i===0&&dist(bestie.position,p)>12)ausSchacht(0,3.8)
}
function codeÖffnen(i){
 if(phase!==7+2*i){Ton.piep(false);sage('Für diese Tür fehlt der Code von H'+(i+1)+'.');return}
 türIndex=i;eingabeCode='';codeAnzeige()
 dialog('T'+(i+1)+' · '+türen['T'+(i+1)].titel,'Festplatte H'+(i+1)+'   /   '+codes[i],'Entriegeln',prüfen,true)
}
function codeAnzeige(){$('code').textContent=eingabeCode.padEnd(4,'_')}
function codeTaste(k){
 if(k==='Escape')return zurück()
 if(k==='Enter'||k==='↵')return prüfen()
 if(k==='Backspace'||k==='⌫')eingabeCode=eingabeCode.slice(0,-1)
 if(/^\d$/.test(k)&&eingabeCode.length<4)eingabeCode+=k
 codeAnzeige()
}
function prüfen(){
 let i=türIndex
 if(eingabeCode!==codes[i]){
  eingabeCode='';$('code').textContent='Falsch'
  $('text').textContent='Der Code steht direkt hier. Ich sag’s nur.   ·   '+codes[i];return
 }
 zurück();schalten('T'+(i+1),true);Ton.piep();Ton.fx(195,40,.64,.26);netz();nachtZiel(phase+1)
 if(i===0){lichtstaffel();ausSchacht(4,4.7)}
 if(i===1){kollegePlatz();ausSchacht(2,.32);streit=false;drucker()}
 if(i===2){
  ausSchacht(3,.35);ki.frist=zeit+7.5
  sage('Die Essensreste … hier in der Wärme ist es gewachsen. Ich muss die Kühlung hochdrehen!',5.6)
 }
}
function kollegePlatz(){
 sitzen(false);kollege.position.set(33.31,0,19.5);kollege.rotation.y=-Math.PI/2;kollege.visible=true
}
function drucker(){
 streit=true;ki.ablenkung=zeit+16;spuk=zeit+9.7
 druckSzene()
}
function finale(){
 if(ende)return
 ende=gesperrt=true;ki.modus='eis';ereignisse=[];gefahr=0
 Ton.still();Ton.fx(80,380,4,.63,'triangle');Ton.fx(500,3500,6,.63,'rauschen')
 p.yaw=0;p.pitch=-.1;lampe=true;hand.visible=false
 const m=bestie.position;m.set(39,0,30.52);bestie.visible=true;bestie.rotation.y=0
 kälte.position.copy(m);kälte.visible=true;kälte.scale.setScalar(.05);schreckLicht.intensity=0;lichtEis.intensity=3.7
 ziel(12,'Kühlung auf Maximum');warnung('− 40 °C',2.2)
 for(let i=1;i<=26;i++)später(.085*i,()=>{
  kälte.scale.set(i/22,i/16,i/22);if(i===18)vereisen(true);if(i%3===0)Ton.fx(3000,350,.39,.39,'rauschen')
 })
 später(2.56,()=>{
  dunkel=lampe=false;lichtAnpassen();schalten('BT',true);schalten('S5',true)
  Ton.piep();warnung('Lockdown aufgehoben',3.9);sage('Endlich Feierabend. Und die ganze Zeit war ich ausgestempelt.',3.9);löschen()
 })
 später(6.6,()=>dialog('Feierabend','Das Monster ist eingefroren. Der Lockdown ist vorbei.\n'+namen[wahl]+' kann endlich nach Hause.','Neue Schicht',auswahl))
}
function nachtTick(dt){
 hand.visible=lampe&&!versteckt&&!ende&&!verloren
 hand.position.y=Math.sin(schritt*5)*.006
 if(wahl===2)for(let sp of spiegel){sp.userData.schrei.visible=gefahr>.57||verloren;sp.userData.kopf.visible=!sp.userData.schrei.visible}
 if(verloren||ende)return
 if(abstand(.2,12.12)<3&&lampe&&Math.sin(p.yaw)>.7)angestrahlt=true
 if(angestrahlt&&!umgesehen&&Math.sin(p.yaw)<.25){portrait.rotation.y+=.31;portrait.getObjectByName('bild').scale.x=-1;umgesehen=true}
 klappe.visible=phase>=8&&abstand(33.64,7.48)<4&&p.pitch>.16
 klappe.rotation.z=Math.sin(zeit*1.6)*.086;glanz.intensity=klappe.visible&&lampe?.45+Math.sin(zeit*3)*.25:0
 for(let {g,tag} of platten){tag.position.y=.33+.036*Math.sin(zeit*2.7);tag.visible=dunkel}
 if(phase<6)return
 if(zeit>spuk&&phase<10&&zeit>tonZeit&&gefahr<.45&&!versteckt){
  spuk=zeit+23;kollegenSpruch(['grusel','hilfe','laut'][effekte.fern++%3],true)
 }
 if(phase===10&&zeit>spuk){
  if(p.z<19.7){drucker();spuk=zeit+10}
  else {spuk=zeit+12;Ton.stimme(jonas?'fluchJ':'fluch',1,false,true)}
 }
 if(phase===10&&p.z>21.5&&p.x>34){
  if($('auftrag').textContent===aufgaben[4]){ziel(10,'H3 · Schreibtischschublade beim Teamlead Software Development.');sage('Was stinkt hier so nach verdorbenem Essen?')}
 }
 monsterTick(dt)
}

