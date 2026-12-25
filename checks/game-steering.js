// Tile-centre turning and voice event ownership.
async(host)=>{
  const context=await host.context().browser().newContext({viewport:{width:844,height:390}});
  const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  const assert=(ok,message)=>{if(!ok)throw Error(message)};
  try{
    await page.goto('http://127.0.0.1:8080/game/chase.html');await page.evaluate(async()=>window.g=await import('/game/game.js'));
    await page.locator('[data-team="bride"]').click();await page.waitForFunction(()=>g.app.phase==='running'&&!g.app.scene.introRemaining);
    assert(await page.evaluate(()=>{
      const s=g.app.scene,p=s.player;
      p.image.body.reset(80,60);p.next={x:100,y:60};p.direction='right';p.queuedDirection='left';
      s.dash();s.movePlayer(1/60);
      const noMidReverse=p.direction==='right'&&p.image.body.velocity.x>0&&p.y===60;
      p.image.body.reset(100,60);s.movePlayer(1/60);
      const reverseAtCentre=p.direction==='left'&&p.x===100&&p.y===60;
      p.image.body.reset(80,60);p.next={x:100,y:60};p.direction='right';p.queuedDirection='down';s.movePlayer(1/60);
      const noMidTurn=p.direction==='right'&&p.image.body.velocity.y===0;
      p.image.body.reset(100,60);s.movePlayer(1/60);
      const blockedBuffered=p.direction==='right'&&p.queuedDirection==='down';
      p.image.body.reset(220,60);p.next={x:220,y:60};s.movePlayer(1/60);
      return noMidReverse&&reverseAtCentre&&noMidTurn&&blockedBuffered&&p.direction==='down'&&p.x===220&&p.image.body.velocity.x===0&&p.image.body.velocity.y>0;
    }),'Movement turned inside a tile, dash bypassed steering, or a blocked turn was lost');
    assert(await page.evaluate(()=>{
      const s=g.app.scene,p=s.player;
      p.image.body.reset(106,60);p.next={x:100,y:60};p.direction='right';p.queuedDirection='left';
      s.movePlayer(1/120);
      const crossed=p.direction==='left'&&p.x===100;
      p.image.body.reset(390,60);p.next={x:420,y:60};p.direction='right';p.queuedDirection='left';p.image.body.blocked.right=true;
      s.movePlayer(1/120);
      return crossed&&p.direction==='left'&&p.x===380&&p.image.body.velocity.x<0;
    }),'Overshot tile or wall collision trapped player direction');
    // Input release retains the buffered turn until a valid tile centre.
    await page.evaluate(()=>{const p=g.app.scene.player;p.image.body.reset(80,60);p.next={x:100,y:60};p.direction='right';p.dashUntil=0;});
    await page.keyboard.press('ArrowDown');
    assert(await page.evaluate(()=>g.app.scene.player.queuedDirection==='down'),'Released key lost queued turn');
    await page.waitForFunction(()=>g.app.scene.player.direction==='down');
    assert(await page.evaluate(()=>g.app.scene.player.x===220),'Buffered turn occurred away from open tile centre');
    await page.evaluate(()=>{window.voiceEvents=[];g.sounds.speak=(action,team)=>voiceEvents.push({action,team});});
    assert(await page.evaluate(()=>{
      const s=g.app.scene,p=s.player,c=s.cores[0];
      p.image.body.reset(180,60);p.next=null;p.stunUntil=0;p.immuneUntil=0;c.image.body.reset(180,60);c.windup={ends:g.app.elapsed};
      s.resolveAttack(c);s.takeShoes(c);s.updateWaves();return voiceEvents.length===0;
    }),'AI action triggered speech');
    await page.evaluate(()=>{const s=g.app.scene,p=s.player;p.stunUntil=0;s.dashRefills=[];s.dash();});
    assert(await page.evaluate(()=>voiceEvents.length===1&&voiceEvents[0].action==='dash'),'Player dash speech missing');
    await page.evaluate(()=>{g.app.scene.shoes.owner=g.app.scene.player;g.finishRound();});
    assert(await page.evaluate(()=>voiceEvents.at(-1).action==='win'),'Game-over speech missing');
    assert(errors.length===0,errors.join('\n'));
    return {passed:true,checks:['no mid-tile reversal or turn','dash respects heading','blocked turns buffered','overshot centre and blocked wall recovery','released key turn executes at open centre','no AI speech','player speech','game-over speech']};
  }finally{await context.close();}
}
