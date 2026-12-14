'use strict'
let modus='menü',wahl=0,zeit=0,schritt=0,letzterSchritt=0,aktion=null,phase=0,dunkel=false,lampe=false,gesperrt=false
let kollege=null,jonas=false,ereignisse=[],tasten={},tonZeit=0,blitzZeit=0,beben=0,letztesKlingeln=-4,hinweisZeit=0,weiterAktion=null
let duck=false,lauf=false,geht=false,versteckt=0,gefahr=0,verloren=false,mausZiehen=false,anruf=-99
const p={x:36,z:38.62,yaw:0,pitch:-.17},abstand=(x,z)=>Math.hypot(x-p.x,z-p.z),clamp=(n,a,b)=>Math.max(a,Math.min(b,n))
const sprüche=['„Ich mach nur noch schnell ein Ticket.“','„Ich hab gewunken. Die Lüftung hat zurückgewunken.“','„Wenn ich schrei, ist das ein Warnsignal.“','„WER HAT DEN DRUCKER WIEDER OFFLINE GESTELLT?!“']
const ziele=['Starte deinen PC.','Ticket abgeben · Head of Corporate IT im Südgang','Stemple vor dem IT-Büro aus.','Nimm die Treppe neben dem IT-Büro.','Treppe Südwest · ans andere Ende des Südgangs','Geh ans Telefon · Südgang neben B4','Suche die Festplatte in B1.']
function später(n,fn){ereignisse.push({wann:zeit+n,fn})}
function sage(text,dauer=3){$('untertitel').textContent=text;tonZeit=zeit+dauer}
function warnung(text,dauer=2){$('meldung').textContent=text;hinweisZeit=zeit+dauer}
function ziel(n,s=ziele[n]){
 phase=n;$('akt').textContent=n<5?'Akt 1   /   Feierabend':n<12?'Akt 2   /   Der Angriff':'Akt 3   /   Finale'
 $('auftrag').textContent=s
}
function blitz(farbe='#fff',dauer=.14){
 $('blitz').style.background=farbe;blitzZeit=zeit+dauer
}
function größe(){
 const w=innerWidth,h=innerHeight
 renderer.setPixelRatio(Math.min(1.65,devicePixelRatio,1850/w));renderer.setSize(w,h,false)
 kamera.aspect=vorschau.aspect=w/h
 kamera.updateProjectionMatrix();vorschau.updateProjectionMatrix()
 vorschau.position.set(0,.708,Math.max(5.9,7.36/(w/h)))
 vorschau.updateMatrixWorld()
 for(let i=0;i<4;i++){
  const v=new T.Vector3((i-1.5)*1.31,0,0).project(vorschau)
  $('namen').children[i].style.left=(v.x+1)*50+'%'
 }
}
function logo(){
 const a=$('logo').getContext('2d')
 a.fillStyle='#efece2';a.font='1000 355px Arial Black, Arial';a.textAlign='center'
 a.save();a.translate(580,0);a.scale(1060/a.measureText('RESTE').width,1);a.fillText('RESTE',0,283);a.restore()
 a.globalCompositeOperation='destination-out'
 for(let i=0;i<21500;i++){
  a.fillStyle='rgba(0,0,0,'+Math.random()+')'
  a.fillRect(Math.random()*1160,Math.random()*322,Math.random()*4,Math.random()*5)
 }
 for(let i=0;i<270;i++)a.fillRect(Math.random()*1160,Math.random()*322,Math.random()*60,1)
 const b=leinwand(230,230)
 for(let i=0;i<20000;i++){b.fillStyle='rgba(255,255,255,'+Math.random()*.38+')';b.fillRect(Math.random()*230,Math.random()*230,1,1)}
 $('korn').style.backgroundImage='url('+b.canvas.toDataURL()+')'
}
function wählen(i,ton=true){
 wahl=(i+4)%4
 for(let j=0;j<4;j++){$('namen').children[j].classList.toggle('aktiv',j===wahl);$('namen').children[j].setAttribute('aria-pressed',j===wahl)}
 $('spruch').textContent=sprüche[wahl]
 if(ton){Ton.start();Ton.fx(530,250,.1,.085)}
}
function greifen(){
 if(modus!=='spiel')return
 Ton.start()
 try{$('bild').requestPointerLock()?.catch(()=>{})}catch{}
}
function dialog(titel,text,ok,fn,code=false){
 modus=code?'code':'pause';tasten={};Ton.pause(true);document.exitPointerLock?.()
 $('overlay').hidden=false;$('hud').hidden=true;$('überschrift').textContent=titel;$('text').textContent=text
 $('ok').textContent=ok;$('zahlen').hidden=!code;$('zurück').textContent=code?'Abbrechen':'Zur Auswahl';weiterAktion=fn
}
function zurück(){
 modus='spiel';$('overlay').hidden=true;$('hud').hidden=false;tasten={};greifen()
}
function pause(){
 dialog('Pause','W A S D  ·  Gehen     /     Maus  ·  Umsehen\nE  ·  Benutzen     /     F  ·  Taschenlampe\nStrg oder C  ·  Ducken     /     Umschalt  ·  Rennen\nEsc  ·  Pause     /     M  ·  Ton\nQ  ·  Richtung zum Ziel\nAlternativ mit den Pfeiltasten umsehen.','Weiterspielen',zurück)
}
function auswahl(){
 modus='menü';document.exitPointerLock?.();Ton.still();Ton.pause(false);Ton.raum(false,0);schließen()
 $('overlay').hidden=true;$('hud').hidden=true;$('menu').hidden=false;document.body.className='';$('blitz').style.background='';$('weiter').hidden=!laden()
}
function lichtAnpassen(){
 lampen.forEach((m,i)=>{m.visible=!dunkel;notlicht[i].visible=dunkel})
 raumlicht.intensity=dunkel?.145:1.55;sonne.intensity=dunkel?.042:.68
 raumlicht.color.set(dunkel?0x8db6ce:0xe4f6ff)
 welt.fog.color.set(dunkel?0x090d14:0x1a292c)
}
function flackern(){
 const störung=Math.sin(zeit*15)*Math.sin(zeit*29)>.67
 if(!dunkel){lampen[2].visible=lampen[27].visible=!störung}
 umfeld.position.set(p.x,2.52,p.z);umfeld.intensity=dunkel?0:störung&&abstand(16.2,34)<3?1.4:3.75
 let nr=0,min=Infinity
 if(dunkel)notlicht.forEach((m,i)=>{const a=m.parent.position,d=abstand(a.x,a.z);if(d<min){min=d;nr=i}})
 rot.position.copy(notlicht[nr].parent.position);rot.position.y=2.37;rot.intensity=dunkel?(2.45+.32*Math.sin(zeit*5))*(störung?.5:1):0
 tasche.intensity=lampe?(gefahr>.6&&störung?4:15):0
 const t=zeit-anruf
 if(t>=0&&t<11.25){
  const ausfall=t<1.12||(t>4.05&&t<4.64)||(t>9.37&&t<10.36)
  const spannung=ausfall?.025:.49+.17*Math.sin(17*t)+.06*Math.sin(61*t)
  rot.intensity*=spannung;tasche.intensity*=spannung;raumlicht.intensity=.12*spannung
 }else if(dunkel)raumlicht.intensity=.145
 welt.fog.density=(dunkel?.078:.041)+gefahr*.092
}
function beginnen(fortsetzen){
 const save=fortsetzen?laden():null
 if(save)wählen(save.wahl,false)
 $('menu').hidden=true;document.body.className='spiel'
 zurück();Ton.still();anruf=-99;duck=false;zeit=schritt=letzterSchritt=gefahr=versteckt=beben=0;verloren=dunkel=lampe=gesperrt=false;ereignisse=[];aktion=null;letztesKlingeln=-4;hinweisZeit=blitzZeit=0;$('blitz').style.background=''
 for(const el of ['hinweis','meldung','inventar','untertitel'])$(el).textContent=''
 Object.assign(p,{x:36,z:38.62,yaw:0,pitch:-.17})
 jonas=wahl===3
 if(kollege)welt.remove(kollege)
 kollege=modelle[jonas?'jonas':'marvin'].clone();welt.add(kollege);kollege.position.set(38.65,0,37.88);kollege.rotation.y=Math.PI
 sitzen(true)
 schalten('BT',true);schalten('S5',false);türen.S2.papier.visible=false;lichtAnpassen();ziel(0)
 nachtStart(save);effekteStart()
 if(!save){
  sage('23:57 Uhr. Noch schnell den PC starten …',2.4)
  später(3.35,()=>{
   if(phase===1&&abstand(38.65,37.88)<10)kollegenSpruch('pc')
   else if(!phase){
    Ton.stimme(jonas?'jonas':'marvin',jonas?1.13:1);effekte.redet=zeit+3
    sage(jonas?'Jonas: Schon wieder abgestürzt! Und das soll ein Update sein?':'Marvin: Wer hat denn dieses Programm schon wieder kaputt gemacht?',3.7)
   }
  })
 }
}
function stationen(){
 objekt(36,36.98,()=>phase===0?'PC starten':'Bluescreen ansehen',()=>{
  Ton.piep(false)
  pcFehler()
 },2.1)
 objekt(20.96,31.61,()=>phase===1?'Ausgedrucktes Ticket ablegen':'Schreibtisch ansehen',()=>{
  if(phase!==1)return sage(phase===0?'Erst mal den PC starten.':'Ich sollte mich langsam bei mir melden. Der Kunde wartet.')
  türen.S2.papier.visible=true;Ton.fx(3000,350,.65,.38,'rauschen');ziel(2)
  sage(['Ticket abgelegt. Jetzt warte ich auf eine Antwort von mir.',
   'Hab mir das Ticket selbst zugewiesen. Ich kenn da wen.',
   'Ticket liegt da. Wenn der Chef fragt, war ich schon weg.',
   'So. Wenn ich das morgen auf dem Tisch hab, reg ich mich auf.'][wahl],4.1)
 },1.94,.83)
 objekt(29.88,37.75,'Ausstempeln',()=>{
  if(phase<2)return sage(ziele[phase])
  if(phase===2){warnung('');Ton.piep();ziel(3);sage('Ausgestempelt. Endlich Feierabend.')}else maschine()
 })
 objekt(31,40.93,'Treppe nehmen',treppe,2)
 objekt(8.65,36.92,'Treppentür öffnen',()=>{
  if(phase<3)return betrug()
  if(phase===3)return sage('Die normale Treppe ist direkt beim IT-Büro.')
  if(phase===4)blackout();else sage('Verriegelt.')
 },1.92)
 objekt(14.2,30.99,()=>phase===5?'Hörer abheben':phase>5?'':'Telefon prüfen',()=>{
  if(phase===5)telefon();else sage('Die Leitung ist still.')
 },2.1)
 for(let d of Object.values(türen)){
  if(d.status==='gesperrt')objekt(d.x,d.z,d.titel,()=>{Ton.piep(false);sage('Abgeschlossen.')},1.15)
 }
}
function betrug(){maschine();p.z=Math.min(p.z,39.32)}
function treppe(){
 if(phase<3)return betrug()
 if(phase===3){ziel(4);sage('Da fehlen Stufen. Na gut. Heute mit Umweg.',3.8)}
}
function blackout(){
 speichern()
 ziel(5,'');gesperrt=true;Ton.still();Ton.krach();blitz('#d1eeff',.09);beben=.18
 effekte.relais=zeit
 for(let t of [2.21,2.48]){Ton.fx(198,45,.4,.32,'triangle',t);Ton.fx(1800,410,.22,.29,'rauschen',t)}
 dunkel=true;kollege.visible=false;schalten('BT',false);lichtAnpassen()
 später(.14,()=>blitz('black',1.33))
 später(.45,()=>Ton.fx(690,32,1.9,.26,'sawtooth'))
 später(1.5,()=>{Ton.krach();beben=.24;warnung('CYBERANGRIFF  /  LOCKDOWN',3.3);sage('Verriegelt. Und die Brandschutztür ist auch zu.',3.1)})
 später(2.25,()=>{gesperrt=false;ziel(5,'Schalte mit F die Taschenlampe ein.')})
 später(3.35,()=>{if(phase===5){ziel(5);klingeln()}})
}
function klingeln(){
 letztesKlingeln=zeit
 const dx=14.2-p.x,dz=31-p.z
 Ton.klingeln(.043+.118/(1+abstand(14.2,31)*.42),clamp((dx*Math.cos(p.yaw)-dz*Math.sin(p.yaw))/7,-.85,.85))
}
function telefon(){
 anruf=zeit;gesperrt=true;Ton.still();ziel(5,'Unbekannter Anrufer');Ton.piep()
 Object.assign(p,{x:14.2,z:32.13,yaw:0,pitch:-.29});telefonTür.visible=true
 türen.S6.hörer.visible=false;türen.S6.display.visible=true
 telefonFolge()
}
function frei(x,z,r=.245){
 return !hindernisse.some(b=>b.an&&Math.abs(x-b.x)<b.w/2+r&&Math.abs(z-b.z)<b.d/2+r)
}
function bewegen(dt){
 geht=lauf=false
 if(verloren||ende)return
 p.yaw+=((tasten.ArrowLeft||0)-(tasten.ArrowRight||0))*dt*2.15
 p.pitch=clamp(p.pitch+((tasten.ArrowUp||0)-(tasten.ArrowDown||0))*dt*1.6,-1.47,1.47)
 if(gesperrt||versteckt)return
 duck=!!(tasten.ControlLeft||tasten.ControlRight||tasten.KeyC)
 let a=(tasten.KeyD||0)-(tasten.KeyA||0),b=(tasten.KeyW||0)-(tasten.KeyS||0)
 if(!a&&!b)return
 lauf=!duck&&(tasten.ShiftLeft||tasten.ShiftRight)
 const v=(duck?1.28:lauf?4.7:2.63)*dt/Math.hypot(a,b),sin=Math.sin(p.yaw),cos=Math.cos(p.yaw)
 let x=p.x+(a*cos-b*sin)*v,z=p.z-(b*cos+a*sin)*v
 if(frei(x,p.z)){geht=geht||Math.abs(x-p.x)>.0001;p.x=x}
 if(frei(p.x,z)){geht=geht||Math.abs(z-p.z)>.0001;p.z=z}
 if(geht){
  schritt+=v*Math.hypot(a,b)
  if(schritt-letzterSchritt>(lauf?.99:1.18)){if(!duck)Ton.schritt(lauf);letzterSchritt=schritt}
 }
 if(phase<4&&p.x>29.5&&p.x<32.8&&p.z>=40)treppe()
}
function interaktion(){
 aktion=null;let best=Infinity
 if(!gesperrt&&!verloren&&!versteckt)for(let o of objekte){
  const d=abstand(o.x,o.z)
  if(d>o.reichweite)continue
  const dot=((p.x-o.x)*Math.sin(p.yaw)+(p.z-o.z)*Math.cos(p.yaw))/(d||1)
  if(dot<.48&&d>.38)continue
  if(o.sichtbar&&!o.sichtbar())continue
  if(typeof o.name==='function'&&!o.name())continue
  const wert=d-dot*.65
  if(wert<best){aktion=o;best=wert}
 }
 $('hinweis').textContent=versteckt?'[ E ]  Versteck verlassen':aktion?'[ E ]  '+(typeof aktion.name==='function'?aktion.name():aktion.name):''
}
function benutzen(){
 if(gesperrt||verloren)return
 interaktion()
 if(versteckt)verlassen()
 else if(aktion)aktion.aktion()
}
function tick(dt){
 zeit+=dt
 const fällig=ereignisse.filter(e=>zeit>=e.wann);ereignisse=ereignisse.filter(e=>zeit<e.wann)
 for(let e of fällig)e.fn()
 if(modus!=='spiel')return
 if(zeit>tonZeit)$('untertitel').textContent=''
 if(zeit>hinweisZeit)$('meldung').textContent=''
 if(zeit>blitzZeit)$('blitz').style.background=''
 türen.S6.led.visible=phase===5&&Math.sin(zeit*14)>0
 if(phase===5&&!gesperrt&&zeit-letztesKlingeln>3.1)klingeln()
 bewegen(dt);nachtTick(dt);flackern();stimmung(dt)
 beben=Math.max(0,beben-dt*.42)
 kamera.position.set(p.x,(versteckt>=7?.48:versteckt?1.1:duck?.97:1.61)+Math.sin(schritt*5.4)*.025,p.z)
 kamera.rotation.set(p.pitch+beben*(Math.random()-.5),p.yaw+beben*(Math.random()-.5),Math.sin(schritt*2.8)*.005,'YXZ')
 interaktion()
 $('tasten').textContent=gesperrt?'':(document.pointerLockElement?'':'Klicken zum Umsehen   ·   ')+(zeit<22?'WASD Gehen   ·   E Benutzen   ·   Umschalt Rennen   ·   ':'')+(dunkel?'F Licht   ·   C Ducken   ·   ':'')+'Q Richtung   ·   Esc Pause'
}
function tonKnopf(){
 const aus=Ton.umschalten();$('ton').querySelector('span').textContent=aus?'Ton aus':'Ton an'
 $('wellen').setAttribute('d',aus?'M16 9l6 6M22 9l-6 6':'M15 8q4 4 0 8M18 5q7 7 0 14')
}
function eingabe(){
 $('ton').onclick=tonKnopf;$('links').onclick=()=>wählen(wahl-1);$('rechts').onclick=()=>wählen(wahl+1)
 $('start').onclick=()=>beginnen(false);$('weiter').onclick=()=>beginnen(true)
 $('ok').onclick=()=>weiterAktion?.();$('zurück').onclick=()=>modus==='code'?zurück():auswahl()
 $('menu').addEventListener('click',e=>{
  if(e.target!==$('menu')||e.clientY<innerHeight*.23||e.clientY>innerHeight*.68)return
  let i=Array.from($('namen').children).findIndex(b=>Math.abs(e.clientX-b.getBoundingClientRect().left-b.offsetWidth/2)<innerHeight*.136)
  if(i>=0)wählen(i)
 })
 document.addEventListener('keydown',e=>{
  if(e.code==='KeyM'&&!e.repeat)tonKnopf()
  if(modus==='menü'){
   if(e.code==='ArrowLeft'||e.code==='ArrowRight')wählen(wahl+(e.code==='ArrowLeft'?-1:1))
   if(e.code==='Enter'&&!$('start').disabled){e.preventDefault();beginnen(false)}
   return
  }
  if(modus==='code'){e.preventDefault();if(!e.repeat)codeTaste(e.key);return}
  if(modus==='pause'){if(!e.repeat&&['Escape','Enter'].includes(e.key)){e.preventDefault();weiterAktion?.()}return}
  if(e.ctrlKey||['Space','Tab','Enter'].includes(e.code))e.preventDefault()
  tasten[e.code]=1
  if(e.repeat)return
  if(e.code==='KeyE')benutzen()
  if(e.code==='KeyQ')wegweiser()
  if(e.code==='KeyF'&&dunkel&&!verloren&&!versteckt){lampe=!lampe;Ton.fx(780,220,.12,.19,'rauschen')}
  if(e.code==='Escape')pause()
 })
 document.addEventListener('keyup',e=>delete tasten[e.code])
 $('bild').onmousedown=()=>{mausZiehen=true;if(!document.pointerLockElement)greifen();else benutzen()}
 document.addEventListener('mouseup',()=>mausZiehen=false)
 document.addEventListener('mousemove',e=>{
  if(modus!=='spiel'||(!document.pointerLockElement&&!mausZiehen)||verloren)return
  if(ende)return
  p.yaw-=e.movementX*.00235;p.pitch=clamp(p.pitch-e.movementY*.00235,-1.47,1.47)
 })
 document.addEventListener('pointerlockchange',()=>{if(modus==='spiel'&&!document.pointerLockElement)pause()})
 window.addEventListener('blur',()=>{tasten={};if(modus==='spiel')pause()})
 window.addEventListener('resize',größe)
}
let vorher=0
function bild(ms){
 const dt=vorher?Math.min(.075,(ms-vorher)/1000):.016;vorher=ms
 if(modus==='menü'){
  fokus.position.x=figuren[wahl].position.x;figuren.forEach((f,i)=>{
   f.rotation.y=(i===wahl?.32*Math.sin(ms*.0007):(1.5-i)*.12)
   f.position.z+=((i===wahl?.29:-.12)-f.position.z)*Math.min(1,dt*6)
   f.getObjectByName('head').rotation.x=.032*Math.sin(ms*.0017+i)
  })
  renderer.render(menü,vorschau)
 }else if(modus==='spiel'){tick(dt);renderer.render(welt,kamera)}
 requestAnimationFrame(bild)
}
async function init(){
 logo();namen.forEach((n,i)=>{let b=document.createElement('button');b.textContent=n;b.onclick=()=>wählen(i);$('namen').append(b)})
 wählen(0,false);größe();eingabe();await modelleLaden();auswahlBauen();büro();stationen();nachtBauen();details();bündle(räume)
 $('start').disabled=false;$('start').textContent='Schicht beginnen';$('weiter').hidden=!laden();requestAnimationFrame(bild)
}
init().catch(e=>{console.error(e);$('spruch').textContent='Laden fehlgeschlagen. Bitte den ganzen Ordner entpacken und Chrome oder Edge öffnen.'})

