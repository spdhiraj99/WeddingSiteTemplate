// Browser integration checks. Uses its own storage/context; never dials or sends data.
async (hostPage) => {
  const assert = (condition, message) => { if (!condition) throw new Error(message); };
  const context = await hostPage.context().browser().newContext({ viewport:{width:844,height:390}, isMobile:true, hasTouch:true });
  const page = await context.newPage();
  const errors = [], requests = [];
  page.on('pageerror',error=>errors.push(error.message));
  page.on('request',request=>requests.push(request.url()));
  try {
    await page.goto('http://127.0.0.1:8080/');
    assert(!requests.some(url=>url.includes('/game/')), 'Invitation eagerly loads game files');
    await page.goto('http://127.0.0.1:8080/game/chase.html');
    await page.evaluate(async()=>{window.testGame=await import('/game/game.js')});
    assert(await page.evaluate(()=>testGame.sounds.context===null), 'Sound starts without consent');
    await page.locator('[data-team="bride"]').click();
    await page.waitForFunction(()=>testGame.app.phase==='running'&&!testGame.app.scene.introRemaining);
    assert(await page.evaluate(()=>testGame.app.scene.actors.length===5),'Bride faction actors missing');
    const before = await page.evaluate(()=>testGame.app.scene.player.x);
    await page.keyboard.down('ArrowRight'); await page.waitForTimeout(450); await page.keyboard.up('ArrowRight');
    assert(await page.evaluate(x=>testGame.app.scene.player.x>x+5,before),'Keyboard movement failed');

    // A full player dash covers roughly 108 logical pixels in an open corridor.
    await page.evaluate(()=>{const p=testGame.app.scene.player;p.image.body.reset(60,60);p.next=null;p.direction='right';testGame.app.scene.dashRefills=[];});
    await page.keyboard.press('Space');await page.waitForTimeout(480);
    assert(await page.evaluate(()=>{const x=testGame.app.scene.player.x;return x>140&&x<210}),'Extended dash did not cover the expected distance');
    const releasedX=await page.evaluate(()=>testGame.app.scene.player.x);
    await page.waitForTimeout(200);
    assert(await page.evaluate(x=>testGame.app.scene.player.x>x+8,releasedX),'Player stopped after releasing controls');
    await page.evaluate(()=>{testGame.app.scene.dashRefills=[]});

    // Simultaneous real touch points: keep joystick held while the other thumb dashes.
    const stick=await page.locator('#joystick').boundingBox(), dash=await page.locator('#dash').boundingBox();
    const session=await context.newCDPSession(page);
    const origin={x:stick.x+stick.width/2,y:stick.y+stick.height/2,id:1};
    await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[origin]});
    const moved={...origin,x:origin.x+25};
    await session.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[moved]});
    await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[moved,{x:dash.x+dash.width/2,y:dash.y+dash.height/2,id:2}]});
    assert(await page.evaluate(()=>testGame.app.input==='right'&&testGame.app.scene.dashRefills.length===1),'Moving + dash multitouch failed');
    await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[{x:dash.x+dash.width/2,y:dash.y+dash.height/2,id:2}]});
    assert(await page.evaluate(()=>testGame.app.input==='right'),'Releasing ability stops joystick');
    await session.send('Input.dispatchTouchEvent',{type:'touchCancel',touchPoints:[]});
    assert(await page.evaluate(()=>testGame.app.input===null),'Cancelled touch left movement stuck');

    // Dash at a hedge: the physics body must stay on the open side.
    await page.evaluate(()=>{const p=testGame.app.scene.player;p.image.body.reset(380,60);p.next=null;p.direction='right';testGame.app.scene.dashRefills=[];});
    await page.keyboard.down('ArrowRight');await page.keyboard.press('Space');await page.waitForTimeout(350);await page.keyboard.up('ArrowRight');
    assert(await page.evaluate(()=>testGame.app.scene.player.image.body.right<=400),'Dash tunneled through wall');

    await page.locator('#pause').click();
    const paused=await page.evaluate(()=>testGame.app.elapsed);
    await page.waitForTimeout(350);
    assert(await page.evaluate(time=>testGame.app.phase==='paused'&&testGame.app.elapsed===time,paused),'Timer advances while paused');
    await page.locator('#resume').click();
    await page.setViewportSize({width:390,height:844});
    assert(await page.evaluate(()=>testGame.app.phase==='running'),'Rotation interrupted the round');
    await page.setViewportSize({width:844,height:390});

    // Position actors for deterministic theft: a stun then a real physics overlap.
    await page.evaluate(()=>{
      const s=testGame.app.scene,p=s.player,g=s.groom;
      p.image.body.reset(145,60);p.next=null;p.stunReadyAt=0;p.stunUntil=0;p.immuneUntil=0;
      g.image.body.reset(180,60);g.goal=[4,1];g.next=null;g.thinkAt=Infinity;g.stunUntil=0;g.immuneUntil=0;
    });
    await page.keyboard.press('KeyE');
    await page.waitForFunction(()=>testGame.app.scene.groom.stunUntil>testGame.app.elapsed);
    await page.evaluate(()=>{const s=testGame.app.scene;s.player.image.body.reset(s.groom.x,s.groom.y);s.player.next=null;});
    await page.waitForFunction(()=>testGame.app.scene.shoes.owner===testGame.app.scene.player);
    assert(await page.evaluate(()=>testGame.app.stats.stuns>0),'Stun not credited');
    await page.evaluate(()=>{testGame.app.scene.player.image.body.reset(60,60);testGame.app.scene.player.next=null;testGame.app.elapsed=59.99});
    await page.waitForFunction(()=>testGame.app.phase==='ended');
    assert(await page.evaluate(()=>testGame.app.result.won&&JSON.parse(localStorage.getItem('wedding-joota-v3-normal')).bride>0),'Bride victory/score not saved');

    await page.locator('#result-teams').click();await page.locator('[data-team="groom"]').click();
    await page.waitForFunction(()=>testGame.app.phase==='running'&&!testGame.app.scene.introRemaining);
    assert(await page.locator('canvas').count()===1,'Restart leaked canvas');
    await page.evaluate(()=>{
      const s=testGame.app.scene,p=s.player,r=s.actors.find(a=>a.team==='bride');
      p.image.body.reset(145,60);p.next=null;p.stunReadyAt=0;
      r.image.body.reset(180,60);r.goal=[4,1];r.next=null;r.thinkAt=Infinity;r.stunReadyAt=Infinity;r.immuneUntil=0;
      s.shoes.owner=r;
    });
    await page.keyboard.press('KeyE');
    await page.waitForTimeout(550);
    await page.evaluate(()=>{const s=testGame.app.scene,r=s.cores[0];r.image.body.reset(s.traps[0].x,s.traps[0].y);r.next=null;r.goal=[3,1];});
    await page.waitForFunction(()=>testGame.app.scene.actors.find(a=>a.team==='bride').stunUntil>testGame.app.elapsed);
    await page.evaluate(()=>{const s=testGame.app.scene,r=s.actors.find(a=>a.team==='bride');s.player.image.body.reset(r.x,r.y);s.player.next=null;});
    await page.waitForFunction(()=>testGame.app.scene.shoes.owner?.team==='groom');
    assert(await page.evaluate(()=>testGame.sounds.enabled&&testGame.sounds.context.state==='running'),'Default sound did not start on team selection');
    await page.locator('#game-sound').click();
    assert(await page.evaluate(()=>!testGame.sounds.enabled),'Mute failed');
    await page.evaluate(()=>{testGame.app.scene.player.image.body.reset(60,60);testGame.app.scene.player.next=null;testGame.app.elapsed=59.99});
    await page.waitForFunction(()=>testGame.app.phase==='ended');
    assert(await page.evaluate(()=>testGame.app.result.won&&JSON.parse(localStorage.getItem('wedding-joota-v3-normal')).groom>0),'Groom victory/score not saved');
    await page.locator('#result-teams').click();
    await page.reload();
    assert((await page.locator('[data-best="bride"]').innerText()).includes('Personal best'),'Score not restored after reload');
    await page.locator('[data-lang="hi"]').click();
    assert(await page.locator('html').getAttribute('lang')==='hi','Hindi selection failed');
    assert(errors.length===0,errors.join('\n'));
    return {passed:true, checks:['no invitation game downloads','both factions','keyboard movement','multitouch joystick + dash','pointer cancellation','extended dash distance','continuous movement after release','wall collision','pause/rotation','stun + steal','defender recovery','both wins','score persistence','default sound/mute','Hindi','restart cleanup']};
  } finally { await context.close(); }
}
