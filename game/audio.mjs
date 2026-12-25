// Optional recordings, see assets/voices/README.md
const chaseClips = [];

// Original percussion and local voice clips; audio starts on a user gesture.
export class WeddingSounds {
  constructor() { this.enabled = true; this.context = null; this.last = new Map(); this.voices = new Map(); this.voiceSource=null; this.lastVoice=-10; this.dashLine=0; }
  async enable(value) {
    this.enabled = value;
    if (!value) { this.stopVoice(); await this.context?.suspend(); return false; }
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) throw new Error('Audio is unavailable');
      this.context ||= new AudioContext();
      await this.context.resume();
      this.loadVoices();
      return true;
    } catch (_) { this.enabled = false; return false; }
  }
  loadVoices() {
    if(this.voiceLoad)return this.voiceLoad;
    this.voiceLoad=Promise.all(chaseClips.map(async name=>{
      try {
        const response=await fetch(new URL(`./assets/voices/${name}.m4a`,import.meta.url));
        if(!response.ok)return;
        this.voices.set(name,await this.context.decodeAudioData(await response.arrayBuffer()));
      } catch (_) { /* Percussion still works if a voice clip cannot load/decode. */ }
    }));
    return this.voiceLoad;
  }
  stopVoice() { if(this.voiceSource){this.voiceSource.stop();this.voiceSource=null;} }
  speak(action,team) {
    if(!['dash','stun','win','lose','draw'].includes(action))return;
    const result=['win','lose','draw'].includes(action);
    if(!this.enabled||this.context?.state!=='running')return;
    if(!result && (this.context.currentTime-this.lastVoice<3||this.voiceSource))return;
    if(result)this.stopVoice();
    if(!['bride','groom'].includes(team))return;
    const line=action==='dash'?['dash-one','dash-two'][this.dashLine++%2]:action;
    const name=`${team}-${line}`;
    const buffer=this.voices.get(name);if(!buffer)return;
    const source=this.context.createBufferSource(),gain=this.context.createGain();
    source.buffer=buffer;gain.gain.value=.8;source.connect(gain);gain.connect(this.context.destination);
    this.lastVoice=this.context.currentTime;this.voiceSource=source;
    source.onended=()=>{source.disconnect();gain.disconnect();if(this.voiceSource===source)this.voiceSource=null;};
    source.start();
  }
  dhol(offset=0,high=false) {
    this.tone(high?240:145,high?.1:.2,offset,high?'triangle':'sine',high?125:55);
    if(!high)this.tone(77,.12,offset+.025,'sine',48);
  }
  bells(offset=0) {
    for(const [i,note] of [1320,1870,2490].entries())this.tone(note,.11,offset+i*.025,'sine');
  }
  suspend() { this.stopVoice(); this.context?.suspend().catch(() => {}); }
  resume() { if (this.enabled) this.context?.resume().catch(() => {}); }
  tone(frequency, duration, offset = 0, type = 'sine', endFrequency = frequency) {
    const ctx = this.context, at = ctx.currentTime + offset;
    const voice = ctx.createOscillator(), gain = ctx.createGain();
    voice.type = type;
    voice.frequency.setValueAtTime(frequency, at);
    voice.frequency.exponentialRampToValueAtTime(endFrequency, at + duration);
    gain.gain.setValueAtTime(.0001, at);
    gain.gain.exponentialRampToValueAtTime(.09, at + .008);
    gain.gain.exponentialRampToValueAtTime(.0001, at + duration);
    voice.connect(gain); gain.connect(ctx.destination);
    voice.start(at); voice.stop(at + duration + .01);
    voice.onended = () => { voice.disconnect(); gain.disconnect(); };
  }
  swish() {
    const ctx = this.context, duration = .15;
    const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * duration), ctx.sampleRate);
    const samples = buffer.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = (Math.random() * 2 - 1) * (1 - i / samples.length);
    const source = ctx.createBufferSource(), filter = ctx.createBiquadFilter(), gain = ctx.createGain();
    source.buffer = buffer; filter.type = 'bandpass'; filter.frequency.value = 1800; filter.Q.value = .7;
    gain.gain.setValueAtTime(.1, ctx.currentTime); gain.gain.exponentialRampToValueAtTime(.001, ctx.currentTime + duration);
    source.connect(filter); filter.connect(gain); gain.connect(ctx.destination); source.start();
    source.onended = () => { source.disconnect(); filter.disconnect(); gain.disconnect(); };
  }
  play(name) {
    if (!this.enabled || this.context?.state !== 'running') return;
    const now = this.context.currentTime;
    if (now - (this.last.get(name) ?? -10) < .12) return;
    this.last.set(name, now);
    if (name === 'trap') { this.tone(740,.08,0,'triangle'); this.tone(560,.12,.07,'triangle'); }
    if (name === 'dash') { this.swish(); this.dhol();this.dhol(.1,true);this.dhol(.18,true); }
    if (name === 'stun') { this.dhol(0,true);this.bells(.04);this.bells(.14); }
    if (name === 'pickup') { this.tone(660, .13); this.tone(880, .2, .1); }
    if (name === 'catch') { this.tone(390, .12, 0, 'triangle', 270); this.tone(220, .16, .1); }
    if (name === 'start') {this.dhol();this.dhol(.15,true);this.dhol(.25,true);this.dhol(.4);this.bells(.4);}
    if (name === 'win') {this.dhol();this.dhol(.15,true);this.dhol(.3);this.bells(.45);[523,587,659,784,880].forEach((note,i)=>this.tone(note,.18,i*.1,'triangle'));}
    if (name === 'pop') {this.tone(550,.1,0,'sine',1100);this.bells(.02);}
    if (name === 'lose') { this.tone(392, .18); this.tone(330, .18, .15); this.tone(262, .3, .3); }
  }
}
