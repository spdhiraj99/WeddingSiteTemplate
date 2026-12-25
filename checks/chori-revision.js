async(host)=>{
 const c=await host.context().browser().newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true}),p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));const check=(v,m)=>{if(!v)throw Error(m)};
 try{
 await p.goto('http://127.0.0.1:8080/game/');await p.locator('#start-run').click();await p.evaluate(async()=>window.m=await import('/game/chori.js'));await p.waitForFunction(()=>m.app.phase==='playing'&&m.sounds.context?.state==='running');await p.evaluate(()=>m.app.scene.pursuitWait=999);
 check(await p.evaluate(()=>m.app.scene.items.getChildren().every(i=>i.kind==='coin')),'Free boost remains');
 await p.evaluate(()=>{const s=m.app.scene;s.player.body.reset(s.powerBlocks[0].x,500)});await p.waitForTimeout(100);await p.keyboard.down('Space');await p.waitForFunction(()=>m.app.scene.powerBlocks[0].used);await p.keyboard.up('Space');
 check(await p.evaluate(()=>{const i=m.app.scene.items.getChildren().find(i=>i.kind==='laddoo');return i&&i.body.velocity.x>0&&m.app.scene.form===0}),'Head-hit did not release moving laddoo');
 await p.waitForTimeout(500);await p.evaluate(()=>{const s=m.app.scene,i=s.items.getChildren().find(i=>i.kind==='laddoo');s.player.body.reset(i.x,i.y+15)});await p.waitForFunction(()=>m.app.scene.form===1);
 await p.evaluate(()=>{const s=m.app.scene;s.releasePower(s.powerBlocks[1]);const i=s.items.getChildren().find(i=>i.kind==='flower');i.readyAt=0;i.body.reset(400,480);s.player.body.reset(400,500)});await p.waitForFunction(()=>m.app.scene.form===2);
 check(await p.evaluate(()=>m.sounds.last.has('flower')),'Flower cue suppressed');
 await p.evaluate(()=>{const s=m.app.scene;s.player.body.reset(500,380);s.shoot();window.shot=s.projectiles.getChildren()[0];window.shotY=shot.y});await p.waitForTimeout(100);check(await p.evaluate(()=>shot.y>shotY&&shot.body.velocity.y>65),'Projectile not descending');
 await p.evaluate(()=>{const s=m.app.scene,e=s.guards.getChildren()[0];e.body.reset(1100,500);e.patrol={left:1100,right:1100};e.speed=0;s.player.body.reset(1100,410);s.player.setVelocity(0,220);s.invulnerable=0;window.target=e});await p.waitForFunction(()=>target.dead);
 await p.evaluate(()=>m.finish(true));await p.locator('#next').click();check(await p.evaluate(()=>m.sounds.effects.size===0),'Transition retains result audio');await p.waitForFunction(()=>m.app.phase==='playing');
 await p.evaluate(()=>{const s=m.app.scene;s.setForm(0,false);s.releasePower(s.powerBlocks[0]);window.expiring=s.items.getChildren().find(i=>i.kind==='laddoo');expiring.expires=s.activeTime});await p.waitForTimeout(100);check(await p.evaluate(()=>!expiring.active),'Missed power-up never expires');
 await p.evaluate(()=>m.finish(false));check(await p.locator('#result-dialog').getAttribute('data-outcome')==='loss','Distinct loss result missing');check(errors.length===0,errors.join('\n'));return {passed:true,checks:'head-hit, moving pickup, growth, flower cue, descending projectile, stomp, transition audio cancellation, expiry and defeat'};
 }finally{await c.close()}
}
