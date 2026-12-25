async(host)=>{
 const c=await host.context().browser().newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true}),p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));const check=(v,m)=>{if(!v)throw Error(m)};
 try{
 await p.goto('http://127.0.0.1:8080/game/');await p.locator('#start-run').click();await p.evaluate(async()=>window.m=await import('/game/chori.js'));await p.waitForFunction(()=>m.app.phase==='playing');
 await p.evaluate(()=>{m.sounds.enabled=false;const s=m.app.scene;s.pursuitWait=999;s.player.body.reset(550,500)});await p.waitForTimeout(100);
 check(await p.evaluate(()=>m.app.scene.guards.getChildren().some(e=>e.body.bottom<350)),'No enemies remain on upper route');
 // A solid shelf must reject upward movement through its underside.
 await p.evaluate(()=>{const s=m.app.scene;s.player.body.reset(430,500);s.player.setVelocity(0);window.headHits=0;s.physics.world.on('worldstep',()=>{if(s.player.body.blocked.up)headHits++})});await p.waitForTimeout(100);await p.keyboard.down('Space');await p.waitForTimeout(170);await p.keyboard.up('Space');
 check(await p.evaluate(()=>{const p=m.app.scene.player;return headHits>0&&p.body.top>=453}),'Jump passes through platform underside');
 // Every unopened gift is appropriate to current form, regardless of its original slot type.
 await p.evaluate(()=>{const s=m.app.scene;s.setForm(0,false);s.releasePower(s.powerBlocks[1])});check(await p.evaluate(()=>m.app.scene.items.getChildren().some(i=>i.kind==='laddoo')&&!m.app.scene.items.getChildren().some(i=>i.kind==='flower')),'Chibi received flower');
 await p.evaluate(()=>{const s=m.app.scene;s.setForm(1,false);s.releasePower(s.powerBlocks[0])});check(await p.evaluate(()=>m.app.scene.items.getChildren().some(i=>i.kind==='flower')),'Grown form did not receive flower');
 check(await p.evaluate(()=>m.app.scene.player.displayHeight===52),'Growth remains oversized');
 // Clear floor section isolates bounce physics from enemy and wall impacts.
 await p.evaluate(()=>{const s=m.app.scene;s.guards.clear(true,true);s.player.body.reset(90,500);s.setForm(2,false);s.facing=1;s.shoot();window.flower=s.projectiles.getChildren()[0]});
 await p.waitForFunction(()=>flower.bounces===3,{},{timeout:5000});check(await p.evaluate(()=>flower.active),'Flower vanished before third bounce');
 // Reset all actor types, then verify the level-three ranged enemy wind-up and shot.
 await p.evaluate(()=>m.startLevel(2));await p.waitForFunction(()=>m.app.phase==='playing');await p.evaluate(()=>{const s=m.app.scene;s.pursuitWait=999;s.player.body.reset(800,300);s.player.setVelocity(0);s.invulnerable=999;window.ranged=s.guards.getChildren().find(e=>e.kind==='ranged');ranged.nextFire=0});
 await p.waitForFunction(()=>ranged.warningUntil>0);check(await p.evaluate(()=>m.app.scene.enemyShots.getLength()===0),'Ranged enemy shoots without warning');await p.waitForFunction(()=>m.app.scene.enemyShots.getLength()>0);check(await p.evaluate(()=>ranged.texture.key==='ranged'),'Ranged guard not visually distinct');
 // Pursuer closes a real recorded trail while the player stands still.
 await p.evaluate(()=>m.startLevel(0));await p.waitForFunction(()=>m.app.phase==='playing');await p.waitForFunction(()=>m.app.entry.lives===2,{},{timeout:7000});await p.waitForFunction(()=>m.app.phase==='playing');check(await p.evaluate(()=>m.app.scene.pursuit.distance<=82&&m.app.scene.enemyShots.getLength()===0),'Chase state not reset after being caught');
 await p.evaluate(()=>m.finish(true));check(await p.locator('#result-emblem img').count()===1&&!((await p.locator('#result-emblem').innerText()).includes('✺')),'Starburst result icon remains');
 check(errors.length===0,errors.join('\n'));return {passed:true,checks:'solid underside, upper enemies, adaptive gifts, smaller growth, three flower bounces, telegraphed ranged guards, pursuer catch/reset, jutti finish artwork'};
 }finally{await c.close()}
}
