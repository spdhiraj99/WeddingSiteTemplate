// Wave combat and synthesized sound regression checks.
async(host)=>{
  const context=await host.context().browser().newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true});
  const page=await context.newPage(),errors=[],requests=[];
  page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>requests.push(r.url()));
  const assert=(ok,message)=>{if(!ok)throw Error(message)};
  try {
    await page.goto('http://127.0.0.1:8080/game/chase.html');
    await page.evaluate(async()=>window.g=await import('/game/game.js'));
    assert(!requests.some(u=>u.includes('/voices/')),'Voice files loaded before playing');
    for(const [level,count] of [['easy',2],['normal',3],['hard',5]])for(const team of ['groom','bride']){
      await page.locator('#difficulty').selectOption(level);await page.locator(`[data-team="${team}"]`).click();
      await page.waitForFunction(()=>g.app.phase==='running'&&!g.app.scene.introRemaining);
      assert(await page.locator(team==='bride'?'#trap':'#stun').isHidden(),'Extra faction ability is visible');
      assert(await page.evaluate(()=>{const s=g.app.scene;if(g.app.team==='bride'){s.placeTrap();return s.traps.length===0;}s.attack(s.player);return !s.player.windup;}),'Other faction ability can be activated');
      assert(await page.evaluate(count=>g.app.scene.cores.length===count,count),'Core count incorrect');
      // Advance the wave scheduler without moving the clock or running simulation.
      assert(await page.evaluate(count=>{
        const s=g.app.scene,previous=g.app.elapsed;
        g.app.elapsed=4.99;s.updateWaves();const early=s.actors.filter(a=>a.ghost).length;
        g.app.elapsed=5;s.updateWaves();const first=s.actors.filter(a=>a.ghost).length;
        g.app.elapsed=10;s.updateWaves();const second=s.actors.filter(a=>a.ghost).length;
        const targets=s.actors.filter(a=>a.ghost).every(a=>JSON.stringify(s.chooseGoal(a))===JSON.stringify([Math.floor(s.player.x/40),Math.floor(s.player.y/40)]));
        for(const a of [...s.actors])if(a.ghost)s.removeGhost(a);
        g.app.elapsed=previous;for(const c of s.cores)c.nextSpawnAt=Infinity;
        return early===0&&first===count&&second===count*2&&targets;
      },count),'Wave interval, counts or player targeting incorrect');
      assert(await page.evaluate(()=>{
        const s=g.app.scene,b=s.actors.find(a=>a.team==='bride'&&!a.ghost),d=s.groom;
        b.image.body.reset(180,60);d.image.body.reset(180,60);b.stunUntil=0;d.stunUntil=0;
        s.shoes.owner=b;s.contact(b,d);s.attack(d);
        return b.x===180&&b.y===60&&b.stunUntil===0&&s.shoes.owner===b&&!d.windup;
      }),'Groom attacked, reset, or recovered shoes from a bridesmaid');
      assert(await page.evaluate(()=>{
        const s=g.app.scene,p=s.player,c=s.cores[0];
        p.image.body.reset(180,60);p.next=null;c.image.body.reset(180,60);p.stunUntil=0;p.immuneUntil=0;p.dashUntil=g.app.elapsed+.23;
        s.contact(p,c);return s.cores.includes(c)&&c.image.active&&c.x===180&&c.y===60;
      }),'Dash removed or reset a core');
      // Verify actual physics overlap dispatch includes newly spawned ghosts.
      await page.evaluate(()=>{
        const s=g.app.scene,p=s.player;p.image.body.reset(300,440);p.next=null;p.stunUntil=0;p.immuneUntil=0;p.dashUntil=g.app.elapsed+.23;
        const ghost=s.spawnGhost(s.cores[0]);ghost.image.body.reset(300,440);ghost.bornAt=g.app.elapsed-1;window.testGhost=ghost;
      });
      await page.waitForFunction(()=>testGhost.removed);
      assert(await page.evaluate(()=>g.app.stats.ghosts===1),'Dash did not clear dynamic ghost');
      assert(await page.evaluate(()=>{
        const s=g.app.scene,p=s.player;p.dashUntil=0;p.stunUntil=0;p.immuneUntil=0;
        const ghost=s.spawnGhost(s.cores[0]);ghost.bornAt=g.app.elapsed-1;s.shoes.owner=p;
        s.ghostContact(ghost,p);const stun=p.stunUntil;
        s.ghostContact(ghost,p);
        const hit=stun>g.app.elapsed&&p.stunUntil===stun&&s.shoes.owner===null&&!ghost.removed;
        ghost.expiresAt=g.app.elapsed;s.updateWaves();return hit&&ghost.removed&&!ghost.image.scene;
      }),'Ghost hit, player grace, shoe drop or expiry failed');
      await page.locator('#pause').click();const paused=await page.evaluate(()=>g.app.scene.ghostSerial);
      await page.waitForTimeout(100);assert(await page.evaluate(n=>g.app.scene.ghostSerial===n,paused),'Waves spawned while paused');
      await page.locator('#pause-teams').click();
    }
    await page.locator('[data-team="groom"]').click();await page.waitForFunction(()=>g.app.phase==='running'&&!g.app.scene.introRemaining);
    await page.keyboard.press('Space');
    assert(await page.evaluate(()=>g.sounds.last.has('dash')),'Player dash did not play a cue');
    await page.locator('#game-sound').click();
    await page.waitForFunction(()=>!g.sounds.enabled&&g.sounds.context.state==='suspended');
    await page.locator('#game-sound').click();
    await page.waitForFunction(()=>g.sounds.context.state==='running' && g.app.elapsed>=g.app.scene.player.stunUntil);
    await page.keyboard.press('KeyE');await page.waitForFunction(()=>g.sounds.last.has('trap'));
    await page.locator('#pause').click();await page.waitForFunction(()=>g.sounds.context.state==='suspended');
    await page.locator('#pause-teams').click();await page.locator('[data-team="bride"]').click();await page.waitForFunction(()=>g.app.phase==='running'&&!g.app.scene.introRemaining);
    // Resolve against a stationary target before the next AI movement tick.
    const stun = await page.evaluate(() => {
      const scene = g.app.scene;
      const {player, groom} = scene;
      player.image.body.reset(140, 60);
      groom.image.body.reset(180, 60);
      g.sounds.last.clear();
      window.dispatchEvent(new KeyboardEvent('keydown', {code:'KeyE'}));
      if (!player.windup) return false;
      scene.resolveAttack(player);
      return groom.stunUntil > g.app.elapsed && g.sounds.last.has('stun');
    });
    assert(stun, 'Player stun did not hit and play its cue');
    assert(!requests.some(u=>u.includes('/voices/')),'Unexpected voice download');
    assert(errors.length===0,errors.join('\n'));
    return {passed:true,checks:['2/3/5 cores in both factions','two controls and faction ability guards','per-core 5-second waves','ghost targets player','helpless groom','permanent cores','dynamic ghost dash collision','ghost damage/grace/expiry','paused waves','both faction effect triggers','mute/pause suspends audio']};
  }finally{await context.close();}
}
