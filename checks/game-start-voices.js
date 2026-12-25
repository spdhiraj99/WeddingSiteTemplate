async(host)=>{
 const c=await host.context().browser().newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});const p=await c.newPage();
 const assert=(v,m)=>{if(!v)throw Error(m)};
 try {
  await p.goto('http://127.0.0.1:8080/game/chase.html');await p.evaluate(async()=>window.g=await import('/game/game.js'));
  for(const team of ['bride','groom']) {
   await p.locator(`[data-team="${team}"]`).click();await p.waitForFunction(()=>g.app.scene?.introRemaining>0);
   assert(await p.evaluate(async()=>{const r=await import('/game/rules.mjs'),s=g.app.scene;return g.app.elapsed===0&&s.physics.world.isPaused&&r.sameCell(r.cell(s.player),[1,r.MAP.length-2])&&s.cores.every(a=>!r.sameCell(r.cell(a),r.cell(s.player)))&&s.startOutline.visible;}),'Intro position, timer or enemy separation incorrect');
   await p.evaluate(()=>{const s=g.app.scene;s.dash();s.placeTrap();s.attack(s.player)});
   assert(await p.evaluate(()=>g.app.scene.dashRefills.length===0&&g.app.scene.traps.length===0),'Intro spent an ability');
   await p.locator('#pause').click();const remaining=await p.evaluate(()=>g.app.scene.introRemaining);await p.waitForTimeout(150);
   assert(await p.evaluate(n=>g.app.scene.introRemaining===n,remaining),'Paused intro advanced');
   await p.locator('#resume').click();await p.waitForFunction(()=>g.app.scene.introRemaining===0);
   assert(await p.evaluate(()=>!g.app.scene.physics.world.isPaused&&!g.app.scene.startOutline.active),'Intro failed to release play');
   await p.locator('#pause').click();await p.locator('#pause-teams').click();
  }
  await p.locator('[data-team="bride"]').click();await p.waitForFunction(()=>g.sounds.context?.state==='running');
  assert(await p.evaluate(()=>!performance.getEntriesByType('resource').some(r=>r.name.includes('/voices/'))),'Unexpected voice download');
  assert(await p.evaluate(()=>{
   const s=g.sounds;
   const tones=[];
   s.tone=(...args)=>tones.push(args);
   s.play('pickup');
   return tones.length===2 && tones[0][0]===660 && tones[1][0]===880;
  }),'Missing synthesized pickup cue');
  const routing = await p.evaluate(() => {
    const sounds = g.sounds;
    for (const team of ['bride', 'groom']) {
      sounds.dashLine = 0;
      for (const line of ['dash-one', 'dash-two', 'stun', 'win', 'lose', 'draw']) {
        const clip = sounds.context.createBuffer(1, 1024, sounds.context.sampleRate);
        sounds.voices.set(team + '-' + line, clip);
        sounds.lastVoice = -10;
        sounds.speak(line.startsWith('dash') ? 'dash' : line, team);
        if (sounds.voiceSource?.buffer !== clip) return false;
        sounds.stopVoice();
      }
    }
    return true;
  });
  assert(routing, 'Custom clip routed to the wrong action');
  return {passed:true,checks:['bottom-left start for both factions','no overlapping enemy spawn','timer and physics held during cue','intro ability lock','pause/resume during cue','no clip downloads','synthesized pickup']};
 }finally{await c.close();}
}
