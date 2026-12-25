async(host)=>{
 const c=await host.context().browser().newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true}),p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('crash',()=>errors.push('crash'));const check=(v,m)=>{if(!v)throw Error(m)};
 try{
 await p.goto('http://127.0.0.1:8080/game/');await p.locator('#start-run').click();await p.evaluate(async()=>{window.m=await import('/game/chori.js')});await p.waitForFunction(()=>m.app.phase==='playing');await p.evaluate(()=>{window.renderer=m.app.game.renderer;window.frames=m.app.scene.events.listenerCount('postupdate');window.textures=m.app.scene.textures.getTextureKeys().length;window.children=m.app.scene.children.length});
 for(let i=0;i<6;i++){
 await p.locator('#pause').click();await p.locator('#leave').click();await p.locator('#start-run').click();await p.waitForFunction(()=>m.app.phase==='playing');
 check(await p.evaluate(()=>m.app.game.renderer===renderer&&m.app.scene.events.listenerCount('postupdate')===frames&&m.app.scene.textures.getTextureKeys().length===textures&&m.app.scene.children.length===children),'Menu/restart accumulated renderer, listener, textures or objects');
 }
 await p.evaluate(()=>{m.app.scene.pursuitWait=999;window.extension=m.app.game.renderer.gl?.getExtension('WEBGL_lose_context');extension?.loseContext()});
 const contextTest=await p.evaluate(()=>!!extension);
 if(contextTest){await p.waitForFunction(()=>m.app.phase==='paused');await p.evaluate(()=>extension.restoreContext());await p.waitForTimeout(700);await p.locator('#resume').click();await p.waitForFunction(()=>m.app.phase==='playing');await p.keyboard.down('ArrowRight');await p.waitForTimeout(150);await p.keyboard.up('ArrowRight');check(await p.evaluate(()=>m.app.scene.player.x>80),'Context restore cannot resume movement');}
 check(!errors.length,errors.join(';'));return {passed:true,contextTest,checks:'six menu/restarts reuse engine with stable scene resources, recoverable graphics context loss'};
 }finally{await c.close()}
}
