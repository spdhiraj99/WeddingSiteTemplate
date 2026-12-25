import {WeddingSounds} from './audio.mjs';

// Optional recordings, see assets/voices/README.md
const choriClips = [];

const LINES=['grow','flower','hurt','win','lose'];

// Platformer cues are intentionally separate from the original chase game's dash/stun cues.
export class ChoriSounds extends WeddingSounds {
  constructor(){super();this.voiceEpoch=0;this.effects=new Set();}

  loadVoices(){
    if(this.voiceLoad)return this.voiceLoad;
    this.voiceLoad=Promise.all(choriClips.map(async name=>{
      try{
        const response=await fetch(new URL(`./assets/voices/chori/${name}.m4a`,import.meta.url));
        if(response.ok)this.voices.set(name,await this.context.decodeAudioData(await response.arrayBuffer()));
      }catch{/* Effects remain available; never substitute an unrelated spoken line. */}
    }));
    return this.voiceLoad;
  }

  stopAll(){this.stopVoice();for(const node of this.effects){try{node.stop();}catch{}node.disconnect();}this.effects.clear();this.last.clear();this.lastVoice=-10;}
  suspend(){this.stopAll();this.context?.suspend().catch(()=>{});}
  async enable(value){if(!value)this.stopAll();return super.enable(value);}

  stopVoice(){this.voiceEpoch++;super.stopVoice();}

  pew(){
    const buffer=this.voices.get('pew');
    if(!buffer){this.tone(780,.085,0,'sine',290);return;}
    // Each emitted projectile gets its own source, independent of dialogue cooldowns.
    const source=this.context.createBufferSource(),gain=this.context.createGain();
    source.buffer=buffer;gain.gain.value=this.voiceSource?.3:.6;
    source.connect(gain);gain.connect(this.context.destination);this.effects.add(source);
    source.onended=()=>{this.effects.delete(source);source.disconnect();gain.disconnect();};
    source.start();
  }

  speak(action){
    if(!LINES.includes(action)||!this.enabled||this.context?.state!=='running')return;
    const result=action==='win'||action==='lose';
    const milestone=action==='grow'||action==='flower';
    if(result||milestone)this.stopVoice();
    // No speech queue: actions that have already passed must not talk over later actions.
    if(!result&&!milestone&&(this.voiceSource||this.context.currentTime-this.lastVoice<3))return;
    const buffer=this.voices.get(action);
    if(!buffer){
      // Milestones and results may wait for loading; pause/mute/restart invalidates them.
      if(result||milestone){const epoch=this.voiceEpoch;this.loadVoices().then(()=>{
        if(epoch===this.voiceEpoch&&this.voices.has(action))this.speak(action);
      });}
      return;
    }
    const source=this.context.createBufferSource(),gain=this.context.createGain();
    source.buffer=buffer;gain.gain.value=.85;source.connect(gain);gain.connect(this.context.destination);
    this.lastVoice=this.context.currentTime;this.voiceSource=source;
    source.onended=()=>{source.disconnect();gain.disconnect();if(this.voiceSource===source)this.voiceSource=null;};
    source.start();
  }

  tone(frequency,duration,offset=0,type='sine',endFrequency=frequency){
    const ctx=this.context,at=ctx.currentTime+offset;
    const voice=ctx.createOscillator(),gain=ctx.createGain();voice.type=type;
    voice.frequency.setValueAtTime(frequency,at);
    voice.frequency.exponentialRampToValueAtTime(endFrequency,at+duration);
    // Keep repeated effects soft, and lower them further under a spoken milestone.
    gain.gain.setValueAtTime(.0001,at);
    gain.gain.exponentialRampToValueAtTime(this.voiceSource?.025:.055,at+.006);
    gain.gain.exponentialRampToValueAtTime(.0001,at+duration);
    voice.connect(gain);gain.connect(ctx.destination);this.effects.add(voice);voice.start(at);voice.stop(at+duration+.01);
    voice.onended=()=>{this.effects.delete(voice);voice.disconnect();gain.disconnect();};
  }

  play(name){
    if(!this.enabled||this.context?.state!=='running')return;
    const now=this.context.currentTime;
    if(name!=='shot'&&now-(this.last.get(name)??-10)<.06)return;
    this.last.set(name,now);
    switch(name){
      case 'shot':this.pew();break;
      case 'jump':this.tone(190,.09,0,'sine',290);break;
      case 'stomp':this.dhol();this.dhol(.07,true);break;
      case 'coin':this.tone(1450,.065);this.tone(1930,.045,.02);break;
      case 'grow':this.dhol();this.bells(.08);break;
      case 'flower':this.bells();this.bells(.14);break;
      case 'death':this.tone(440,.12,0,'triangle',300);this.tone(300,.18,.12,'triangle',145);this.tone(145,.15,.3,'sine',70);break;
      case 'hurt':this.tone(175,.13,0,'sine',85);break;
      case 'start':this.dhol();this.dhol(.13,true);this.dhol(.25,true);break;
      case 'win':case 'complete':{const melody=name==='complete'?[523,659,784,880,784,659,784,1047,988,880,784,1047]:[523,659,784,659,880,784,1047];melody.forEach((note,i)=>{this.tone(note,.23,i*.23,'triangle');if(i%2===0)this.dhol(i*.23,i%4!==0);});this.bells(melody.length*.23);break;}
      case 'lose':this.tone(240,.15);this.tone(160,.2,.15);break;
    }
  }
}
