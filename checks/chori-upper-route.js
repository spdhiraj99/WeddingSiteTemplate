async(host)=>{
 const c=await host.context().browser().newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true}),p=await c.newPage();const check=(v,m)=>{if(!v)throw Error(m)};
 try{
 await p.goto('http://127.0.0.1:8080/game/');await p.locator('#start-run').click();await p.evaluate(async()=>window.m=await import('/game/chori.js'));await p.waitForFunction(()=>m.app.phase==='playing');
 await p.evaluate(()=>{const s=m.app.scene;m.sounds.enabled=false;s.pursuitWait=999;s.guards.clear(true,true);s.player.body.reset(320,500)});await p.waitForTimeout(100);
 const jump=async expected=>{await p.keyboard.down('ArrowRight');await p.keyboard.down('Space');await p.waitForTimeout(660);await p.keyboard.up('ArrowRight');await p.keyboard.up('Space');await p.waitForFunction(y=>m.app.scene.player.body.blocked.down&&Math.abs(m.app.scene.player.body.bottom-y)<2,expected,{timeout:3000});};
 await jump(440);await jump(370);await p.keyboard.down('ArrowRight');await p.waitForFunction(()=>m.app.scene.player.x>=620);await p.keyboard.up('ArrowRight');await jump(300);
 check(await p.evaluate(()=>m.app.scene.player.x>=700&&m.app.scene.player.body.bottom===300),'Upper route not traversable');
 return {passed:true,checks:'three solid tiers climbed with real left/right/jump input, without passing through platforms'};
 }finally{await c.close()}
}
