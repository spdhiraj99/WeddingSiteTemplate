async(host)=>{
 for(const reducedMotion of ['no-preference','reduce']){
 const c=await host.context().browser().newContext({viewport:{width:820,height:1180},reducedMotion,hasTouch:true,isMobile:true}),p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));const check=(v,m)=>{if(!v)throw Error(m)};
 try{
 await p.goto('http://127.0.0.1:8080/game/');await p.evaluate(async()=>{window.m=await import('/game/chori.js');m.sounds.enabled=false;m.startLevel(2)});await p.waitForFunction(()=>m.app.phase==='playing');
 await p.evaluate(()=>{const s=m.app.scene;window.guardFrames=new Set();window.groomFrames=new Set();window.sample=()=>{guardFrames.add(s.guards.getChildren().find(e=>e.kind==='guard').frame.name);groomFrames.add(s.groom.frame.name)};s.events.on('postupdate',sample)});
 await p.keyboard.down('ArrowRight');await p.waitForTimeout(600);await p.keyboard.up('ArrowRight');
 check(await p.evaluate(()=>{m.app.scene.events.off('postupdate',sample);return guardFrames.size>1&&groomFrames.size>1}),`AI feet frozen with ${reducedMotion}`);
 await p.evaluate(()=>{const s=m.app.scene;s.pursuitWait=999;s.invulnerable=999;window.lookout=s.guards.getChildren().find(e=>e.kind==='lookout');s.player.body.reset(lookout.x-100,500);s.player.setVelocity(0)});
 await p.waitForFunction(()=>lookout.lookoutState?.phase==='warning');check(await p.evaluate(()=>lookout.body.velocity.x===0&&lookout.warning.visible),'Lookout charges without visible stationary warning');await p.waitForFunction(()=>lookout.lookoutState?.phase==='charge');check(await p.evaluate(()=>Math.abs(lookout.body.velocity.x)>0),'Lookout does not charge');await p.waitForFunction(()=>lookout.lookoutState?.phase==='recovery');check(await p.evaluate(()=>lookout.body.velocity.x===0),'Lookout has no recovery window');
 await p.evaluate(()=>{const s=m.app.scene;window.ranged=s.guards.getChildren().find(e=>e.kind==='ranged');s.player.body.reset(800,300);s.player.setVelocity(0);ranged.nextFire=s.activeTime;window.wall=s.block(825,230,12,70);s.solidBodies.push(wall.body)});await p.waitForTimeout(1000);check(await p.evaluate(()=>ranged.warningUntil===0&&m.app.scene.enemyShots.getLength()===0),'Ranged enemy targets through a solid wall');
 await p.evaluate(()=>{const s=m.app.scene;s.solidBodies=s.solidBodies.filter(b=>b!==wall.body);wall.destroy()});await p.waitForFunction(()=>ranged.warningUntil>0);check(await p.evaluate(()=>m.app.scene.enemyShots.getLength()===0),'Ranged shot lacks warning');await p.waitForFunction(()=>m.app.scene.enemyShots.getLength()>0);check(await p.evaluate(()=>m.app.scene.enemyShots.getChildren()[0].tintTopLeft!==0xffffff),'Enemy projectile indistinguishable');
 await p.evaluate(()=>{const s=m.app.scene;s.player.body.reset(s.level.width-120,500);s.player.setVelocity(0)});await p.waitForFunction(()=>m.app.phase==='finishing');await p.waitForTimeout(150);check(await p.evaluate(()=>m.app.scene.gateDoors.every(d=>d.scaleX<1)),'Gate does not open');await p.waitForFunction(()=>m.app.phase==='over');check(await p.locator('#result-dialog').getAttribute('data-outcome')==='win','Finish result absent');check(!errors.length,errors.join(';'));
 }finally{await c.close()}
 }
 return {passed:true,checks:'lookout warning/charge/recovery, blocked ranged line of sight, visible windup, distinct projectiles, gate opening and completion'};
}
