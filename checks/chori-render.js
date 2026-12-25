async(hostPage)=>{
 const ctx=await hostPage.context().browser().newContext({viewport:{width:390,height:844},deviceScaleFactor:3,isMobile:true,hasTouch:true});const p=await ctx.newPage(),errors=[];
 p.on('pageerror',e=>errors.push(e.message));const assert=(v,m)=>{if(!v)throw Error(m)};
 try{
 await p.goto('http://127.0.0.1:8080/game/');await p.locator('#start-run').click();await p.evaluate(async()=>{window.m=await import('/game/chori.js')});await p.waitForFunction(()=>m.app.phase==='playing');
 assert(await p.evaluate(()=>{const c=document.querySelector('canvas'),r=c.getBoundingClientRect();return Math.abs(c.width-r.width*2)<2&&Math.abs(c.height-r.height*2)<2}),'Canvas backing store is not high density');
 await p.evaluate(()=>{m.sounds.enabled=false;const s=m.app.scene;s.player.body.reset(400,500);s.setForm(1)});
 await p.keyboard.down('ArrowRight');await p.waitForTimeout(300);await p.keyboard.up('ArrowRight');await p.waitForTimeout(50);
 const pos=await p.evaluate(()=>({x:m.app.scene.player.x,camera:m.app.scene.cameras.main.scrollX,alpha:m.app.scene.player.alpha}));await p.waitForTimeout(250);
 assert(await p.evaluate(v=>{const s=m.app.scene;return s.player.x===v.x&&s.cameras.main.scrollX===v.camera&&s.player.alpha===1&&!s.cameras.main.roundPixels},pos),'Camera drifts after release or sprite fades');
 await p.evaluate(()=>{const s=m.app.scene;s.invulnerable=0;s.hurt()});await p.waitForTimeout(100);
 assert(await p.evaluate(()=>m.app.scene.player.alpha===1&&m.app.scene.protection.visible),'Hit recovery hides character');
 await p.setViewportSize({width:844,height:390});await p.waitForTimeout(250);
 assert(await p.evaluate(()=>{const c=document.querySelector('canvas');return Math.abs(c.width-c.getBoundingClientRect().width*2)<2}),'Rotation loses rendering density');
 assert(errors.length===0,errors.join('\n'));return {passed:true,checks:'DPR3 capped at 2x backing resolution, subpixel rendering, opaque player, no camera catch-up, rotation'};
 }finally{await ctx.close()}
}
