import {hasLineOfSight,stepLookout,LOOKOUT} from './chori-ai.mjs';
import {choriHaryanvi} from './haryanvi.mjs';
import {LEVELS,PHYSICS,damagedForm,isStomp,chooseStageItems,powerForForm} from './levels.mjs';
import {ChoriSounds} from './chori-audio.mjs';
import {WeddingPursuit} from './chori-pursuit.mjs';
import {drawCourtyard} from './chori-scenery.js';
const $=s=>document.querySelector(s), motion=matchMedia('(prefers-reduced-motion: reduce)');
export const sounds=new ChoriSounds();
export const app={phase:'menu',game:null,scene:null,level:0};
const input=new Set(),pointers=new Map(),keys=new Set();let jumpBuffer=0,lang='en',records={},directionSequence=0;
const directionPress={left:0,right:0};
const strings={
 en:{back:'← The invitation',title:'Joota Chori',tagline:'One pair of shoes. Three stops on the way out.',small:'Chibi',grow:'Laddoo: grow!',flower:'Flowers: shoot!',instructions:'Move with ← →. Hold Jump to keep bouncing; release for a shorter leap. Hit a teal ? box from below and catch its gift: laddoo when small, flowers when grown. Keep ahead of Arjun! Land on a groomsman’s turban to squash him. Take the ground or upper route to the gate. Catch laddoos within 2 seconds. Teal lookouts warn, then charge; purple guards throw flowers. Gold markers protect against guards, not Arjun.',keyboard:'Keyboard: ← → / A D · Space to jump · F to shoot · Esc to pause',oldGame:'Original courtyard chase ↗',storage:'This browser cannot save your best times. You can still play.',loadError:'The courtyard couldn’t load. Please reload and try again.',pause:'Pause',you:'YOU · bottom left',goal:'Get the shoes to the gate!',shoot:'Shoot',jump:'Jump',hint:'Your move. Hold a direction + Jump.',paused:'The shoes can wait.',pausedText:'Your timer is paused.',resume:'Keep playing',levels:'Back to start',next:'Continue',complete:'The great escape is complete!',completeText:'Three courtyards crossed. The shoes are yours — time to collect the neg!',cleared:'Level cleared',again:'Play again',retry:'Try again',on:'Sound on',off:'Sound off',left:'Move left',right:'Move right',saved:'Best',seconds:'seconds',start:'Play',win:'Shoes secured!',timeout:'The baraat caught up!',lost:'One more try?',winText:'You made it to the gate with the shoes.',timeoutText:'Time ran out. Try a quicker route!',lostText:'The shoes are back at the mandap. Your next escape awaits.',lives:'Hearts',coins:'Neg',chibi:'Chibi',grown:'Full size',powered:'Flower power',growth:'Laddoo power! You can take an extra hit.',power:'Flower power! Your Shoot button is ready.',hit:'Oof! Keep going.',respawn:'One more try.',first:'Hold → to move. Tap Jump to hop!',safe:'Saved only on this browser.',caught:'Caught! Try again.',fell:'Missed it! Try again.',restored:'Display restored. Resume when ready.',gateReached:'Shoes secured!',groomClose:'Arjun is close! Keep moving.'},
 hi:{back:'← न्योते पर वापस',title:'जूता चोरी',tagline:'जूते मिल गए। अब तीन पड़ाव पार करके निकलना है!',small:'नन्ही सहेली',grow:'लड्डू खाओ, बढ़ो!',flower:'फूलों से निशाना!',instructions:'← → से चलें। लगातार कूदने के लिए कूदने का बटन दबाए रखें। छोटी छलाँग के लिए जल्दी छोड़ दें। नीले-हरे ? बक्से को नीचे से मारें और निकलता तोहफ़ा पकड़ें। नन्ही सहेली को लड्डू मिलेगा, बड़ी को फूल। पीछे आ रहे अर्जुन से बचकर निकलें! बाराती की पगड़ी पर कूदकर उसे बैठा दें। नीचे से जाएँ या ऊपर के रास्ते से। लड्डू 2 सेकंड में पकड़ लें। हरे-नीले बाराती चेतावनी देकर दौड़ते हैं; बैंगनी वाले फूल फेंकते हैं। सुनहरे निशान बारातियों से बचाव दिखाते हैं, अर्जुन से नहीं।',keyboard:'कीबोर्ड: ← → / A D · Space से कूदें · F से फूल फेंकें · Esc से रोकें',oldGame:'पुराना आँगन वाला खेल ↗',storage:'इस ब्राउज़र में रिकॉर्ड सहेज नहीं सकते। आप फिर भी खेल सकते हैं।',loadError:'खेल लोड नहीं हो पाया। पेज फिर खोलकर कोशिश करें।',pause:'रोकें',you:'आप · नीचे बाईं ओर',goal:'जूते लेकर दरवाज़े तक पहुँचें!',shoot:'फूल फेंकें',jump:'कूदें',hint:'दिशा दबाकर चलें। साथ में कूद भी सकते हैं।',paused:'जूते इंतज़ार कर सकते हैं।',pausedText:'समय अभी रुका हुआ है।',resume:'खेल जारी रखें',levels:'शुरुआत पर लौटें',next:'आगे चलें',complete:'जूते लेकर निकल गए!',completeText:'तीनों पड़ाव पार! अब जीजाजी से नेग लेने की बारी है।',cleared:'पड़ाव पार',again:'फिर खेलें',retry:'फिर खेलें',on:'आवाज़ चालू',off:'आवाज़ बंद',left:'बाएँ चलें',right:'दाएँ चलें',saved:'सर्वश्रेष्ठ',seconds:'सेकंड',start:'खेलें',win:'जूते लेकर निकल गए!',timeout:'बारात आ गई!',lost:'एक और कोशिश?',winText:'जूते लेकर दरवाज़े तक पहुँच गए।',timeoutText:'समय ख़त्म हो गया। इस बार थोड़ा जल्दी निकलें!',lostText:'जूते मंडप में लौट गए। फिर से कोशिश करें।',lives:'मौके',coins:'नेग',chibi:'नन्ही सहेली',grown:'बड़ी सहेली',powered:'फूलों की ताक़त',growth:'लड्डू की ताक़त! अब एक चोट और सह सकते हैं।',power:'फूलों की ताक़त! फूल फेंकने का बटन तैयार है।',hit:'अरे! चलते रहिए।',respawn:'एक और कोशिश।',first:'चलने के लिए → दबाएँ। छलाँग के लिए कूदें!',safe:'सिर्फ़ इसी ब्राउज़र में सहेजा गया।',caught:'पकड़े गए! एक और कोशिश।',fell:'चूक गए! फिर कोशिश करें।',restored:'स्क्रीन लौट आई। तैयार हों तो खेल जारी रखें।',gateReached:'जूते लेकर निकल गए!',groomClose:'अर्जुन पास हैं! चलते रहिए।'}
};
strings.bgc=choriHaryanvi;
const t=k=>strings[lang][k],idx=()=>lang==='bgc'?2:lang==='hi'?1:0;
try{const saved=localStorage.getItem('wedding-language');lang=['en','hi','bgc'].includes(saved)?saved:'en';sounds.enabled=localStorage.getItem('wedding-joota-sound-v1')!=='off';const data=JSON.parse(localStorage.getItem('wedding-joota-chori-v3')||'{}');for(let i=0;i<3;i++)if(Number.isFinite(data[i])&&data[i]>=0)records[i]=data[i];}catch{$('#storage-note').hidden=false;}
function translate(){document.documentElement.lang=lang;document.querySelectorAll('[data-t]').forEach(e=>e.textContent=t(e.dataset.t));document.querySelectorAll('[data-label]').forEach(e=>e.setAttribute('aria-label',t(e.dataset.label)));document.querySelectorAll('[data-lang]').forEach(e=>e.setAttribute('aria-pressed',String(e.dataset.lang===lang)));$('#levels').replaceChildren(...LEVELS.map((l,i)=>{const card=document.createElement('div');card.className='level-card';const number=document.createElement('small');number.textContent=`${lang==='bgc'?t('level'):lang==='hi'?'पड़ाव':'LEVEL'} ${i+1} · ${l.seconds}s`;const name=document.createElement('strong');name.textContent=l.name[idx()];card.append(number,name);return card;}));$('#start-run').textContent=lang==='bgc'?t('startRun'):lang==='hi'?'जूते लेकर निकलें':'Start the escape';soundLabels();}
function soundLabels(){for(const s of ['#sound','#menu-sound']){$(s).textContent=t(sounds.enabled?'on':'off');$(s).setAttribute('aria-pressed',String(sounds.enabled));}}
async function toggleSound(){await sounds.enable(!sounds.enabled);try{localStorage.setItem('wedding-joota-sound-v1',sounds.enabled?'on':'off');}catch{}soundLabels();}
$('#sound').onclick=$('#menu-sound').onclick=toggleSound;document.querySelectorAll('[data-lang]').forEach(b=>b.onclick=()=>{lang=b.dataset.lang;try{localStorage.setItem('wedding-language',lang);}catch{}translate();});
// Limit GPU backing pixels on large/high-density screens without enlarging gameplay.
function renderDensity(box){return Math.min(window.devicePixelRatio||1,2,Math.sqrt(1200000/Math.max(1,box.width*box.height)));}
function setText(node,value){if(node.textContent!==value)node.textContent=value;}
$('#play').addEventListener('contextmenu',e=>e.preventDefault());
function clearInput(){input.clear();keys.clear();jumpBuffer=0;for(const [id,b] of pointers){for(const captured of document.querySelectorAll('[data-control]'))try{if(captured.hasPointerCapture(id))captured.releasePointerCapture(id);}catch{}b.classList.remove('pressed');}pointers.clear();document.querySelectorAll('.pressed').forEach(b=>b.classList.remove('pressed'));}
const held=a=>input.has(a)||[...keys].some(code=>keymap[code]===a);
function press(action){if(app.phase!=='playing')return;if(action==='left'||action==='right')directionPress[action]=++directionSequence;if(action==='jump')jumpBuffer=PHYSICS.buffer;if(action==='shoot')app.scene.shoot();}
function refreshTouch(action){
  const active=[...pointers.values()].some(button=>button.dataset.control===action);
  if(active)input.add(action);else input.delete(action);
  document.querySelector(`[data-control="${action}"]`)?.classList.toggle('pressed',active);
}
function releasePointer(e){
  const button=pointers.get(e.pointerId);if(!button)return;
  pointers.delete(e.pointerId);refreshTouch(button.dataset.control);
}
const controls=[...document.querySelectorAll('[data-control]')];
for(const b of controls){
  b.addEventListener('pointerdown',e=>{
    if(!['playing','intro'].includes(app.phase))return;e.preventDefault();
    try{b.setPointerCapture(e.pointerId);}catch{}
    pointers.set(e.pointerId,b);refreshTouch(b.dataset.control);press(b.dataset.control);
  });
  b.addEventListener('pointermove',e=>{
    const previous=pointers.get(e.pointerId);
    if(!previous||!['left','right'].includes(previous.dataset.control))return;
    const target=controls.find(button=>{if(!['left','right'].includes(button.dataset.control))return false;const r=button.getBoundingClientRect();return e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom;});
    if(target&&target!==previous){pointers.set(e.pointerId,target);refreshTouch(previous.dataset.control);refreshTouch(target.dataset.control);press(target.dataset.control);}
  });
  for(const ev of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(ev,releasePointer);
  b.addEventListener('click',e=>{if(e.detail===0)press(b.dataset.control);});
}
// Window listeners also release touches on browsers that refuse pointer capture.
window.addEventListener('pointerup',releasePointer);window.addEventListener('pointercancel',releasePointer);
const keymap={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',Space:'jump',KeyF:'shoot'};
window.addEventListener('keydown',e=>{if(e.code==='Escape'||e.code==='KeyP'){if(app.phase==='playing'||app.phase==='intro'){e.preventDefault();pause();}return;}const a=keymap[e.code];if(a&&['playing','intro'].includes(app.phase)){e.preventDefault();keys.add(e.code);if(!e.repeat)press(a);}});window.addEventListener('keyup',e=>{const a=keymap[e.code];if(a){keys.delete(e.code);}});
export function pause(){if(!['playing','intro','finishing'].includes(app.phase))return;app.beforePause=app.phase;app.phase='paused';clearInput();app.scene?.scene.pause();sounds.suspend();$('#pause-dialog').showModal();}
function resume(){if(app.phase!=='paused'||document.hidden)return;$('#pause-dialog').close();clearInput();app.phase=app.beforePause;app.scene?.scene.resume();sounds.resume();$('#board canvas')?.focus({preventScroll:true});}
$('#pause').onclick=pause;$('#resume').onclick=resume;$('#pause-dialog').addEventListener('cancel',e=>{e.preventDefault();resume();});window.addEventListener('blur',pause);document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});// Browser address-bar resizing must not drop held touches. Pause only on rotation.
screen.orientation?.addEventListener('change',pause);
function menu(){clearInput();app.game?.scene.stop('chori');app.scene=null;app.phase='menu';sounds.suspend();$('#pause-dialog').close();$('#result-dialog').close();$('#play').hidden=true;$('#menu').hidden=false;document.body.classList.remove('playing');translate();$('#start-run').focus();}
$('#leave').onclick=$('#result-menu').onclick=menu;$('#retry').onclick=()=>startLevel(0);$('#start-run').onclick=()=>startLevel(0);$('#next').onclick=()=>startLevel(app.level+1,{form:app.scene.form,lives:app.scene.lives,coins:app.scene.coins});$('#result-dialog').addEventListener('cancel',e=>{e.preventDefault();menu();});
export function startLevel(n,carry=null){if(!LEVELS[n]||!window.Phaser){$('#load-error').hidden=false;return;}clearInput();sounds.stopAll();const existing=app.game;app.scene=null;app.level=n;app.entry=carry||{form:0,lives:3,coins:0};app.stageItems=carry?.items||chooseStageItems(LEVELS[n]);app.phase='loading';if(!existing)$('#board').replaceChildren();$('#result-dialog').close();$('#pause-dialog').close();$('#menu').hidden=true;$('#play').hidden=false;$('#ready').hidden=false;$('#shoot').hidden=true;$('#toast').textContent='';$('#chaser-cue').hidden=true;document.body.classList.add('playing');$('#level-name').textContent=`${n+1}/3 · ${LEVELS[n].name[idx()]}`;if(sounds.enabled)void sounds.enable(true).then(soundLabels);if(existing){existing.scene.getScene('chori').scene.restart();return;}const box=$('#board').getBoundingClientRect(),density=renderDensity(box);app.game=new Phaser.Game({type:Phaser.AUTO,parent:'board',width:Math.round(box.width*density),height:Math.round(box.height*density),backgroundColor:'#f0dcb6',scale:{mode:Phaser.Scale.NONE},physics:{default:'arcade',arcade:{gravity:{y:PHYSICS.gravity},debug:false,customUpdate:true}},render:{antialias:true,roundPixels:false,clearBeforeRender:true},scene:ChoriScene,audio:{noAudio:true},banner:false});}
export function finish(won,reason='lost'){
 if(!['playing','intro','finishing'].includes(app.phase))return;
 const s=app.scene;app.phase='over';clearInput();s.physics.world.pause();sounds.stopAll();$('#ready').hidden=true;
 let all=false;
 if(won){const time=Math.ceil(LEVELS[app.level].seconds-s.remaining);records[app.level]=Math.min(records[app.level]??Infinity,time);all=app.level===LEVELS.length-1;
 try{localStorage.setItem('wedding-joota-chori-v3',JSON.stringify(records));}catch{$('#storage-note').hidden=false;}
 $('#result-title').textContent=t(all?'complete':'win');$('#result-text').textContent=`${LEVELS[app.level].name[idx()]} · ${t('cleared')} · ${time}s · ${s.coins} ${t('coins')}. ${all?t('completeText'):t('winText')}`;
 }else{$('#result-title').textContent=t(reason);$('#result-text').textContent=t(reason==='timeout'?'timeoutText':'lostText');}
 $('#result-dialog').dataset.outcome=won?'win':'loss';$('#result-dialog').dataset.complete=String(all);$('#next').hidden=!won||all;$('#retry').hidden=won&&!all;$('#retry').textContent=t(won?'again':'retry');$('#result-emblem').classList.toggle('lost-shoes',!won);$('#result-dialog').showModal();sounds.speak(won?'win':'lose');sounds.play(won?(all?'complete':'win'):'lose');
}

class ChoriScene extends (window.Phaser?.Scene||class{}){
 constructor(){super('chori');}
 preload(){if(this.textures.exists('small'))return;for(const [k,file] of [['small','chori-chibi'],['big','chori-bridesmaid']])this.load.svg(k,`assets/${file}.svg`,{width:3072,height:160});this.load.svg('haveli','assets/chori-haveli.svg',{width:960,height:600});this.load.svg('gate','assets/chori-gate.svg',{width:660,height:765});for(const [k,f] of [['guard','guard-walk'],['ranged','chori-ranged'],['groom','groom-walk']])this.load.svg(k,`assets/${f}.svg`,{width:768,height:192});for(const [k,file] of [['laddoo','laddoo'],['flower','flower-basket'],['shoes','chori-juttis'],['coin','chori-neg'],['petal','chori-petal']])this.load.svg(k,`assets/${file}.svg`,{width:192,height:192});this.load.on('loaderror',()=>this.failed=true);}
 create(){if(this.failed){menu();$('#load-error').hidden=false;return;}app.scene=this;this.items=null;this.player=null;this.walkDistance=0;this.nextFootstep=0;this.landingUntil=0;this.growthUntil=0;this.level=LEVELS[app.level];this.remaining=this.level.seconds;this.activeTime=0;this.intro=1;this.lives=app.entry.lives;this.coins=app.entry.coins;this.form=app.entry.form;this.invulnerable=0;this.nextShot=0;this.accumulator=0;this.wasGrounded=false;this.toastUntil=0;this.feedback=[];
 // Advance Arcade and gameplay from the same bounded fixed-step loop.
 this.events.off('postupdate',this.physics.world.postUpdate,this.physics.world);
 for(const [key,height] of [['small',160],['big',160],['guard',192],['ranged',192],['groom',192]]){const texture=this.textures.get(key);const frames=['guard','ranged','groom'].includes(key)?4:24,frameWidth=height===192?192:128;for(let i=0;i<frames;i++)texture.add(i,0,i*frameWidth,0,frameWidth,height);if(!this.anims.exists(`${key}-walk`))this.anims.create({key:`${key}-walk`,frames:Array.from({length:frames},(_,frame)=>({key,frame})),frameRate:height===192?9:12,repeat:-1});}
 this.platforms=this.physics.add.staticGroup();this.drawWorld();this.physics.world.setBounds(0,-160,this.level.width,960);this.player=this.physics.add.sprite(80,500,'small',0).setOrigin(.5,1).setDepth(10);this.player.body.setMaxVelocity(400,700);this.player.setCollideWorldBounds(false);this.player.setVisible(false);this.avatar=this.add.image(80,500,'small',0).setOrigin(.5,1).setDepth(10);this.facing=1;this.setForm(app.entry.form,false);this.player.y=500;this.player.body.updateFromGameObject();this.shoes=this.add.image(95,480,'shoes').setDisplaySize(23,16).setDepth(12);this.protection=this.add.graphics().setDepth(13).setVisible(false);
 for(const x of [-7,0,7])this.protection.fillStyle(0xe8ad3e).fillPoints([{x,y:-3},{x:x+2,y:0},{x,y:3},{x:x-2,y:0}],true);
 this.physics.add.collider(this.player,this.platforms,(p,b)=>{if(p.body.blocked.up){p.setVelocityY(Math.max(20,p.body.velocity.y));if(b.power&&!b.used)this.releasePower(b);}});
 this.guards=this.physics.add.group();
 for(const [i,[x,left,right,y=500,kind='guard']] of this.level.guards.entries()){
   const e=this.guards.create(x,y,kind==='lookout'?'guard':kind,0).setOrigin(.5,1).setDisplaySize(34,40);e.body.setSize(105,160).setOffset(44,26);e.patrol={left,right};e.speed=kind==='ranged'?38:this.level.guardSpeed;e.direction=-1;e.setDepth(8);e.kind=kind;e.nextFire=2+i*.3;e.warningUntil=0;e.lookoutState=null;
   if(kind==='lookout')e.setTint(0x79b8a4);
   if(kind==='ranged'||kind==='lookout')e.warning=this.add.circle(x,y-46,7).setStrokeStyle(2,0xf1d6a1).setDepth(9).setVisible(false);
   this.physics.add.collider(e,this.platforms);
 }
 this.enemyShots=this.physics.add.group({allowGravity:false});this.physics.add.collider(this.enemyShots,this.platforms,shot=>shot.destroy());
 this.physics.add.overlap(this.player,this.enemyShots,(p,shot)=>{shot.destroy();this.hurt();});
 this.pursuit=new WeddingPursuit(0,500);this.pursuit.record(80,500);this.pursuitWait=2.5;
 this.groom=this.add.sprite(0,500,'groom',0).setOrigin(.5,1).setDisplaySize(38,48).setDepth(9);


 this.physics.add.overlap(this.player,this.guards,(p,e)=>{if(e.dead||this.activeTime<this.invulnerable)return;if(isStomp(p.body.prev.y+p.body.height,e.body.top,p.body.velocity.y)){this.defeat(e);p.setVelocityY(-340);this.coins+=2;sounds.play('stomp');}else this.hurt();});
 this.items=this.physics.add.group({allowGravity:false});
 this.powerBlocks=[];
 for(const [x,y,kind] of app.stageItems){
   const block=this.block(x-18,y,36,32).setFillStyle(0x2d7978).setStrokeStyle(3,0xffe6a5).setDepth(5);block.power='upgrade';block.used=false;
   block.mark=this.add.text(x,y+15,'?',{fontFamily:'Georgia',fontStyle:'bold',fontSize:'28px',color:'#fff6d8'}).setOrigin(.5).setDepth(6);this.powerBlocks.push(block);block.cue=this.add.text(x,y+42,'↑',{fontSize:'17px',color:'#236969',backgroundColor:'#fff2cf',padding:{x:4,y:0}}).setOrigin(.5).setDepth(6);
 }
 this.solidBodies=this.platforms.getChildren().map(b=>b.body);
 this.physics.add.collider(this.items,this.platforms,null,item=>item.kind!=='coin');
 // Neg follows jump arcs over actual obstacles, rather than floating at arbitrary intervals.
 const arcs=[...this.level.gaps.map(([a,b])=>[(a+b)/2,Math.max(90,b-a+30)]),...this.level.crates.map(([x])=>[x+21,105])];
 for(const [center,width] of arcs)for(let i=0;i<5;i++){
   const t=i/4,x=center-width/2+width*t,y=465-70*4*t*(1-t);
   const coin=this.add.image(x,y,'coin').setDisplaySize(16,16).setDepth(6);
   this.items.add(coin);coin.body.setAllowGravity(false).setImmovable(true);coin.kind='coin';
 }

 for(const [x,y,w] of this.level.ledges)for(let dx=25;dx<w-15;dx+=35){const coin=this.add.image(x+dx,y-24,'coin').setDisplaySize(16,16).setDepth(6);this.items.add(coin);coin.body.setAllowGravity(false).setImmovable(true);coin.kind='coin';}

 this.physics.add.overlap(this.player,this.items,(p,item)=>{if(item.readyAt&&this.activeTime<item.readyAt)return;this.burst(item.x,item.y);const kind=item.kind==='flower'&&this.form===0?'laddoo':item.kind;item.destroy();if(kind==='coin'||(kind==='laddoo'&&this.form>=1)||(kind==='flower'&&this.form===2)){this.coins+=kind==='coin'?1:3;sounds.play('coin');}else{this.setForm(kind==='flower'?2:Math.max(1,this.form));this.say(kind==='flower'?'power':'growth');sounds.speak(kind==='flower'?'flower':'grow');sounds.play(kind==='flower'?'flower':'grow');}});
 this.projectiles=this.physics.add.group({allowGravity:false});this.physics.add.collider(this.projectiles,this.platforms,(shot)=>{if(shot.bounces>=3){shot.destroy();return;}shot.bounces++;if(shot.body.blocked.down)shot.setVelocityY(-230);else if(shot.body.blocked.up)shot.setVelocityY(160);else{shot.direction*=-1;shot.setVelocityY(-100);}shot.setVelocityX(shot.direction*280);});this.physics.add.overlap(this.projectiles,this.guards,(shot,e)=>{if(e.dead)return;shot.destroy();this.defeat(e);this.coins++;});
 this.syncFrame=()=>{this.frameCamera();const p=this.player;
 const landing=!motion.matches&&this.activeTime<this.landingUntil;const airborne=!motion.matches&&Math.abs(p.body.velocity.y)>80;const sx=landing?1.08:airborne?.97:1,sy=landing?.93:airborne?1.03:1;
 this.avatar.setTexture(p.texture.key,p.frame.name).setPosition(p.x,p.y).setDisplaySize(p.displayWidth*sx,p.displayHeight*sy).setFlipX(this.facing<0).setTint(p.tintTopLeft);
this.shoes.setPosition(p.x+this.facing*17,p.body.center.y+3).setFlipX(this.facing<0);this.protection.setPosition(p.x,p.y-p.displayHeight-7);if(app.phase==='intro')this.startMarker?.setPosition(p.x,p.y-p.displayHeight-10);};this.events.on('postupdate',this.syncFrame);
 this.resizeCamera();this.scale.on('resize',this.resizeCamera,this);this.frameCamera();
 this.boardResize=new ResizeObserver(()=>{const box=$('#board').getBoundingClientRect(),d=renderDensity(box),w=Math.round(box.width*d),h=Math.round(box.height*d);if(w&&h&&(w!==this.scale.width||h!==this.scale.height))this.scale.resize(w,h);});
 this.boardResize.observe($('#board'));
 const contextLost=e=>{e.preventDefault();pause();};
 this.game.canvas.addEventListener('webglcontextlost',contextLost);
 const restored=()=>{if(app.phase==='paused')setText($('#toast'),t('restored'));};
 this.game.canvas.addEventListener('webglcontextrestored',restored);
 const cleanup=()=>{this.game.canvas.removeEventListener('webglcontextlost',contextLost);this.game.canvas.removeEventListener('webglcontextrestored',restored);this.boardResize.disconnect();this.scale.off('resize',this.resizeCamera,this);this.events.off('postupdate',this.syncFrame);};this.events.once('shutdown',cleanup);
 this.startMarker=this.add.graphics({x:80,y:450}).setDepth(13);this.startMarker.lineStyle(2,0xc18e3d).beginPath().moveTo(-6,-5).lineTo(0,0).lineTo(6,-5).strokePath();this.physics.world.pause();app.phase='intro';this.hud();const canvas=this.game.canvas;canvas.tabIndex=0;canvas.setAttribute('aria-label',t('goal'));canvas.focus({preventScroll:true});if(document.hidden)pause();
 }
 resizeCamera(){const d=renderDensity($('#board').getBoundingClientRect());const width=this.scale.width/d,height=this.scale.height/d;const zoom=Math.min(2.2,width/260,Math.max(1,width/300,height/440),height/220)*d;this.cameras.main.setZoom(zoom).setRoundPixels(false);if(this.player)this.frameCamera();}
 frameCamera(){const c=this.cameras.main,w=c.width,h=c.height,z=c.zoom;const min=(w/z-w)/2,max=this.level.width-(w+w/z)/2;c.scrollX=Phaser.Math.Clamp(this.player.x-w/2+w*.15/z,min,max);c.scrollY=Math.min(500-h/2-h*.40/z,this.player.body.center.y-h/2+h*.25/z);}

 block(x,y,w,h,oneWay=false){const r=this.add.rectangle(x+w/2,y+h/2,w,h,oneWay?0xa47959:0xb58360).setStrokeStyle(2,0x805c46);this.platforms.add(r);r.oneWay=oneWay;return r;}
 drawWorld(){drawCourtyard(this,app.level,lang==='bgc'?t('gate'):lang==='hi'?'जूते लेकर निकलो!':'SHOES THIS WAY');}

 releasePower(block){
  if(block.used)return;
  block.used=true;block.setFillStyle(0x958376);block.mark.setText('—').setColor('#e1d1b7');block.cue.destroy();this.pursuitWait=Math.max(this.pursuitWait,this.activeTime+1);
  const item=this.physics.add.image(block.x,block.body.top-14,powerForForm(this.form)).setDisplaySize(this.form?25:21,this.form?25:21).setDepth(7);
  this.items.add(item);item.kind=powerForForm(this.form);item.direction=this.facing;item.readyAt=this.activeTime+.3;item.expires=this.activeTime+(item.kind==='laddoo'?2:7);item.body.setAllowGravity(true).setVelocity(this.facing*this.level.pickupSpeed,-180);item.body.setBounce(0);sounds.play('stomp');
 }

 setForm(form,announce=true){this.form=form;if(form===0&&this.items)for(const item of this.items.getChildren())if(item.kind==='flower'){item.kind='laddoo';item.expires=Math.min(item.expires,this.activeTime+2);item.setTexture('laddoo').setDisplaySize(21,21);}const p=this.player;if(!p)return;const foot=p.body?.bottom??p.y;p.setTexture(form?'big':'small',0).setDisplaySize(form?36:30,form?52:38);p.body.setSize(112*2/3,212*2/3).setOffset(40*2/3,26*2/3);p.body.updateFromGameObject();p.y+=foot-p.body.bottom;p.body.updateFromGameObject();p.setTint(form===2?0xffe3a4:0xffffff);$('#shoot').hidden=form!==2;if(form!==2)input.delete('shoot');if(announce)this.growthUntil=this.activeTime+.5;this.hud();}
 dust(x,y){
  // A few short-lived marks, including a stationary cue with reduced motion.
  if(this.feedback.length>16)return;
  for(let i=0;i<2;i++){
    const dot=this.add.rectangle(x-i*this.facing*3,y-i,3,1.5,0x967358).setDepth(15);
    this.feedback.push({dot,age:0,vx:motion.matches?0:-this.facing*(18+i*12),vy:motion.matches?0:-14-i*8,gravity:motion.matches?0:120});
  }
 }
 burst(x,y,color=0xe8ad3e){
  if(motion.matches||this.feedback.length>=20)return;
  for(let i=0;i<4;i++){
    const dot=this.add.rectangle(x,y,3,3,color).setDepth(15);
    this.feedback.push({dot,age:0,vx:(i-1.5)*30,vy:-50-(i%2)*25});
  }
 }
 updateFeedback(dt){
 for(let i=this.feedback.length-1;i>=0;i--){const f=this.feedback[i];f.age+=dt;f.dot.x+=f.vx*dt;f.dot.y+=f.vy*dt;f.vy+=(f.gravity??180)*dt;f.dot.setAlpha(1-f.age/.25);if(f.age>=.25){f.dot.destroy();this.feedback.splice(i,1);}}
 }
 completeStage(){
  if(app.phase!=='playing')return;
  app.phase='finishing';clearInput();this.player.setVelocity(0);this.physics.world.pause();this.finishWait=.35;
  this.burst(this.player.x,this.player.body.center.y);this.say('gateReached');
 }
 say(key){$('#toast').textContent=t(key);this.toastUntil=this.activeTime+2.5;}
 defeat(e){this.burst(e.x,e.body.center.y,0xd7ad69);const foot=e.body.bottom;e.dead=true;e.warning?.destroy();e.body.enable=false;e.anims.stop();e.setDisplaySize(43,18);e.y=foot;this.time.delayedCall(250,()=>e.destroy());}
 shoot(){if(app.phase!=='playing'||this.form!==2||this.activeTime<this.nextShot)return;this.nextShot=this.activeTime+.45;const p=this.player;const art=this.physics.add.image(p.x+this.facing*22,p.body.center.y,'petal').setDisplaySize(15,15).setDepth(9);this.projectiles.add(art);art.direction=this.facing;art.bounces=0;art.body.setAllowGravity(true).setGravityY(-650).setVelocity(this.facing*280,65);art.until=this.activeTime+4;sounds.play('shot');}
 enemyFire(e){const p=this.player,dx=p.x-e.x,dy=p.body.center.y-e.body.center.y,d=Math.max(1,Math.hypot(dx,dy));const shot=this.physics.add.image(e.x+Math.sign(dx)*20,e.body.center.y,'petal').setDisplaySize(18,18).setTint(0x9b63ce).setDepth(9);this.enemyShots.add(shot);shot.body.setAllowGravity(false).setVelocity(dx/d*175,dy/d*175);shot.until=this.activeTime+2.5;}
 updatePursuit(dt){
  const p=this.player,oldY=this.pursuit.y;this.pursuit.record(p.x,p.y);if(this.activeTime>this.pursuitWait)this.pursuit.advance(dt);
  this.groom.setPosition(this.pursuit.x,this.pursuit.y).setFlipX(this.pursuit.trail[0]?.x<this.pursuit.x);if(Math.abs(this.pursuit.y-oldY)>.2){this.groom.anims.stop();this.groom.setFrame(this.pursuit.y<oldY?1:3);}else if(this.pursuit.trail.length)this.groom.anims.play('groom-walk',true);else this.groom.anims.stop();
  const behind=p.x-this.groom.x;const close=this.activeTime>this.pursuitWait&&behind>=0&&behind<85&&Math.abs(p.y-this.groom.y)<65;$('#chaser-cue').hidden=!close;setText($('#chaser-cue'),'‹');$('#chaser-cue').setAttribute('aria-label',t('groomClose'));
  if(this.activeTime>this.pursuitWait&&Math.abs(behind)<18&&Math.abs(p.y-this.groom.y)<25){this.hurt(true,'caught');return true;}return false;
 }

 hurt(fall=false,reason='respawn'){if(app.phase!=='playing'||(!fall&&this.activeTime<this.invulnerable))return;sounds.speak('hurt');sounds.play('hurt');this.invulnerable=this.activeTime+1.6;if(!fall&&this.form>0){this.setForm(damagedForm(this.form));this.say('hit');this.player.setVelocityY(-200);return;}this.lives--;if(this.lives<=0){finish(false);return;}app.phase='resetting';clearInput();sounds.stopAll();const restart={form:0,lives:this.lives,coins:app.entry.coins,items:app.stageItems.map(item=>[...item]),deathReason:reason};startLevel(app.level,restart);sounds.play('death');}

 hud(){if(!this.player)return;setText($('#timer'),`${Math.floor(Math.ceil(Math.max(0,this.remaining))/60)}:${String(Math.ceil(Math.max(0,this.remaining))%60).padStart(2,'0')}`);$('#timer').classList.toggle('urgent',this.remaining<=20);setText($('#status'),`${'♥'.repeat(this.lives)} · ${this.coins} ${t('coins')} · ${t(this.form===2?'powered':this.form===1?'grown':'chibi')}`);const disabled=String(this.activeTime<this.nextShot);if($('#shoot').getAttribute('aria-disabled')!==disabled)$('#shoot').setAttribute('aria-disabled',disabled);}
 update(_,delta){
  if(!['intro','playing','finishing'].includes(app.phase))return;
  const dt=Math.min(delta/1000,.1);
  if(app.phase==='finishing'){
    this.finishWait-=dt;
    this.updateFeedback(dt);
    if(this.gateDoors){for(const door of this.gateDoors)door.scaleX=Math.max(0,this.finishWait/.35);}
    if(this.finishWait<=0)finish(true);
    return;
  }
  if(app.phase==='intro'){
    this.intro-=dt;this.startMarker.setAlpha(motion.matches?1:Math.min(1,this.intro*3));
    if(this.intro<=0){app.phase='playing';this.physics.world.resume();this.startMarker.destroy();$('#ready').hidden=true;if(app.entry.deathReason)this.say(app.entry.deathReason);sounds.play('start');}
    return;
  }
  this.accumulator=Math.min(this.accumulator+dt,.1);
  const step=1/60;
  while(this.accumulator+1e-9>=step&&app.phase==='playing'){
    this.accumulator-=step;
    this.physics.world.update(0,1000/60);
    this.physics.world.postUpdate();
    if(app.phase!=='playing')break;
    this.step(step);
  }
 }
 step(dt){
 this.activeTime+=dt;this.remaining-=dt;if(this.remaining<=0){this.remaining=0;this.hud();finish(false,'timeout');return;}const p=this.player;const ground=(p.body.blocked.down||p.body.touching.down)&&p.body.velocity.y>=0;jumpBuffer=Math.max(0,jumpBuffer-dt);
 const left=held('left'),right=held('right');
 const horizontal=left&&right?(directionPress.right>directionPress.left?1:-1):Number(right)-Number(left);
 p.setVelocityX(horizontal*PHYSICS.speed);
 if((jumpBuffer>0||held('jump'))&&ground){p.setVelocityY(-PHYSICS.jump);jumpBuffer=0;sounds.play('jump');}
 if(!held('jump')&&p.body.velocity.y< -235)p.setVelocityY(-235);

 p.x=Phaser.Math.Clamp(p.x,18,this.level.width-18);if(horizontal)this.facing=horizontal;p.setFlipX(this.facing<0);p.anims.stop();this.walkDistance=(this.walkDistance||0)+Math.abs(p.body.velocity.x)*dt;p.setFrame(ground?(horizontal?Math.floor(this.walkDistance/(70/24))%24:0):(p.body.velocity.y<0?6:18));
 if(ground&&horizontal&&this.activeTime>=this.nextFootstep){this.nextFootstep=this.activeTime+.18;this.dust(p.x-this.facing*5,p.body.bottom-2);}if(ground&&!this.wasGrounded&&this.activeTime>.1){this.landingUntil=this.activeTime+.09;this.burst(p.x,p.body.bottom,0xc8ab92);}this.wasGrounded=ground;p.setAlpha(1);this.protection.setVisible(this.activeTime<this.invulnerable).setAlpha(Math.min(1,(this.invulnerable-this.activeTime)*3));
 for(const e of this.guards.getChildren()){
   if(e.dead)continue;
   if(e.x<=e.patrol.left||e.body.blocked.left)e.direction=1;
   else if(e.x>=e.patrol.right||e.body.blocked.right)e.direction=-1;
   let velocity=e.speed*e.direction;
   const onScreen=this.cameras.main.worldView.contains(e.x,e.body.center.y);
   const visible=e.kind!=='guard'&&onScreen&&Math.abs(e.x-p.x)<260&&hasLineOfSight(e.body.center,p.body.center,this.solidBodies);
   if(e.kind==='lookout'){
     e.lookoutState=stepLookout(e.lookoutState,{x:e.x,playerX:p.x,sameFloor:Math.abs(e.body.bottom-p.body.bottom)<LOOKOUT.height,visible,left:e.patrol.left,right:e.patrol.right,blocked:e.body.blocked.left||e.body.blocked.right},dt);
     velocity=e.lookoutState.velocityX;
     e.warning.setPosition(e.x,e.body.top-10).setVisible(e.lookoutState.warning);
     if(velocity)e.direction=Math.sign(velocity);
   }else if(e.kind==='ranged'){
     e.warning.setPosition(e.x,e.body.top-10).setVisible(e.warningUntil>0);
     if(e.warningUntil){
       velocity=0;
       if(!visible){e.warningUntil=0;e.nextFire=this.activeTime+1;}
       else if(this.activeTime>=e.warningUntil){this.enemyFire(e);e.warningUntil=0;e.nextFire=this.activeTime+2.7;}
     }else if(visible&&this.activeTime>=e.nextFire){e.warningUntil=this.activeTime+.75;velocity=0;}
   }
   e.setVelocityX(velocity).setFlipX(e.direction<0);
   if(velocity)e.anims.play(`${e.kind==='lookout'?'guard':e.kind}-walk`,true);else e.anims.stop();
 }
 for(const item of this.items.getChildren()){if(item.kind==='coin')continue;if(item.body.blocked.left||item.body.blocked.right)item.direction*=-1;item.setVelocityX(item.direction*this.level.pickupSpeed);if(item.kind==='laddoo'&&!motion.matches)item.rotation+=item.direction*dt*5;if(item.kind==='laddoo'){const remaining=item.expires-this.activeTime;item.setTint(remaining<.45?0xffd9a0:0xffffff);if(!motion.matches)item.setAlpha(remaining<.45?.65:1);}if(item.y>720||this.activeTime>item.expires)item.destroy();}
 this.updateFeedback(dt);
 for(const shot of this.enemyShots.getChildren())if(this.activeTime>shot.until)shot.destroy();if(this.updatePursuit(dt))return;
 for(const shot of this.projectiles.getChildren())if(this.activeTime>shot.until)shot.destroy();if(held('shoot'))this.shoot();if(p.y>690){this.hurt(true,'fell');return;}if(p.x>=this.level.width-130&&p.body.bottom>430){this.completeStage();return;}if(this.activeTime>this.toastUntil)setText($('#toast'),'');this.hud();
 }
}
translate();if(!window.Phaser)$('#load-error').hidden=false;
