import test from 'node:test';
import assert from 'node:assert/strict';
import {ChoriSounds} from '../game/chori-audio.mjs';
function setup(){
 const audio=new ChoriSounds(),sources=[];
 audio.context={state:'running',currentTime:10,destination:{},createGain:()=>({gain:{value:0},connect(){},disconnect(){}}),createBufferSource:()=>{
  const s={connect(){},disconnect(){},start(){this.started=true},stop(){this.stopped=true;this.onended?.()}};sources.push(s);return s;
 }};
 for(const name of ['grow','flower','hurt','win','lose'])audio.voices.set(name,{});
 return {audio,sources};
}
test('every shot repeats recorded pew independently of dialogue and stops on reset',()=>{
 const {audio,sources}=setup();const pew={};audio.voices.set('pew',pew);
 audio.speak('grow');const dialogue=audio.voiceSource;
 for(let i=0;i<6;i++){audio.context.currentTime+=.45;audio.play('shot');}
 assert.equal(sources.length,7);assert.equal(audio.voiceSource,dialogue);
 assert.ok(sources.slice(1).every(s=>s.buffer===pew&&s.started));
 assert.equal(audio.effects.size,6);
 audio.stopAll();assert.ok(sources.every(s=>s.stopped));assert.equal(audio.effects.size,0);
 audio.enabled=false;audio.play('shot');assert.equal(sources.length,7);
});
test('shots are not throttled or queued while their recording loads',()=>{
 const {audio,sources}=setup();let fallback=0;audio.tone=()=>fallback++;
 audio.play('shot');assert.equal(fallback,1);assert.equal(sources.length,0);
 audio.voices.set('pew',{});audio.play('shot');audio.play('shot');assert.equal(sources.length,2);
});
test('action lines never overlap or queue; results interrupt and mute blocks playback',()=>{
 const {audio,sources}=setup();audio.speak('grow');audio.context.currentTime+=4;audio.speak('hurt');audio.speak('hurt');
 assert.equal(sources.length,1);assert.ok(sources[0].started);
 audio.speak('win');assert.ok(sources[0].stopped);assert.equal(sources.length,2);
 audio.stopVoice();audio.enabled=false;audio.speak('lose');assert.equal(sources.length,2);
});
test('cooldown drops stale speech, and pause invalidates a loading result',async()=>{
 const {audio,sources}=setup();audio.speak('grow');sources[0].onended();audio.context.currentTime+=1;audio.speak('hurt');assert.equal(sources.length,1);
 audio.context.currentTime+=3;audio.speak('flower');assert.equal(sources.length,2);
 audio.stopVoice();audio.voices.delete('win');let resolve;
 audio.loadVoices=()=>new Promise(r=>resolve=r);audio.speak('win');audio.stopVoice();audio.voices.set('win',{});resolve();await Promise.resolve();assert.equal(sources.length,2);
});
test('restart cancels every scheduled note, including notes that have not started',()=>{
 const {audio}=setup(),nodes=[];
 const param={setValueAtTime(){},exponentialRampToValueAtTime(){}};
 audio.context.createGain=()=>({gain:{...param},connect(){},disconnect(){}});
 audio.context.createOscillator=()=>{const n={frequency:{...param},connect(){},disconnect(){},start(at){this.at=at},stop(){this.stopped=true}};nodes.push(n);return n};
 audio.play('complete');assert.ok(audio.effects.size>12);assert.ok(nodes.some(n=>n.at>audio.context.currentTime+1));
 for(const n of nodes)n.stopped=false;
 audio.stopAll();assert.equal(audio.effects.size,0);assert.ok(nodes.every(n=>n.stopped));
});

test('each projectile gets a synthesized sweep and mute blocks it', () => {
 const {audio} = setup();
 const tones = [];
 audio.tone = (...args) => tones.push(args);
 audio.play('shot');
 audio.play('shot');
 audio.enabled = false;
 audio.play('shot');
 assert.deepEqual(tones, [[780, .085, 0, 'sine', 290], [780, .085, 0, 'sine', 290]]);
});

test('suspended audio skips cues and reset clears throttling', () => {
 const {audio} = setup();
 let count = 0;
 audio.tone = () => count++;
 audio.context.state = 'suspended';
 audio.play('jump');
 assert.equal(count, 0);
 audio.context.state = 'running';
 audio.play('jump');
 audio.play('jump');
 assert.equal(count, 1);
 audio.stopAll();
 audio.play('jump');
 assert.equal(count, 2);
});
