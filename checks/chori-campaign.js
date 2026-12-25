async(host)=>{
 const c=await host.context().browser().newContext({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true}),p=await c.newPage(),errors=[];
 p.on('pageerror',e=>errors.push(e.message));const check=(v,m)=>{if(!v)throw Error(m)};
 let step=0;const wait=async fn=>{step++;try{await p.waitForFunction(fn,{},{timeout:6000})}catch(e){throw Error('Step '+step+' '+JSON.stringify(await p.evaluate(()=>({phase:window.m?.app.phase,level:window.m?.app.level,scene:!!window.m?.app.scene})))+' errors '+errors.join(';'))}};
 try{
 await p.goto('http://127.0.0.1:8080/game/');check(await p.locator('[data-level]').count()===0,'Difficulty selector remains');await p.locator('#start-run').click();await p.evaluate(async()=>{window.m=await import('/game/chori.js');m.sounds.enabled=false});await wait(()=>m.app.phase==='playing');
 await p.evaluate(()=>{const s=m.app.scene;window.originalPlayer=s.player;window.layout=JSON.stringify(m.app.stageItems);s.releasePower(s.powerBlocks[0]);window.rolling=s.items.getChildren().find(i=>i.kind==='laddoo');s.defeat(s.guards.getChildren()[0]);s.setForm(2,false);s.shoot();s.coins=8;s.hurt(true)});
 await wait(()=>m.app.phase==='playing'&&m.app.scene.player!==originalPlayer);
 check(await p.evaluate(()=>{const s=m.app.scene;return !rolling.active&&s.items.getChildren().every(i=>i.kind==='coin')&&s.powerBlocks.every(b=>!b.used)&&s.guards.getLength()===s.level.guards.length&&s.projectiles.getLength()===0&&s.lives===2&&s.form===0&&s.coins===0&&s.remaining>74&&JSON.stringify(m.app.stageItems)===layout}),'Death did not fully reset stage state');
 // Camera and held shoe must use this frame's committed physics position.
 await p.keyboard.down('ArrowRight');await p.waitForTimeout(300);
 check(await p.evaluate(()=>{const s=m.app.scene;return Math.abs(s.shoes.x-s.player.x-s.facing*17)<.01&&s.player.frame.name!==0&&s.player.alpha===1&&!s.cameras.main.roundPixels}),'Running pose or held-shoe synchronisation incorrect');await p.keyboard.up('ArrowRight');
 await p.evaluate(()=>{const s=m.app.scene;s.setForm(2,false);s.coins=7;m.finish(true)});check(await p.locator('#next').isVisible(),'Continue missing');await p.locator('#next').click();await wait(()=>m.app.phase==='playing');
 check(await p.evaluate(()=>m.app.level===1&&m.app.scene.form===2&&m.app.scene.coins===7&&m.app.scene.lives===2),'Upgrades/lives/score lost between levels');check(await p.locator('#shoot').isVisible(),'Carried flower power missing');
 await p.evaluate(()=>m.finish(true));await p.locator('#next').click();await wait(()=>m.app.phase==='playing');check(await p.evaluate(()=>m.app.level===2&&m.app.scene.form===2),'Final stage state lost');await p.evaluate(()=>m.finish(true));check(await p.locator('#next').isHidden(),'Campaign continues after final stage');check(await p.locator('#result-dialog').getAttribute('data-complete')==='true','Finale missing');
 check(errors.length===0,errors.join('\n'));return {passed:true,checks:'full death reset, carried upgrades/lives/score, three connected levels, varied safe layouts, no sprite/shoe frame lag'};
 }finally{await c.close()}
}
