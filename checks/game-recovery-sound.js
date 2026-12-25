async(host)=>{
  const context=await host.context().browser().newContext({viewport:{width:844,height:390},hasTouch:true});
  const page=await context.newPage(),errors=[],requests=[];page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>requests.push(r.url()));
  const assert=(ok,message)=>{if(!ok)throw Error(message)};
  async function load(){await page.goto('http://127.0.0.1:8080/game/chase.html');await page.evaluate(async()=>window.g=await import('/game/game.js'));}
  try{
    await load();assert(await page.evaluate(()=>g.sounds.enabled&&g.sounds.context===null),'First visit is not default-on with deferred audio');
    await page.locator('#menu-sound').click();await load();
    assert(await page.evaluate(()=>!g.sounds.enabled),'Muted preference did not survive reload');
    requests.length=0;
    await page.locator('[data-team="groom"]').click();await page.waitForFunction(()=>g.app.phase==='running'&&!g.app.scene.introRemaining);
    assert(await page.evaluate(()=>g.sounds.context===null),'Muted round created audio');
    assert(!requests.some(u=>u.includes('/voices/')),'Muted round downloaded speech');
    await page.locator('#game-sound').click();await page.waitForFunction(()=>g.sounds.context?.state==='running');
    await load();assert(await page.evaluate(()=>g.sounds.enabled&&g.sounds.context===null),'On preference did not survive reload');
    await page.locator('[data-team="groom"]').click();await page.waitForFunction(()=>g.app.phase==='running'&&!g.app.scene.introRemaining&&g.sounds.context?.state==='running');
    await page.evaluate(()=>{
      const s=g.app.scene,p=s.player,c=s.cores[0];
      p.image.body.reset(180,60);p.next=null;p.direction='right';c.image.body.reset(180,60);c.next=null;c.goal=[4,1];c.thinkAt=Infinity;c.stunReadyAt=Infinity;
      s.shoes.owner=c;s.dash();
    });
    await page.waitForFunction(()=>g.app.scene.shoes.owner===g.app.scene.groom);
    assert(await page.evaluate(()=>g.app.scene.cores[0].image.active&&g.app.stats.steals===1),'Dash removed the core or credited recovery incorrectly');
    assert(await page.evaluate(()=>{
      const s=g.app.scene,p=s.player,c=s.cores[0],other=s.cores[1];
      s.shoes.owner=other;s.contact(c,p);return s.shoes.owner===other;
    }),'Dashing a non-carrier returned someone else\'s shoes');
    await page.evaluate(()=>{
      const s=g.app.scene,p=s.player,c=s.cores[0];p.dashUntil=0;p.image.body.reset(60,60);p.next=null;p.direction='right';s.shoes.owner=c;
      c.image.body.reset(180,60);c.next=null;c.goal=[4,1];c.thinkAt=Infinity;s.placeTrap();
    });
    await page.waitForTimeout(550);
    await page.evaluate(()=>{const s=g.app.scene,c=s.cores[0];c.image.body.reset(s.traps[0].x,s.traps[0].y);c.next=null;c.goal=[1,1];});
    await page.waitForFunction(()=>g.app.scene.shoes.owner===g.app.scene.groom);
    assert(await page.evaluate(()=>g.app.scene.cores[0].stunUntil>g.app.elapsed&&g.app.scene.cores[0].image.active&&g.app.stats.steals===2),'Trap recovery failed to preserve/stun the core or award credit');
    assert(errors.length===0,errors.join('\n'));
    return {passed:true,checks:['default on, audio deferred until gesture','persist mute and on across reload','muted round has no audio fetch','default audio starts on play','dash returns carrier shoes directly to groom','non-carrier hit does not recover shoes','trap returns shoes directly and preserves core']};
  }finally{await context.close();}
}
