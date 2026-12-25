import {chaseHaryanvi} from './haryanvi.mjs';
import { configureArena, arenaCell, MAP, TILE, WIDTH, HEIGHT, ROUND_SECONDS, SPAWNS, DIRECTIONS, center, cell, sameCell, walkable, nearestOpen, findPath, escapeGoal, distance, clearLine, applyStun, roundWinner, roundScore, DIFFICULTIES, canDashAt, reachedWaypoint } from './rules.mjs';
import { WeddingSounds } from './audio.mjs';

const $ = selector => document.querySelector(selector);
export const sounds = new WeddingSounds();
const soundPreferenceKey='wedding-joota-sound-v1';
try { sounds.enabled=localStorage.getItem(soundPreferenceKey)!=='off'; } catch (_) { /* Default on when storage is unavailable. */ }
let difficulty = 'normal';
const scoreKey = () => `wedding-joota-v3-${difficulty}`;
const ART_SCALE = 3;
const RENDER_SCALE = 2;
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const text = {
  en: {
    back:'← Back to the invitation', title:'Joota Chhupai', tagline:'Two families. One pair of shoes.',
    teamBride:'TEAM KAVYA', teamGroom:'TEAM ARJUN', supportBride:'I support the bride', supportGroom:'I support the groom',
    brideMission:'Dash into Arjun, or stun him and touch him, to steal his shoes. Hold them at the final whistle.', groomMission:'Play a groomsman. Protect Arjun and recover the shoes before time runs out.',
    roundInfo:'60 seconds · one player · no sign-up', menuControls:'Phone: play upright or sideways. Keep moving; use the joystick to steer. Dash (3 charges, each refills in 4s) + one ability: Stun for bride, Trap for groom. Keyboard: arrows / WASD, Space, E. Gold rings warn of core dashes. Ghosts hunt you and fade after 14s. Dash, Stun and Trap clear ghosts. Stun and Trap hold cores in place.',
    soundOff:'Sound off', soundOn:'Sound on', noStorage:'Scores cannot be saved in this browser. You can still play.', loadError:"The game couldn’t load. Check your connection and reload this page.",
    timeLeft:'TIME LEFT', fullscreen:'Full screen', pause:'Pause', move:'MOVE', moveHint:'Drag to steer', joystick:'Movement joystick. Drag in the direction you want to move.',
    difficulty:'Difficulty', easy:'Easy', normal:'Normal', hard:'Hard', difficultyHint:'Easy: 2 cores · Normal: 3 · Hard: 5. Each core sends a ghost every 5s. Dash through ghosts; stun cores. Arjun cannot fight back.', ghosts:'Ghosts', cores:'Cores', ghostToast:'Ghost cleared!', hitToast:'Ghost tagged you! A moment to recover.', trap:'TRAP', trapToast:'Marigold snare set. It arms in half a second.', stun:'STUN', dash:'DASH', ready:'Ready', loading:'Opening the courtyard…', bridesmaids:'Bridesmaids', groomsmen:'Groomsmen', groomName:'Arjun',
    resume:'Keep playing', chooseSide:'Choose a side', again:'One more round', otherSide:'Try the other side', score:'YOUR SCORE',
    pauseTitle:'The shoes can wait.', pauseDescription:'Your round is paused. Nothing moves until you’re ready.',
    you:'YOU', stolen:'Shoes: bride’s team', safe:'Shoes: groom’s team', loose:'Shoes: on the ground',
    brideShort:'Dash into Arjun, or stun and touch him. Steal and hold the shoes.', groomShort:'Dash into the shoe carrier or trap her to return the shoes to Arjun.',
    stolenToast:'The shoes have changed hands!', catchToast:'Caught! The shoes are loose.', recoveredToast:'Shoes recovered. Stay sharp.',
    stunToast:'A little dazed…', missToast:'Get closer for a stun.', graceToast:'A moment to recover — briefly protected.',
    winBride:'The shoes are yours.', winGroom:'Shoes safe. Wedding on.', loseBride:'The groom kept his shoes.', loseGroom:'The bridesmaids got away.', drawTitle:'The shoes are still missing.',
    winDescription:'A little family pride, safely secured.', loseDescription:'There’s always another round. Or the other side.', drawDescription:'Neither team held the shoes at the final whistle. Call it a draw.',
    win:'A VERY SMALL VICTORY', lose:'A VERY CLOSE CALL', draw:'UNFINISHED BUSINESS', best:'Personal best', first:'No score yet. Start a little rivalry.', soundUnavailable:'Sound is unavailable in this browser.',
  },
  hi: {
    back:'← न्योते पर वापस', title:'जूता छुपाई', tagline:'दो परिवार। जूतों की एक जोड़ी।',
    teamBride:'टीम काव्या', teamGroom:'टीम अर्जुन', supportBride:'मैं दुल्हन की तरफ़ हूँ', supportGroom:'मैं दूल्हे की तरफ़ हूँ',
    brideMission:'तेज़ दौड़कर अर्जुन से टकराएँ, या उन्हें चकराकर छुएँ, ताकि जूते चुरा सकें। आख़िरी सीटी पर जूते आपकी टीम के पास होने चाहिए।', groomMission:'दूल्हे के दोस्त बनें। अर्जुन की रक्षा करें और समय ख़त्म होने से पहले जूते वापस लाएँ।',
    roundInfo:'60 सेकंड · एक खिलाड़ी · बिना साइन-अप', menuControls:'फ़ोन सीधा या आड़ा रखकर खेलें। खिलाड़ी चलते रहते हैं; जॉयस्टिक से दिशा बदलें। तेज़ दौड़ (3 मौके, हर मौका 4 सेकंड में लौटता है) + एक ताक़त: दुल्हन की टीम के लिए चकराना, दूल्हे की टीम के लिए जाल। कीबोर्ड: तीर / WASD, Space, E। सुनहरा घेरा मुख्य विरोधी की तेज़ दौड़ का संकेत है। भूत आपका पीछा करते हैं और 14 सेकंड में मिटते हैं। तेज़ दौड़, चकराने या जाल से भूत हटाएँ; चकराकर या जाल से मुख्य विरोधियों को रोकें।',
    soundOff:'आवाज़ बंद', soundOn:'आवाज़ चालू', noStorage:'इस ब्राउज़र में स्कोर सहेजा नहीं जा सकता। आप फिर भी खेल सकते हैं।', loadError:'खेल लोड नहीं हो पाया। कनेक्शन जाँचकर पेज फिर खोलें।',
    timeLeft:'बाकी समय', fullscreen:'पूरी स्क्रीन', pause:'रोकें', move:'चलें', moveHint:'खींचकर दिशा बदलें', joystick:'चलने का जॉयस्टिक। जिस दिशा में जाना हो, उस ओर खींचें।',
    difficulty:'कठिनाई', easy:'आसान', normal:'सामान्य', hard:'कठिन', difficultyHint:'आसान: 2 मुख्य विरोधी · सामान्य: 3 · कठिन: 5। हर विरोधी 5 सेकंड में एक भूत भेजता है। तेज़ दौड़ से भूत हटाएँ; मुख्य विरोधियों को चकराकर कुछ देर रोकें। अर्जुन लड़ नहीं सकते।', ghosts:'भूत', cores:'मुख्य विरोधी', ghostToast:'भूत हट गया!', hitToast:'भूत ने छू लिया! थोड़ा सँभलें।', trap:'जाल', trapToast:'गेंदे का जाल लगाया। आधे सेकंड में तैयार होगा।', stun:'चकराएँ', dash:'तेज़ दौड़', ready:'तैयार', loading:'आँगन खुल रहा है…', bridesmaids:'दुल्हन की सहेलियाँ', groomsmen:'दूल्हे के दोस्त', groomName:'अर्जुन',
    resume:'खेल जारी रखें', chooseSide:'टीम चुनें', again:'एक और राउंड', otherSide:'दूसरी तरफ़ खेलें', score:'आपका स्कोर',
    pauseTitle:'जूते इंतज़ार कर सकते हैं।', pauseDescription:'खेल रुका हुआ है। आपके तैयार होने तक कुछ नहीं होगा।',
    you:'आप', stolen:'जूते: दुल्हन की टीम', safe:'जूते: दूल्हे की टीम', loose:'जूते: ज़मीन पर',
    brideShort:'अर्जुन से तेज़ दौड़कर टकराएँ या उन्हें चकराकर छुएँ। जूते लें और सँभालें।', groomShort:'जूते ले जा रही सहेली को तेज़ दौड़ या जाल से पकड़ें; जूते अर्जुन को लौटेंगे।',
    stolenToast:'जूते दूसरी टीम के पास!', catchToast:'पकड़े गए! जूते ज़मीन पर हैं।', recoveredToast:'जूते मिल गए। चौकन्ने रहें।',
    stunToast:'थोड़ा-सा चकरा गए…', missToast:'चकराने के लिए पास आएँ।', graceToast:'सँभलने का एक पल — अभी सुरक्षित हैं।',
    winBride:'जूते आपके हुए।', winGroom:'जूते सुरक्षित हैं। अब शादी की बारी!', loseBride:'दूल्हे ने जूते बचा लिए।', loseGroom:'सहेलियाँ जूते ले गईं।', drawTitle:'जूते अभी भी गायब हैं।',
    winDescription:'परिवार की थोड़ी-सी शान बचा ली।', loseDescription:'एक और राउंड तो बनता है। या दूसरी टीम से खेलिए।', drawDescription:'आख़िरी सीटी पर जूते किसी टीम के पास नहीं थे। बराबरी रही।',
    win:'एक छोटी-सी जीत', lose:'बस थोड़ा-सा रह गया', draw:'बात अभी बाकी है', best:'आपका सर्वश्रेष्ठ', first:'अभी कोई स्कोर नहीं। खेल शुरू करें।', soundUnavailable:'इस ब्राउज़र में आवाज़ उपलब्ध नहीं है।',
  },
};
text.bgc=chaseHaryanvi;
let language = 'en', records = { bride:0, groom:0 };
try {
  const savedLanguage=localStorage.getItem('wedding-language');
  language=['en','hi','bgc'].includes(savedLanguage)?savedLanguage:'en';
  const stored = JSON.parse(localStorage.getItem(scoreKey()) || '{}');
  for (const team of ['bride','groom']) if (Number.isFinite(stored?.[team]) && stored[team] >= 0) records[team] = stored[team];
} catch (_) { $('#storage-note').hidden = false; }
const t = key => text[language][key] || key;

// Exported application state is also used by the browser regression checks.
export const app = { phase:'menu', team:null, elapsed:0, remaining:ROUND_SECONDS, scene:null, game:null, input:null, keys:new Set(), stats:null, result:null };
function translate() {
  document.documentElement.lang = language;
  document.querySelectorAll('[data-i18n]').forEach(node => { node.textContent = t(node.dataset.i18n); });
  document.querySelectorAll('[data-aria]').forEach(node => node.setAttribute('aria-label', t(node.dataset.aria)));
  document.querySelectorAll('[data-lang]').forEach(node => node.setAttribute('aria-pressed', String(node.dataset.lang === language)));
  document.querySelectorAll('[data-best]').forEach(node => { const score = records[node.dataset.best]; node.textContent = score ? `${t('best')}: ${score}` : t('first'); });
  updateSoundButtons();
}
$('#difficulty').addEventListener('change', () => {
  difficulty = $('#difficulty').value;
  records = {bride:0,groom:0};
  try { const stored = JSON.parse(localStorage.getItem(scoreKey()) || '{}');
    for(const team of ['bride','groom']) if(Number.isFinite(stored[team]) && stored[team]>=0) records[team]=stored[team];
  } catch (_) { $('#storage-note').hidden=false; }
  translate();
});
function updateSoundButtons() {
  for (const id of ['#menu-sound','#game-sound']) {
    $(id).textContent = t(sounds.enabled ? 'soundOn' : 'soundOff');
    $(id).setAttribute('aria-pressed', String(sounds.enabled));
  }
}
async function toggleSound() {
  const desired = !sounds.enabled;
  try { localStorage.setItem(soundPreferenceKey,desired?'on':'off'); } catch (_) { /* Keep the choice for this visit. */ }
  const enabled = await sounds.enable(desired);
  updateSoundButtons();
  if (desired && !enabled) toast('soundUnavailable');
  else if (enabled) sounds.play('pickup');
}
$('#menu-sound').addEventListener('click', toggleSound);
$('#game-sound').addEventListener('click', toggleSound);
document.querySelectorAll('[data-lang]').forEach(button => button.addEventListener('click', () => {
  language = button.dataset.lang;
  try { localStorage.setItem('wedding-language', language); } catch (_) { /* Preference is optional. */ }
  translate();
}));
translate();

let toastUntil = 0;
function toast(key, seconds = 1.8) { $('#game-toast').textContent = t(key); toastUntil = app.elapsed + seconds; }
let joystickPointer = null, joystickOrigin = null;
function clearInput() {
  app.keys.clear(); app.input = null;
  if(app.scene?.player)app.scene.player.queuedDirection=null;
  if (joystickPointer !== null && $('#joystick').hasPointerCapture(joystickPointer)) $('#joystick').releasePointerCapture(joystickPointer);
  joystickPointer = null;
  $('#joystick').classList.remove('active'); $('#joystick-knob').style.transform = '';
  if (app.scene?.actors) for (const actor of app.scene.actors) { actor.image.setVelocity(0); actor.dashUntil = app.elapsed; }
}
function desiredDirection() {
  const keys = [...app.keys];
  return app.input || keys[keys.length - 1] || null;
}
const keyMap = { ArrowLeft:'left', KeyA:'left', ArrowRight:'right', KeyD:'right', ArrowUp:'up', KeyW:'up', ArrowDown:'down', KeyS:'down' };
window.addEventListener('keydown', event => {
  if (app.phase !== 'running') return;
  if (keyMap[event.code]) { event.preventDefault(); app.keys.delete(keyMap[event.code]); app.keys.add(keyMap[event.code]); app.scene.player.queuedDirection=keyMap[event.code]; }
  if (event.code === 'Space') { event.preventDefault(); if (!event.repeat) app.scene?.dash(); }
  if (event.code === 'KeyE') { event.preventDefault(); if (!event.repeat) { if(app.team==='groom')app.scene?.placeTrap();else app.scene?.attack(app.scene.player); } }
  if (event.code === 'Escape' || event.code === 'KeyP') { event.preventDefault(); pauseRound(); }
});
window.addEventListener('keyup', event => { if (keyMap[event.code]) app.keys.delete(keyMap[event.code]); });
const joystick = $('#joystick');
function steerJoystick(event) {
  const dx = event.clientX - joystickOrigin.x, dy = event.clientY - joystickOrigin.y;
  const length = Math.hypot(dx,dy), max = joystick.clientWidth * .29, scale = length > max ? max / length : 1;
  $('#joystick-knob').style.transform = `translate(${dx * scale}px,${dy * scale}px)`;
  app.input = length < 4 ? null : Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
  if(app.input)app.scene.player.queuedDirection=app.input;
}
joystick.addEventListener('pointerdown', event => {
  if (app.phase !== 'running' || joystickPointer !== null) return;
  event.preventDefault(); joystickPointer = event.pointerId;
  const bounds = joystick.getBoundingClientRect();
  joystickOrigin = { x:bounds.left + bounds.width / 2, y:bounds.top + bounds.height / 2 };
  joystick.setPointerCapture(event.pointerId); joystick.classList.add('active');
  steerJoystick(event);
});
joystick.addEventListener('pointermove', event => {
  if (event.pointerId !== joystickPointer || app.phase !== 'running') return;
  event.preventDefault(); steerJoystick(event);
});
for (const eventName of ['pointerup','pointercancel','lostpointercapture']) joystick.addEventListener(eventName, event => {
  if (event.pointerId !== joystickPointer) return;
  joystickPointer = null; app.input = null; joystick.classList.remove('active'); $('#joystick-knob').style.transform = '';
});
for (const [id,action] of [['#trap', () => app.scene?.placeTrap()], ['#dash', () => app.scene?.dash()], ['#stun', () => app.scene?.attack(app.scene.player)]]) {
  $(id).addEventListener('pointerdown', event => { if (app.phase === 'running') { event.preventDefault(); action(); } });
  $(id).addEventListener('click', event => { if (event.detail === 0 && app.phase === 'running') action(); });
}
const portrait = () => window.innerHeight > window.innerWidth;
function showPause() {
  $('#pause-title').textContent = t('pauseTitle');
  $('#pause-description').textContent = t('pauseDescription');
  $('#resume').hidden = false;
  if (!$('#pause-dialog').open) $('#pause-dialog').showModal();
}
export function pauseRound() {
  if (app.phase !== 'running' && app.phase !== 'paused') return;
  app.phase = 'paused'; clearInput(); app.scene?.physics.world.pause(); sounds.suspend(); showPause();
}
export function resumeRound() {
  if (app.phase !== 'paused' || document.hidden) return;
  $('#pause-dialog').close(); clearInput(); app.phase = 'running';
  if (app.scene) app.scene.lastTick = performance.now();
  if (!app.scene?.introRemaining) app.scene?.physics.world.resume();
  sounds.resume();
  $('#board canvas')?.focus({ preventScroll:true });
}
$('#pause').addEventListener('click', pauseRound);
$('#resume').addEventListener('click', resumeRound);
$('#pause-dialog').addEventListener('cancel', event => { event.preventDefault(); resumeRound(); });
window.addEventListener('blur', () => { if (app.phase === 'running') pauseRound(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) pauseRound(); });
window.addEventListener('resize', clearInput);
$('#fullscreen').addEventListener('click', async () => {
  try { if (document.fullscreenElement) await document.exitFullscreen(); else await document.documentElement.requestFullscreen(); }
  catch (_) { /* Landscape layout works without fullscreen permission. */ }
});
if (!document.documentElement.requestFullscreen) $('#fullscreen').hidden = true;
function chooseTeams() {
  app.phase = 'menu'; clearInput(); sounds.suspend();
  $('#pause-dialog').close(); $('#result-dialog').close();
  if (app.game) { app.game.destroy(true); app.game = null; app.scene = null; }
  configureArena(portrait());
  $('#board').replaceChildren(); $('#play-screen').hidden = true; $('#menu-screen').hidden = false; document.body.classList.remove('playing');
  translate(); document.querySelector(`[data-team="${app.team || 'bride'}"]`).focus();
}
$('#pause-teams').addEventListener('click', chooseTeams);
$('#result-teams').addEventListener('click', chooseTeams);
$('#result-dialog').addEventListener('cancel', event => { event.preventDefault(); chooseTeams(); });
$('#again').addEventListener('click', () => startRound(app.team));
document.querySelectorAll('[data-team]').forEach(button => button.addEventListener('click', () => startRound(button.dataset.team)));

export function finishRound() {
  if (app.phase !== 'running') return;
  const owner = app.scene.shoes.owner;
  const winner = roundWinner(owner?.team);
  const won = winner === app.team;
  const score = roundScore(app.stats, won);
  app.phase = 'ended'; app.result = { winner, score, won };
  clearInput(); app.scene.physics.world.pause();
  records[app.team] = Math.max(records[app.team], score);
  try { localStorage.setItem(scoreKey(), JSON.stringify(records)); } catch (_) { $('#storage-note').hidden = false; }
  $('#result-title').textContent = t(winner === 'draw' ? 'drawTitle' : (won ? 'win' : 'lose') + (app.team === 'bride' ? 'Bride' : 'Groom'));
  $('#result-kicker').textContent = t(winner === 'draw' ? 'draw' : won ? 'win' : 'lose');
  $('#result-description').textContent = t(winner === 'draw' ? 'drawDescription' : won ? 'winDescription' : 'loseDescription');
  $('#score').textContent = score;
  $('#personal-best').textContent = `${t('best')} · ${t(difficulty)}: ${records[app.team]}`;
  $('#result-dialog').showModal(); sounds.play(won ? 'win' : 'lose');
  sounds.speak(winner==='draw'?'draw':won?'win':'lose',app.team);
}

export function startRound(team) {
  if (!window.Phaser || !['bride','groom'].includes(team)) { $('#load-error').hidden = false; return; }
  if (app.phase === 'loading') return;
  $('#result-dialog').close(); $('#pause-dialog').close();
  if (app.game) { app.game.destroy(true); app.game = null; }
  configureArena(portrait());
  $('#board').replaceChildren();
  app.phase = 'loading'; app.team = team; app.elapsed = 0; app.remaining = ROUND_SECONDS; app.result = null;
  app.stats = { ghosts:0, controlSeconds:0, steals:0, stuns:0, catches:0 };
  app.scene = null; clearInput(); $('#game-toast').textContent = ''; $('#timer').textContent = '1:00';
  $('#menu-screen').hidden = true; $('#play-screen').hidden = false; $('#loading').hidden = false; document.body.classList.add('playing');
  $('#team-label').textContent = `${t(team === 'bride' ? 'teamBride' : 'teamGroom')} · ${t(difficulty)}`;
  $('#stun').hidden=team!=='bride';$('#trap').hidden=team!=='groom';
  $('#mission').textContent = t(team === 'bride' ? 'brideShort' : 'groomShort');
  if(sounds.enabled)void sounds.enable(true).then(updateSoundButtons);
  app.game = new Phaser.Game({
    type:Phaser.AUTO, parent:'board', width:WIDTH*RENDER_SCALE, height:HEIGHT*RENDER_SCALE, backgroundColor:'#f0deb9',
    scale:{ mode:Phaser.Scale.FIT, autoCenter:Phaser.Scale.CENTER_BOTH },
    render:{ antialias:true, roundPixels:false },
    physics:{ default:'arcade', arcade:{ gravity:{x:0,y:0}, fps:60, fixedStep:true, debug:false } },
    scene:Courtyard, audio:{ noAudio:true }, banner:false,
  });
}

class Courtyard extends (window.Phaser?.Scene || class {}) {
  constructor() { super('courtyard'); }
  preload() {
    for (const role of ['bride','guard','groom']) this.load.svg(role, `assets/${role}-walk.svg`, { width:256*ART_SCALE, height:64*ART_SCALE });
    this.load.svg('shoes','assets/shoes.svg',{width:192,height:192});
    this.load.svg('ghost','assets/ghost.svg',{width:192,height:192});
    this.load.svg('planter','assets/planter.svg',{width:192,height:192});
    this.load.on('loaderror', () => { this.loadFailed = true; });
  }
  create() {
    if (this.loadFailed) { chooseTeams(); $('#load-error').hidden = false; return; }
    app.scene = this;
    this.introRemaining=1.2;
    this.settings = DIFFICULTIES[difficulty]; this.traps = []; this.trapReadyAt = 0; this.dashRefills = [];
    this.cameras.main.setZoom(RENDER_SCALE).centerOn(WIDTH/2,HEIGHT/2);
    this.physics.world.setBounds(0,0,WIDTH,HEIGHT);
    for (const role of ['bride','guard','groom']) {
      const texture = this.textures.get(role);
      for (let frame = 0; frame < 4; frame++) texture.add(frame, 0, frame * 64*ART_SCALE, 0, 64*ART_SCALE, 64*ART_SCALE);
      this.anims.create({key:`${role}-walk`,frames:[0,1,2,3].map(frame=>({key:role,frame})),frameRate:9,repeat:-1});
    }
    this.drawCourtyard();
    this.actors = [];
    this.brideBodies=this.physics.add.group();this.groomBodies=this.physics.add.group();
    this.groom = this.makeActor('groomName','groom','groom',SPAWNS.groom,this.settings.groomSpeed);
    this.player = this.makeActor('you',app.team,app.team==='bride'?'bride':'guard',[1,MAP.length-2],120);
    const spawns=app.team==='bride'?[SPAWNS.chaser,SPAWNS.interceptor,SPAWNS.rival,arenaCell([5,5]),arenaCell([17,7])]:[SPAWNS.bride,SPAWNS.rival,SPAWNS.interceptor,SPAWNS.chaser,arenaCell([5,5])];
    this.cores=[...spawns,arenaCell([3,1]),arenaCell([5,3])].filter(point=>!sameCell(point,cell(this.player))).slice(0,this.settings.cores).map((spawn,i)=>{
      const core=this.makeActor(i===0?'chaser':i===1?'interceptor':`core-${i}`,app.team==='bride'?'groom':'bride',app.team==='bride'?'guard':'bride',spawn,this.settings.speed);
      core.core=true;core.nextSpawnAt=5;return core;
    });
    this.ghostSerial=0;
    this.player.label.setText(t('you')).setColor('#1c354a');
    this.player.image.setDepth(12);
    this.shoes = { owner:this.groom, x:this.groom.x, y:this.groom.y, blockedUntil:0, lastDropper:null };
    this.shoeImage = this.add.image(this.groom.x,this.groom.y,'shoes').setDisplaySize(26,26).setDepth(20);
    this.hudAt = 0; this.lastTick = performance.now();
    this.physics.add.overlap(this.brideBodies,this.groomBodies,(a,b)=>this.contact(a.actor,b.actor));
    $('#loading').hidden = true; app.phase = 'running';
    this.game.canvas.setAttribute('tabindex','0');
    this.game.canvas.setAttribute('aria-label',t(app.team === 'bride' ? 'brideMission':'groomMission'));
    this.game.canvas.focus({preventScroll:true});
    $('.game-layout').classList.add('is-introducing');
    this.physics.world.pause();
    this.startOutline=this.add.circle(this.player.x,this.player.y,34).setStrokeStyle(4,0xfff8d9).setDepth(40);
    this.player.label.setFontSize(20).setDepth(41);
    this.refreshHUD();
    if (document.hidden) pauseRound();
  }
  drawCourtyard() {
    const g = this.add.graphics().setDepth(0);
    g.fillStyle(0xefdeb9).fillRect(0,0,WIDTH,HEIGHT);
    this.walls = this.physics.add.staticGroup();
    for (let y=0;y<MAP.length;y++) for(let x=0;x<MAP[y].length;x++) {
      const px=x*TILE,py=y*TILE;
      if (MAP[y][x]==='#') {
        const wall=this.add.zone(px+TILE/2,py+TILE/2,TILE,TILE);
        this.physics.add.existing(wall,true);this.walls.add(wall);
        const edge = x===0||y===0||x===MAP[0].length-1||y===MAP.length-1;
        g.fillStyle(edge?0xb47156:0x4b6959).fillRoundedRect(px+1,py+1,TILE-2,TILE-2,edge?2:7);
        g.lineStyle(1,edge?0xd6a174:0x6f8970).strokeRoundedRect(px+4,py+4,TILE-8,TILE-8,5);
        if (!edge && (x+y)%7===0) this.add.image(px+20,py+19,'planter').setDisplaySize(34,34).setDepth(1);
        if (!edge && (x+y)%3===0) {
          for(let n=0;n<3;n++) g.fillStyle(n===1?0xe4a52c:0xc87729).fillCircle(px+10+n*10,py+12+(n%2)*7,4);
        }
        if (edge && y===0 && x%2) { g.fillStyle(0xf0bd4b).fillCircle(px+20,py+23,4); g.lineStyle(1,0xe4bf75).lineBetween(px+1,py+15,px+39,py+15); }
      } else {
        g.lineStyle(1,0xd8caa7,.7).strokeRect(px,py,TILE,TILE);
        if((x+y)%2===0) {g.fillStyle(0xd6bf92,.65);g.fillTriangle(px+20,py+16,px+24,py+20,px+20,py+24);g.fillTriangle(px+20,py+16,px+16,py+20,px+20,py+24);}
      }
    }
    for(const [spot,color] of [[SPAWNS.bride,0xba5861],[SPAWNS.groom,0x48748a]]) {
      const p=center(spot);g.fillStyle(color,.45).fillRoundedRect(p.x-16,p.y-16,32,32,3);g.lineStyle(1,0xf9e5ae).strokeRect(p.x-12,p.y-12,24,24);
    }
    // Rangoli at an open crossroads; decorative and never a collision obstacle.
    const r=center(arenaCell([10,7]));
    for(let i=0;i<8;i++){const a=i*Math.PI/4;g.fillStyle(i%2?0xb76256:0xdba638,.6).fillCircle(r.x+Math.cos(a)*12,r.y+Math.sin(a)*12,4);}
    g.fillStyle(0xf8e7ba).fillCircle(r.x,r.y,5);
  }
  makeActor(id,team,role,spawn,speed) {
    const point=center(spawn);
    const shadow=this.add.ellipse(point.x,point.y+14,25,10,0x27384a,.16).setDepth(2);
    const ring=this.add.circle(point.x,point.y,18).setStrokeStyle(2,team==='bride'?0xbe535c:0x335f82,.4).setDepth(3);
    const image=this.physics.add.sprite(point.x,point.y,role,role==='ghost'?undefined:0).setDisplaySize(48,48).setDepth(10);
    (team==='bride'?this.brideBodies:this.groomBodies).add(image);
    image.body.setCircle(13*ART_SCALE,19*ART_SCALE,19*ART_SCALE);image.setCollideWorldBounds(true);image.body.setMaxVelocity(300,300);
    const label=this.add.text(point.x,point.y-29,role==='groom'?t('groomName'):'',{fontFamily:'Arial',resolution:RENDER_SCALE,fontSize:'14px',fontStyle:'bold',color:'#243c53',stroke:'#f9edd5',strokeThickness:3}).setOrigin(.5).setDepth(30);
    const stars=this.add.text(point.x,point.y-33,'✦',{resolution:RENDER_SCALE,fontSize:'23px',color:'#ae463d',stroke:'#fff0c4',strokeThickness:2}).setOrigin(.5).setDepth(31).setVisible(false);
    const halo=this.add.circle(point.x,point.y,27).setStrokeStyle(2,0xbe4d50).setVisible(false).setDepth(4);
    const actor={id,team,role,spawn:[...spawn],speed,image,shadow,ring,label,stars,halo,stunUntil:0,immuneUntil:0,dashUntil:0,dashReadyAt:0,stunReadyAt:0,windup:null,dashWarningUntil:0,direction:'right',next:null,goal:[...spawn],thinkAt:0,patrol:0,get x(){return image.x},get y(){return image.y}};
    image.actor=actor;this.actors.push(actor);actor.wallCollider=this.physics.add.collider(image,this.walls);
    return actor;
  }
  dash() {
    if(this.introRemaining>0)return;
    const p=this.player;
    if(app.phase!=='running'||app.elapsed<p.stunUntil)return;
    this.dashRefills=this.dashRefills.filter(time=>time>app.elapsed);
    if(this.dashRefills.length>=3)return;
    this.dashRefills.push(app.elapsed+4);
    p.dashUntil=Math.max(app.elapsed,p.dashUntil)+.45;
    sounds.play('dash');sounds.speak('dash',app.team);this.flash(p.x,p.y,0xe4ac37);
  }
  spawnGhost(core) {
    const ghost=this.makeActor(`ghost-${++this.ghostSerial}`,core.team,'ghost',nearestOpen(cell(core)),this.settings.speed-8);
    ghost.ghost=true;ghost.bornAt=app.elapsed;ghost.expiresAt=app.elapsed+14;
    ghost.image.setTint(core.team==='bride'?0xf2a7bc:0x92c7ed);
    ghost.label.setText('');return ghost;
  }
  removeGhost(ghost,cleared=false) {
    if(!ghost.ghost || ghost.removed)return;
    ghost.removed=true;
    if(cleared){this.flash(ghost.x,ghost.y,0xf2c45f);sounds.play('pop');app.stats.ghosts++;}
    ghost.wallCollider.destroy();
    for(const object of [ghost.image,ghost.shadow,ghost.ring,ghost.label,ghost.stars,ghost.halo])object.destroy();
    this.actors=this.actors.filter(a=>a!==ghost);
  }
  updateWaves() {
    for(const ghost of [...this.actors])if(ghost.ghost&&app.elapsed>=ghost.expiresAt)this.removeGhost(ghost);
    for(const core of this.cores)if(app.elapsed>=core.nextSpawnAt && app.remaining>0){
      core.nextSpawnAt+=5;this.spawnGhost(core);
    }
  }
  dropShoes(actor) {
    if(this.shoes.owner!==actor)return;
    Object.assign(this.shoes,{x:actor.x,y:actor.y,owner:null,blockedUntil:app.elapsed+.35,lastDropper:actor.id});
  }
  retreatGoal(actor) {
    const here=cell(actor);
    const candidates=Object.values(DIRECTIONS).map(([dx,dy])=>nearestOpen([here[0]+dx*3,here[1]+dy*3]))
      .filter(goal=>!sameCell(goal,here)&&findPath(here,goal).length>1);
    const peers=this.actors.filter(a=>a!==actor&&a.retreatUntil>app.elapsed&&a.retreatGoal);
    const score=goal=>distance(center(goal),this.player)+Math.min(160,...peers.map(a=>distance(center(goal),center(a.retreatGoal))))*.4;
    return candidates.sort((a,b)=>score(b)-score(a))[0]||escapeGoal(actor,[this.player]);
  }
  scatterFromPlayer() {
    for(const actor of this.actors) {
      if(actor===this.player||actor===this.groom||actor.team===this.player.team||distance(actor,this.player)>150)continue;
      actor.retreatUntil=app.elapsed+2.5;actor.retreatGoal=this.retreatGoal(actor);
      actor.thinkAt=0;actor.windup=null;actor.dashWarningUntil=0;actor.dashUntil=0;
    }
  }
  ghostContact(ghost,other) {
    if(other!==this.player||app.elapsed<ghost.bornAt+.45)return;
    if(app.elapsed<other.dashUntil && app.elapsed>=other.stunUntil){this.removeGhost(ghost,true);return;}
    if(app.elapsed<ghost.stunUntil)return;
    if(applyStun(other,app.elapsed,.8)) {
      this.dropShoes(other);app.stats.catches++;clearInput();this.scatterFromPlayer();toast('hitToast');sounds.play('catch');
    }
  }
  placeTrap() {
    if(this.introRemaining>0)return;
    const p=this.player;
    if(app.team!=='groom'||app.phase!=='running'||app.elapsed<this.trapReadyAt||app.elapsed<p.stunUntil||p.windup)return;
    const point=center(cell(p));
    const art=this.add.graphics().setDepth(5);
    art.lineStyle(2,0xe7ad3f).strokeCircle(point.x,point.y,15);
    for(let i=0;i<8;i++) {const a=i*Math.PI/4;art.fillStyle(i%2?0xe8ab32:0xc86630).fillCircle(point.x+Math.cos(a)*12,point.y+Math.sin(a)*12,3);}
    art.setAlpha(.4);
    this.traps.push({...point,team:p.team,armedAt:app.elapsed+.5,expires:app.elapsed+8,art});
    this.trapReadyAt=app.elapsed+6; sounds.play('trap');sounds.speak('stun',app.team);toast('trapToast');
  }
  updateTraps() {
    this.traps=this.traps.filter(trap=>{
      if(app.elapsed>=trap.expires){trap.art.destroy();return false;}
      if(app.elapsed<trap.armedAt)return true;
      trap.art.setAlpha(1);
      const enemy=this.actors.find(a=>a.team!==trap.team && distance(a,trap)<23 && clearLine(a,trap) && app.elapsed>=a.immuneUntil);
      if(enemy?.ghost) {this.removeGhost(enemy,true);trap.art.destroy();return false;}
      if(enemy && applyStun(enemy,app.elapsed,1.5)) {
        enemy.dashUntil=0;enemy.dashWarningUntil=0;app.stats.stuns++;
        this.recoverShoesFrom(enemy);
        this.flash(trap.x,trap.y,0xe8ab32);sounds.play('stun');trap.art.destroy();return false;
      }
      return true;
    });
  }
  attack(actor) {
    if(this.introRemaining>0)return;
    if(!actor||(actor===this.player&&app.team!=='bride')||actor===this.groom||actor.ghost||app.phase!=='running'||app.elapsed<actor.stunUntil||app.elapsed<actor.stunReadyAt||actor.windup)return;
    actor.windup={ends:app.elapsed+(actor === this.player ? .15 : this.settings.windup)};actor.stunReadyAt=app.elapsed+(actor===this.player?4.5:5.5);
  }
  resolveAttack(actor) {
    let hits=0;
    for(const target of [...this.actors]) {
      if(target.team===actor.team||distance(actor,target)>58||!clearLine(actor,target))continue;
      if(target.ghost&&actor===this.player){this.removeGhost(target,true);hits++;continue;}
      if(applyStun(target,app.elapsed,actor===this.player?1.35:1.1)) {hits++;if(actor===this.player)app.stats.stuns++;if(target===this.player){toast('stunToast');this.scatterFromPlayer();}}
    }
    this.flash(actor.x,actor.y,hits?0xbd4c52:0xc0a275,58);
    if(hits){sounds.play('stun');if(actor===this.player)sounds.speak('stun',app.team);}else if(actor===this.player)toast('missToast',1.2);
    actor.windup=null;
  }
  flash(x,y,color,radius=25) {
    if(reducedMotion.matches)return;
    const ring=this.add.circle(x,y,10).setStrokeStyle(2,color).setDepth(24);
    this.tweens.add({targets:ring,radius,alpha:0,duration:250,onComplete:()=>ring.destroy()});
  }
  takeShoes(actor) {
    this.shoes.owner=actor;this.shoes.lastDropper=null;
    if(actor===this.player)app.stats.steals++;
    toast(actor.team==='bride'?'stolenToast':'recoveredToast');sounds.play('pickup');
  }
  recoverShoesFrom(carrier) {
    if(app.team!=='groom'||carrier.team!=='bride'||carrier.ghost||this.shoes.owner!==carrier)return;
    app.stats.steals++;this.takeShoes(this.groom);
  }
  contact(bride,defender) {
    if(app.phase!=='running'||bride.removed||defender.removed)return;
    if(bride.ghost||defender.ghost){this.ghostContact(bride.ghost?bride:defender,bride.ghost?defender:bride);return;}
    if(bride.team!=='bride') [bride,defender]=[defender,bride];
    // Arjun is helpless: he never tags, stuns, resets, or recovers from an opponent.
    if(defender===this.groom) {
      if((app.elapsed<defender.stunUntil || (bride===this.player&&app.elapsed<bride.dashUntil)) && app.elapsed>=bride.stunUntil && this.shoes.owner===defender)this.takeShoes(bride);
      return;
    }
    if(defender===this.player && app.elapsed<defender.dashUntil && app.elapsed>=defender.stunUntil) {
      this.recoverShoesFrom(bride);return;
    }
    if(app.elapsed<bride.stunUntil) {
      if(app.elapsed>=defender.stunUntil && this.shoes.owner===bride)this.takeShoes(defender);
      return;
    }
    if(app.elapsed<defender.stunUntil) {
      if(this.shoes.owner===defender)this.takeShoes(bride);
      return;
    }
    // Permanent cores cannot be removed or sent back to spawn, even by a dash.
    if(bride.core)return;
    if(bride===this.player && applyStun(bride,app.elapsed,.8)) {
      this.dropShoes(bride);app.stats.catches++;clearInput();this.scatterFromPlayer();toast('catchToast');sounds.play('catch');
    }
  }
  movePlayer(dt) {
    const p=this.player;
    if(app.elapsed<p.stunUntil||p.windup){p.image.setVelocity(0);return;}
    const speed=app.elapsed<p.dashUntil?240:p.speed;
    const currentCell=cell(p);
    if(p.image.body.blocked[p.direction] && walkable(...currentCell)) {
      const mid=center(currentCell);p.image.body.reset(mid.x,mid.y);p.next=null;
    }
    // Finish this tile segment before any turn, including a reversal or a dash.
    if(p.next && reachedWaypoint(p,p.next,speed*dt)) {
      p.image.body.reset(p.next.x,p.next.y);p.next=null;
    }
    if(!p.next) {
      const here=cell(p),mid=center(here);
      if(distance(p,mid)>.5) {
        const [dx,dy]=DIRECTIONS[p.direction];
        const ahead=(p.x-mid.x)*dx+(p.y-mid.y)*dy;
        p.next=ahead>0?center([here[0]+dx,here[1]+dy]):mid;
      } else {
        p.image.body.reset(mid.x,mid.y);
        const turn=p.queuedDirection;
        if(turn) {
          const [tx,ty]=DIRECTIONS[turn];
          if(walkable(here[0]+tx,here[1]+ty)){p.direction=turn;p.queuedDirection=null;}
        }
        const [dx,dy]=DIRECTIONS[p.direction];
        if(walkable(here[0]+dx,here[1]+dy))p.next=center([here[0]+dx,here[1]+dy]);
      }
    }
    if(!p.next){p.image.setVelocity(0);return;}
    const [dx,dy]=DIRECTIONS[p.direction];p.image.setVelocity(dx*speed,dy*speed);
  }
  chooseGoal(actor) {
    const owner=this.shoes.owner;
    if(actor.retreatUntil>app.elapsed) {
      if(!actor.retreatGoal||sameCell(cell(actor),actor.retreatGoal))actor.retreatGoal=this.retreatGoal(actor);
      return actor.retreatGoal;
    }
    if(actor.ghost)return cell(this.player);
    const enemies=this.actors.filter(a=>!a.ghost && a.team!==actor.team);
    if(actor===this.groom) {
      const nearest=enemies.reduce((best,e)=>distance(actor,e)<distance(actor,best)?e:best,enemies[0]);
      if(nearest && distance(actor,nearest)<220)return escapeGoal(actor,enemies);
      const spots=[[11,7],[13,3],[17,7],[11,11]].map(arenaCell);
      if(sameCell(cell(actor),actor.goal))actor.patrol=(actor.patrol+1)%spots.length;
      return spots[actor.patrol];
    }
    if(owner===actor && actor.team==='bride')return escapeGoal(actor,enemies);
    if(!owner)return nearestOpen(cell(this.shoes));
    if(actor.team==='bride') {
      if(owner.team==='groom')return cell(owner);
      return cell(this.groom);
    }
    if(owner.team==='bride') {
      if(actor.id==='interceptor'&&distance(actor,owner)>110) {
        const [dx,dy]=DIRECTIONS[owner.direction],pos=cell(owner);
        return nearestOpen([pos[0]+dx*3,pos[1]+dy*3]);
      }
      return cell(owner);
    }
    if(owner===actor)return cell(this.groom);
    const nearest=enemies.reduce((best,e)=>distance(actor,e)<distance(actor,best)?e:best,enemies[0]);
    return distance(actor,nearest)<200?cell(nearest):nearestOpen([cell(this.groom)[0]+(actor.id==='chaser'?2:-2),cell(this.groom)[1]]);
  }
  moveAI(actor,dt) {
    if(app.elapsed<actor.stunUntil||actor.windup){actor.dashWarningUntil=0;actor.dashUntil=0;actor.image.setVelocity(0);return;}
    if(actor.core && actor.team==='bride' && !(actor.retreatUntil>app.elapsed)) {
      const target=this.shoes.owner?.team==='groom'?this.shoes.owner:this.groom;
      if(target.team!==actor.team&&distance(actor,target)<54&&clearLine(actor,target)&&app.elapsed>=actor.stunReadyAt&&app.elapsed>=target.immuneUntil) {this.attack(actor);actor.image.setVelocity(0);return;}
    }
    if(app.elapsed>=actor.thinkAt) {actor.goal=this.chooseGoal(actor);actor.thinkAt=app.elapsed+this.settings.reaction;}
    const threat = this.actors.filter(a=>a.team!==actor.team).sort((a,b)=>distance(actor,a)-distance(actor,b))[0];
    if(actor.dashWarningUntil && app.elapsed>=actor.dashWarningUntil) {
      actor.dashWarningUntil=0; actor.dashUntil=app.elapsed+.23;
    }
    if(actor.core && !(actor.retreatUntil>app.elapsed) && !actor.dashWarningUntil && canDashAt(actor,threat,app.elapsed)) {
      actor.dashWarningUntil=app.elapsed+.35;
      actor.dashReadyAt=app.elapsed+this.settings.dashCooldown;
    }
    const speed = app.elapsed<actor.dashUntil ? this.settings.dashSpeed : actor.speed;
    if(actor.next&&reachedWaypoint(actor,actor.next,speed*dt)) {actor.image.body.reset(actor.next.x,actor.next.y);actor.next=null;}
    if(!actor.next) {
      const here=cell(actor),mid=center(here);
      if(distance(actor,mid)>1)actor.next=mid;
      else {const path=findPath(here,actor.goal);if(path.length>1)actor.next=center(path[1]);}
    }
    if(!actor.next){actor.image.setVelocity(0);return;}
    const dx=actor.next.x-actor.x,dy=actor.next.y-actor.y;
    if(Math.abs(dx)>Math.abs(dy)){actor.direction=dx>0?'right':'left';actor.image.setVelocity(Math.sign(dx)*speed,0);}
    else{actor.direction=dy>0?'down':'up';actor.image.setVelocity(0,Math.sign(dy)*speed);}
  }
  update(_time,delta) {
    if(app.phase!=='running')return;
    const now=performance.now(), activeDelta=(now-this.lastTick)/1000;this.lastTick=now;
    if(activeDelta>1){pauseRound();return;}
    if(this.introRemaining>0) {
      this.introRemaining=Math.max(0,this.introRemaining-activeDelta);
      if(!reducedMotion.matches)this.startOutline.setScale(.6+.4*this.introRemaining/1.2);
      if(this.introRemaining===0){$('.game-layout').classList.remove('is-introducing');this.startOutline.destroy();this.player.label.setFontSize(14).setDepth(30);this.physics.world.resume();sounds.play('start');}
      return;
    }
    const dt=Math.min(delta/1000,.1);app.elapsed+=activeDelta;app.remaining=Math.max(0,ROUND_SECONDS-app.elapsed);
    for(const actor of this.actors)if(actor.windup&&app.elapsed>=actor.windup.ends)this.resolveAttack(actor);
    this.updateWaves();
    this.updateTraps();
    this.movePlayer(dt);
    for(const actor of this.actors)if(actor!==this.player)this.moveAI(actor,dt);
    if(!this.shoes.owner && app.elapsed>=this.shoes.blockedUntil) {
      const available=this.actors.filter(a=>!a.ghost&&app.elapsed>=a.stunUntil&&distance(a,this.shoes)<24&&!(a.id===this.shoes.lastDropper&&app.elapsed<this.shoes.blockedUntil+1));
      if(available.length)this.takeShoes(available.sort((a,b)=>distance(a,this.shoes)-distance(b,this.shoes))[0]);
    }
    // A recovering guard carries the shoes back; handing them to Arjun is automatic.
    if(this.shoes.owner?.team==='groom'&&this.shoes.owner!==this.groom&&distance(this.shoes.owner,this.groom)<28&&app.elapsed>=this.groom.stunUntil)this.shoes.owner=this.groom;
    if(this.shoes.owner?.team===app.team)app.stats.controlSeconds+=activeDelta;
    for(const actor of this.actors) {
      const moving=actor.image.body.speed>5,stunned=app.elapsed<actor.stunUntil;
      if(actor.ghost) { actor.image.setAlpha(stunned?.35:.7); }
      else if(moving&&!stunned&&!reducedMotion.matches)actor.image.play(`${actor.role}-walk`,true);
      else{actor.image.anims.stop();actor.image.setFrame(0);}
      actor.image.setFlipX(actor.direction==='left');
      actor.shadow.setPosition(actor.x,actor.y+14);actor.ring.setPosition(actor.x,actor.y);
      actor.ring.setStrokeStyle(actor===this.player?3:1,actor===this.player?0xf9f4d6:actor.team==='bride'?0xb44854:0x295578,actor===this.player?1:.4);
      if(!actor.ghost)actor.image.setAlpha(stunned ? .65 : 1);
      actor.stars.setPosition(actor.x,actor.y-32).setVisible(stunned);
      if(!reducedMotion.matches)actor.stars.setRotation(app.elapsed*2);
      actor.halo.setPosition(actor.x,actor.y).setVisible(Boolean(actor.windup)||actor.dashWarningUntil>app.elapsed||(!stunned&&app.elapsed<actor.immuneUntil));
      actor.halo.setStrokeStyle(2,actor.windup?0xb44854:actor.dashWarningUntil>app.elapsed?0xeeb63e:0x7a9dcd,.9);
      actor.label.setPosition(actor.x,actor.y-28).setVisible(!stunned);
    }
    if(this.shoes.owner){this.shoes.x=this.shoes.owner.x;this.shoes.y=this.shoes.owner.y;this.shoeImage.setPosition(this.shoes.x+15,this.shoes.y-16).setDisplaySize(24,24);}
    else this.shoeImage.setPosition(this.shoes.x,this.shoes.y).setDisplaySize(31,31);
    if(app.elapsed>toastUntil)$('#game-toast').textContent='';
    if(app.elapsed>=this.hudAt){this.refreshHUD();this.hudAt=app.elapsed+.08;}
    if(app.remaining<=0){this.refreshHUD();finishRound();}
  }
  refreshHUD() {
    const seconds=Math.ceil(app.remaining);$('#timer').textContent=`${Math.floor(seconds/60)}:${String(seconds%60).padStart(2,'0')}`;
    $('.clock').classList.toggle('urgent',seconds<=10);
    $('#wave-status').textContent=`${t('cores')}: ${this.cores.length} · ${t('ghosts')}: ${this.actors.filter(a=>a.ghost).length}`;
    const status=t(!this.shoes.owner?'loose':this.shoes.owner.team==='bride'?'stolen':'safe');
    if($('#shoe-status').textContent!==status)$('#shoe-status').textContent=status;
    this.dashRefills=this.dashRefills.filter(time=>time>app.elapsed);
    const charges=3-this.dashRefills.length;
    const refill=this.dashRefills.length?Math.max(0,this.dashRefills[0]-app.elapsed):0;
    $('#dash-cooldown').textContent=`${charges}/3${refill>0?` · ${refill.toFixed(1)}s`:''}`;
    $('#dash').setAttribute('aria-disabled',String(charges===0||app.elapsed<this.player.stunUntil));
    $('#dash').style.setProperty('--charge',`${charges>0?100:(1-refill/4)*100}%`);
    for(const [id,readyAt,total] of [['trap',this.trapReadyAt,6],['stun',this.player.stunReadyAt,4.5]]) {
      const left=Math.max(0,readyAt-app.elapsed);$(`#${id}-cooldown`).textContent=left>0?`${left.toFixed(1)}s`:t('ready');
      $(`#${id}`).setAttribute('aria-disabled',String(left>0||app.elapsed<this.player.stunUntil));
      $(`#${id}`).style.setProperty('--charge',`${(1-left/total)*100}%`);
    }
  }
}
if(!window.Phaser){$('#load-error').hidden=false;document.querySelectorAll('[data-team]').forEach(button=>button.disabled=true);}
