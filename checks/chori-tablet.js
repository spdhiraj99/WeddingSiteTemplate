async(host)=>{
 const c=await host.context().browser().newContext({viewport:{width:820,height:1180},deviceScaleFactor:2,isMobile:true,hasTouch:true}),p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('crash',()=>errors.push('page crashed'));const check=(v,m)=>{if(!v)throw Error(m)};
 try{
 await p.goto('http://127.0.0.1:8080/game/');await p.locator('#start-run').click();await p.evaluate(async()=>window.m=await import('/game/chori.js'));await p.waitForFunction(()=>m.app.phase==='playing');
 await p.evaluate(()=>{window.renderer=m.app.game.renderer;window.canvas=m.app.game.canvas;window.texture=m.app.scene.textures.get('big');window.baseline=m.app.scene.events.listenerCount('postupdate');});
 for(let i=0;i<8;i++){
 await p.evaluate(()=>{m.startLevel(0)});await p.waitForFunction(()=>m.app.phase==='playing');
 check(await p.evaluate(()=>m.app.game.canvas===canvas&&m.app.game.renderer===renderer&&m.app.scene.textures.get('big')===texture&&m.app.scene.events.listenerCount('postupdate')===baseline&&document.querySelectorAll('canvas').length===1),'Restart leaks renderer, textures or listeners');
 }
 for(const [width,height] of [[768,1024],[820,1180],[1024,1366],[1180,820],[390,844]]){
 await p.setViewportSize({width,height});await p.waitForTimeout(150);if(await p.locator('#pause-dialog').isVisible())await p.locator('#resume').click();
 check(await p.evaluate(()=>{const a=document.querySelector('#arena').getBoundingClientRect(),b=document.querySelector('.controls').getBoundingClientRect(),cv=m.app.game.canvas;return a.bottom<=b.top&&b.bottom<=innerHeight&&document.documentElement.scrollWidth<=innerWidth&&cv.width*cv.height<=1203000}),'Layout/pixel budget '+width+'x'+height);
 }
 check(await p.evaluate(()=>{const b=document.querySelector('#jump'),e=new MouseEvent('contextmenu',{bubbles:true,cancelable:true});return !b.dispatchEvent(e)&&getComputedStyle(b).touchAction==='none'}),'Long-press context menu not blocked');
 await p.setViewportSize({width:820,height:1180});await p.waitForTimeout(100);if(await p.locator('#pause-dialog').isVisible())await p.locator('#resume').click();await p.evaluate(()=>{const s=m.app.scene;s.pursuitWait=999;s.guards.clear(true,true);s.setForm(2,false)});await p.keyboard.down('Space');await p.keyboard.down('KeyF');await p.waitForTimeout(6000);await p.keyboard.up('Space');await p.keyboard.up('KeyF');
 check(await p.evaluate(()=>m.app.phase==='playing'&&m.app.scene.projectiles.getLength()<12&&m.sounds.effects.size<15),'Sustained input accumulation');
 await p.screenshot({path:'.playwright-mcp/tablet-fixed.png'});check(!errors.length,errors.join(';'));return {passed:true,checks:'eight renderer/texture reusing restarts, stable listeners, five viewport layouts, pixel budget, blocked context menu, sustained jumping and shooting'};
 }finally{await c.close()}
}
