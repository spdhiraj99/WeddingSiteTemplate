// Deterministic integration checks for difficulty, AI dash, snares and crisp rendering.
async (host) => {
  const context=await host.context().browser().newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,deviceScaleFactor:2});
  const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
  const assert=(ok,message)=>{if(!ok)throw Error(message)};
  try {
    await page.goto('http://127.0.0.1:8080/game/chase.html');
    await page.evaluate(async()=>window.g=await import('/game/game.js'));
    for(const level of ['easy','normal','hard']) {
      await page.locator('#difficulty').selectOption(level);
      await page.locator('[data-team="groom"]').click();
      await page.waitForFunction(()=>g.app.phase==='running'&&!g.app.scene.introRemaining);
      assert(await page.evaluate(async level=>g.app.scene.settings.speed===(await import('/game/rules.mjs')).DIFFICULTIES[level].speed,level),'Difficulty not applied');
      assert(await page.evaluate(()=>g.app.game.canvas.width===1680 && g.app.scene.player.image.frame.width===192),'Rendering is not supersampled');
      // Place a snare, then move an opponent onto it. Allies do not trigger it.
      await page.evaluate(()=>{g.app.scene.player.image.body.reset(60,60);g.app.scene.player.next=null;});
      await page.keyboard.press('KeyE');
      assert(await page.evaluate(()=>g.app.scene.traps.length===1),'Trap not placed');
      await page.keyboard.press('KeyE');
      assert(await page.evaluate(()=>g.app.scene.traps.length===1),'Trap cooldown bypassed');
      await page.waitForTimeout(550);
      assert(await page.evaluate(()=>g.app.scene.traps.length===1),'Player triggered own trap');
      await page.evaluate(()=>{const s=g.app.scene,p=s.player,e=s.actors.find(a=>a.id==='chaser');p.image.body.reset(180,60);p.next=null;e.image.body.reset(60,60);e.next=null;e.goal=[1,1];e.thinkAt=Infinity;});
      await page.waitForFunction(()=>g.app.scene.traps.length===0);
      assert(await page.evaluate(()=>{const e=g.app.scene.actors.find(a=>a.id==='chaser');return e.stunUntil>g.app.elapsed && e.immuneUntil===0}),'Trap did not stun the permanent core');
      // Ready an opponent with a clear line to the player and verify the warning precedes its dash.
      await page.evaluate(()=>{const s=g.app.scene,e=s.actors.find(a=>a.id==='chaser');e.stunUntil=0;e.immuneUntil=0;e.dashReadyAt=0;e.image.body.reset(60,60);e.goal=[4,1];e.next=null;});
      await page.waitForFunction(()=>g.app.scene.actors.find(a=>a.id==='chaser').dashWarningUntil>g.app.elapsed);
      assert(await page.evaluate(()=>g.app.scene.actors.find(a=>a.id==='chaser').dashUntil<=g.app.elapsed),'Dash started without warning');
      await page.waitForFunction(()=>g.app.scene.actors.find(a=>a.id==='chaser').dashUntil>g.app.elapsed);
      assert(await page.evaluate(()=>g.app.scene.actors.find(a=>a.id==='chaser').image.body.speed>=190),'AI dash did not accelerate');
      // Expired traps leave no collision or artwork behind.
      await page.evaluate(()=>{const s=g.app.scene;s.trapReadyAt=0;s.player.image.body.reset(60,440);s.player.next=null;s.placeTrap();window.trapArt=s.traps[0].art;s.traps[0].expires=g.app.elapsed;});
      await page.waitForFunction(()=>g.app.scene.traps.length===0);
      assert(await page.evaluate(()=>!trapArt.scene),'Expired trap art leaked');
      await page.locator('#pause').click();await page.locator('#pause-teams').click();
    }
    // Independent score slots: changing difficulty restores only that level's best.
    await page.evaluate(()=>{localStorage.setItem('wedding-joota-v3-easy',JSON.stringify({bride:111,groom:222}));localStorage.setItem('wedding-joota-v3-hard',JSON.stringify({bride:333,groom:444}));});
    await page.locator('#difficulty').selectOption('easy');assert((await page.locator('[data-best="bride"]').innerText()).includes('111'),'Easy score missing');
    await page.locator('#difficulty').selectOption('hard');assert((await page.locator('[data-best="bride"]').innerText()).includes('333'),'Difficulty scores mixed');
    await page.locator('[data-lang="hi"]').click();assert((await page.locator('#difficulty-hint').innerText()).includes('विरोधी'),'Hindi difficulty missing');
    await page.setViewportSize({width:667,height:375});
    await page.locator('[data-team="groom"]').click();await page.waitForFunction(()=>g.app.phase==='running'&&!g.app.scene.introRemaining);
    assert(await page.locator('#stun').isHidden(),'Groom has an extra stun button');
    for(const id of ['dash','trap']){const b=await page.locator('#'+id).boundingBox();assert(b.width>=44&&b.height>=44&&b.y>=0&&b.y+b.height<=375,`${id} clips on small phone`);}
    await page.screenshot({path:'/tmp/joota-sharp-phone.png'});
    assert(errors.length===0,errors.join('\n'));
    return {passed:true,checks:['all difficulties','higher resolution canvas/sprites','trap cooldown/arming/friendly safety/stun/expiry','AI dash warning and acceleration','separate scores','Hindi','small phone controls']};
  } finally {await context.close();}
}
