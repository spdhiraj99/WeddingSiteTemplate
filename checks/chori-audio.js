async(hostPage)=>{
 const ctx=await hostPage.context().browser().newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true});const p=await ctx.newPage();
 const assert=(v,m)=>{if(!v)throw Error(m)};
 const requests=[];
 p.on('request', request=>requests.push(request.url()));
 try{
 await p.goto('http://127.0.0.1:8080/game/');await p.locator('#start-run').click();await p.evaluate(async()=>{window.m=await import('/game/chori.js')});await p.waitForFunction(()=>m.app.phase==='playing'&&m.sounds.context?.state==='running');await p.evaluate(()=>m.app.scene.pursuitWait=999);await p.waitForTimeout(100);
 await p.evaluate(()=>{m.app.scene.setForm(2,false);window.audioEvents=[];window.emitted=0;
 const play=m.sounds.play.bind(m.sounds),add=m.app.scene.projectiles.add.bind(m.app.scene.projectiles);
 m.sounds.play=name=>{audioEvents.push(['effect',name]);play(name)};m.app.scene.projectiles.add=(...a)=>{emitted++;return add(...a)};
 });
 await p.keyboard.down('KeyF');await p.waitForFunction(()=>m.app.scene.activeTime>=2.2);await p.keyboard.up('KeyF');
 const fire=await p.evaluate(()=>({emitted,events:audioEvents,phase:m.app.phase,time:m.app.scene.activeTime,form:m.app.scene.form}));assert(fire.emitted>=4,'Held fire did not repeat '+JSON.stringify(fire));assert(fire.events.filter(e=>e[0]==='effect'&&e[1]==='shot').length===fire.emitted,'Effect count differs from emitted shots');assert(!requests.some(url=>url.includes('/voices/')),'Unexpected audio download');
 await p.evaluate(()=>{m.app.scene.setForm(0,false);m.app.scene.releasePower(m.app.scene.powerBlocks[0]);const item=m.app.scene.items.getChildren().find(i=>i.kind==='laddoo');item.readyAt=0;item.body.reset(220,480);m.app.scene.player.body.reset(220,500)});await p.waitForTimeout(150);
 assert(await p.evaluate(()=>audioEvents.some(e=>e[1]==='grow')),'Growth did not play matching effect');
 await p.locator('#sound').click();assert(await p.evaluate(()=>!m.sounds.enabled&&m.sounds.effects.size===0),'Mute does not stop effects');
 await p.reload();assert(await p.evaluate(async()=>!(await import('/game/chori.js')).sounds.enabled),'Mute decision not retained');
 return {passed:true,shots:fire.emitted,checks:'one pew per projectile, no audio downloads, correct growth cue, mute cancels and persists'};
 }finally{await ctx.close()}
}
