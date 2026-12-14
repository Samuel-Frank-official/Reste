// Einrichtung der Nachtstrecke, Verstecke und Fundstücke
let portrait,klappe,glanz,spiegel=[],hand,telefonTür,klima,kälte,lichtEis
const platten=[],schreibtische=[],versteckNamen=['Glastür schließen','WC-Kabine verriegeln','Hinter das Regal','WC-Kabine verriegeln','Zwischen die Regale','WC-Kabine verriegeln','Unter die Arbeitsplatte','Unter den Tisch']
function ausstattung(){
 // B1 mit Konferenztisch, Bildwand und Stauraum
 tisch(räume,4.9,10.6,2.3,7.9);sperre(4.9,10.6,2.3,7.9)
 for(let i=0;i<8;i++)for(let s of [-1,1]){
  stuhl(welt,4.9+s*1.52,7.15+i*.98,s*Math.PI/2)
  box(räume,4.9+s*.78,.811,7.15+i*.98,.29,.02,.22,0xcac9b7).rotation.y=Math.random()*.35
 }
 fest(.49,.43,14.2,.72,.86,2.8,0x514b40)
 for(let j=0;j<3;j++)box(räume,.866,.5,13.3+j*.9,.02,.62,.86,0x746b59)
 box(räume,.16,1.82,14.2,.14,1.48,2.94,0x12171b)
 schrift(welt,.239,1.85,14.2,2.68,1.32,'B1   /   Kein Signal',Math.PI/2,'#0c1820','#60928e',true)
 box(räume,.87,.43,14.2,.025,.55,.83,0x151515)
 portrait=modelle.robert_portrait.clone();welt.add(portrait);portrait.position.set(.13,1.64,12.12);portrait.rotation.y=Math.PI/2
 // Empfang und Teamleitung
 fest(29.85,.53,6.69,2.5,1.06,.82,0x60584c);box(räume,29.85,1.085,6.69,2.6,.063,.89,0xc8bfa9)
 schrift(welt,29.86,1.97,7.35,2.36,.41,'Reception Rail',Math.PI,'#193d42','#9cbcb7',true)
 monitor(welt,29.1,1.12,6.78,Math.PI);stuhl(welt,29.3,5.87,Math.PI)
 tisch(räume,39.46,24.76,2.51);sperre(39.46,24.76,2.51,.84)
 monitor(welt,39,.81,24.72,.1);box(räume,40,.62,25.24,.63,.11,.63,0x6d6151)
 box(räume,40,.73,25.53,.61,.17,.036,0x998e7c)
 regal(welt,40.5,26.42,1.5,-Math.PI/2);sperre(40.5,26.42,.5,1.6)
 for(let [x,y,z,r] of [[.98,.285,14.2,Math.PI/2],[30.24,1.13,6.62,Math.PI],[40,.8,25.32,0]]){
  const g=new T.Group();welt.add(g);g.position.set(x,y,z);g.rotation.y=r
  box(g,0,.03,0,.265,.06,.18,0x172327);box(g,0,.066,0,.25,.014,.17,0xc3c5af)
  box(g,.09,.04,.092,.047,.015,.006,0xffbd3f,true)
  const m=schrift(g,0,.078,0,.177,.11,'H'+(platten.length+1),0,'#edc85a','#23170d',true);m.rotation.x=-Math.PI/2
  const tag=schrift(g,0,.32,0,.31,.16,'H'+(platten.length+1),0,'#edc85a','#23170d',true)
  platten.push({g,x,z,tag})
 }
 for(let [x,z] of [[12.2,1.8],[16.4,1.8],[33.2,14.2],[33.2,17.1]]){
  tisch(räume,x,z,2.3);sperre(x,z,2.3,.84);monitor(welt,x,.8,z,0);stuhl(welt,x-.7,z+.83)
 }
 // Drucker und Deckenklappe
 fest(32.1,.56,19.86,.92,1.12,.86,0x888d86)
 box(räume,32.1,1.15,19.86,.96,.16,.91,0x242d32)
 for(let j=0;j<4;j++)box(räume,32.575,.21+j*.2,19.86,.04,.05,.32,0x2c3638)
 box(räume,32.57,1.16,19.86,.04,.084,.28,0xee2a11,true)
 box(räume,33.64,2.97,7.48,1.11,.04,1.1,0x020405,true)
 box(räume,33.64,2.59,6.86,1.05,.08,.91,0x586365).rotation.x=1.21
 klappe=modelle.robert_haengend.clone();welt.add(klappe);klappe.position.set(33.64,3.04,7.48);klappe.rotation.y=Math.PI/2;klappe.scale.setScalar(.68)
 glanz=licht(welt,33.2,1.34,7.36,0xcfffff,0,1.25)
 // Regale, WC und Küchen
 regal(welt,5.09,24.51,.79,Math.PI/2);sperre(5.09,24.51,.44,.79)
 for(let z of [25.32,27.56,29.74]){regal(welt,33.6,z,1.54);sperre(33.6,z,1.54,.46)}
 for(let [x,z] of [[5.3,22.1],[29.55,31.1],[40,11.6]]){
  box(räume,x,.27,z,.48,.54,.67,0xc5cfc9)
  box(räume,x,.84,z-.3,.5,.74,.19,0xc5cfc9)
  for(let s of [-1,1])box(räume,x+.56*s,1.06,z,.06,1.98,1.43,0x465b5b)
  const sp=new T.Group();welt.add(sp);sp.position.set(x,1.59,z-.51)
  box(sp,0,0,0,1.02,.91,.08,0x1d282a);box(sp,0,0,.05,.93,.84,.025,0x758583)
  spiegel.push(sp)
 }
 tisch(räume,18,8.85,1.93,1.11);sperre(18,8.85,1.93,1.11)
 telefonTür=box(welt,14.2,1.07,33.48,1,2.14,.026,new T.MeshLambertMaterial({color:0x9ee3ed,transparent:true,opacity:.22}))
 telefonTür.visible=false
 // Serverracks und Klimasteuerung
 for(let x of [37.78,40.21])for(let z of [31.33,32.38,33.43]){
  fest(x,1.23,z,.91,2.46,.98,0x171d20)
  const s=x>39?-1:1
  for(let j=0;j<15;j++){
   box(räume,x+s*.47,.2+j*.144,z,.048,.12,.87,0x354041)
   for(let k=0;k<3;k++)box(räume,x+s*.502,.2+j*.144,z+.32-k*.074,.015,.018,.042,Math.random()>.8?0xea4c1a:0x61cd97,true)
  }
 }
 box(räume,39,2.31,34.59,1.43,.72,.59,0xc6cabe)
 for(let i=0;i<6;i++)box(räume,39,2.03+i*.044,34.28,1.29,.019,.1,0x272d2e)
 klima=schrift(welt,39,1.43,34.86,1.23,.56,'KÜHLUNG   /   38 °C|▲   MAXIMUM',Math.PI,'#59301d','#ffd6ab',true)
 for(let i=0;i<36;i++)box(räume,38.44+Math.random(),.064+Math.random()*.15,32+Math.random()*1.45,.09+Math.random()*.15,.1,.14,[0x735023,0xb8895b,0x485025,0x562b1f][i%4]).rotation.y=i
 kälte=new T.Group();welt.add(kälte);kälte.visible=false
 for(let i=0;i<55;i++){
  const m=new T.Mesh(new T.ConeGeometry(.15+Math.random()*.22,.6+Math.random()*1.55,5),new T.MeshLambertMaterial({color:0xb4e9ff,transparent:true,opacity:.56}))
  m.position.set(Math.sin(i)*Math.random()*.63,.43,Math.cos(i)*Math.random()*.59);m.rotation.z=Math.sin(i)*.45;kälte.add(m)
 }
 lichtEis=licht(welt,39,2.3,32,0x8feaff,0,6)
}
function ausrüsten(){
 for(let sp of spiegel){
  if(sp.userData.kopf)sp.remove(sp.userData.kopf)
  const kopf=modelle[ids[wahl]].getObjectByName('head').clone();kopf.position.set(0,-.17,.085)
  sp.add(kopf);sp.userData.kopf=kopf
  if(sp.userData.schrei)sp.remove(sp.userData.schrei)
  if(wahl===2){
   const f=modelle.christopher_schrei.getObjectByName('head').clone();f.position.copy(kopf.position);sp.add(f);f.visible=false;sp.userData.schrei=f
  }
 }
 if(hand)kamera.remove(hand)
 hand=new T.Group();kamera.add(hand)
 const arm=modelle[ids[wahl]].getObjectByName('armR').clone()
 arm.position.set(.28,-.29,.17);arm.rotation.set(1.47,0,-.1);hand.add(arm)
 box(hand,.228,-.329,-.507,.087,.09,.31,0x161b1f)
 box(hand,.228,-.329,-.64,.114,.11,.093,0x455356)
 hand.visible=false
}

