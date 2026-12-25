async(host)=>{
  const context=await host.context().browser().newContext({viewport:{width:844,height:390},hasTouch:true});
  const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  const assert=(ok,message)=>{if(!ok)throw Error(message)};
  try{
    await page.goto('http://127.0.0.1:8080/game/chase.html');await page.evaluate(async()=>window.g=await import('/game/game.js'));
    await page.locator('[data-team="bride"]').click();await page.waitForFunction(()=>g.app.phase==='running'&&!g.app.scene.introRemaining);
    await page.evaluate(()=>{
      const s=g.app.scene,p=s.player,d=s.groom;p.image.body.reset(180,60);p.next=null;p.direction='right';
      d.image.body.reset(180,60);d.goal=[4,1];d.next=null;d.thinkAt=Infinity;d.stunUntil=0;s.dash();
    });
    await page.waitForFunction(()=>g.app.scene.shoes.owner===g.app.scene.player);
    assert(await page.evaluate(()=>g.app.stats.steals===1&&g.app.scene.groom.stunUntil===0),'Bride dash did not steal from an unstunned groom');
    assert(await page.evaluate(()=>{
      const s=g.app.scene,p=s.player;p.image.body.reset(180,60);p.next=null;p.dashUntil=0;p.stunUntil=0;
      const ghosts=[s.spawnGhost(s.cores[0]),s.spawnGhost(s.cores[0])];
      ghosts[0].image.body.reset(160,60);ghosts[1].image.body.reset(200,60);
      const core=s.cores[0];core.image.body.reset(180,60);core.next=null;
      s.resolveAttack(p);
      return ghosts.every(a=>a.removed&&!a.image.scene)&&core.image.active&&core.stunUntil>g.app.elapsed&&g.app.stats.ghosts===2;
    }),'Stun did not delete all in-range ghosts or removed a permanent core');
    // A real hit disperses nearby opponents, including other ghosts, while retaining all cores.
    assert(await page.evaluate(()=>{
      const s=g.app.scene,p=s.player;p.image.body.reset(180,60);p.next=null;p.stunUntil=0;p.immuneUntil=0;p.dashUntil=0;
      window.pursuers=[s.spawnGhost(s.cores[0]),s.spawnGhost(s.cores[0]),s.cores[0]];
      for(const a of pursuers){a.image.body.reset(180,60);a.next=null;a.stunUntil=0;a.immuneUntil=0;a.bornAt=g.app.elapsed-1;}
      s.ghostContact(pursuers[0],p);p.stunUntil=g.app.elapsed+2;
      return pursuers.every(a=>a.retreatUntil>g.app.elapsed&&JSON.stringify(s.chooseGoal(a))!=='[4,1]')&&new Set(pursuers.map(a=>a.retreatGoal.join(','))).size>1;
    }),'Hit did not assign separate move-away destinations');
    await page.waitForTimeout(700);
    assert(await page.evaluate(()=>pursuers.every(a=>Math.hypot(a.x-180,a.y-60)>20)),'AI stayed bunched on the stunned player');
    assert(await page.evaluate(()=>{
      const s=g.app.scene,a=pursuers[0];a.retreatUntil=0;
      return JSON.stringify(s.chooseGoal(a))===JSON.stringify([Math.floor(s.player.x/40),Math.floor(s.player.y/40)]);
    }),'Ghost did not resume chasing after move-away period');
    await page.locator('#pause').click();await page.locator('#pause-teams').click();
    await page.locator('[data-team="groom"]').click();await page.waitForFunction(()=>g.app.phase==='running'&&!g.app.scene.introRemaining);
    assert(await page.evaluate(()=>{
      const s=g.app.scene,p=s.player;p.image.body.reset(60,60);p.next=null;for(const c of s.cores){c.image.body.reset(700,440);c.next=null;}s.placeTrap();
      const ghost=s.spawnGhost(s.cores[0]);ghost.image.body.reset(60,60);s.traps[0].armedAt=g.app.elapsed;
      s.updateTraps();return ghost.removed&&!ghost.image.scene&&s.traps.length===0&&s.cores.every(a=>a.image.active);
    }),'Trap did not delete a temporary ghost');
    assert(errors.length===0,errors.join('\n'));
    return {passed:true,checks:['bride dash steals from unstunned groom','area stun clears multiple ghosts','cores survive and stun','nearby AI disperse after a hit','AI actually move away while player stunned','ghost pursuit resumes','groom trap deletes ghosts']};
  }finally{await context.close();}
}
