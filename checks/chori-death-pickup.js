async(host)=>{
 const c=await host.context().browser().newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});const p=await c.newPage();
 const check=(v,m)=>{if(!v)throw Error(m)};
 try{
 await p.goto('http://127.0.0.1:8080/game/');await p.locator('#start-run').click();await p.evaluate(async()=>window.m=await import('/game/chori.js'));await p.waitForFunction(()=>m.app.phase==='playing');
 check(await p.evaluate(()=>getComputedStyle(document.querySelector('#chaser-cue')).backgroundColor==='rgba(0, 0, 0, 0)'),'Labels have a background');
 await p.evaluate(()=>{const s=m.app.scene;s.pursuitWait=999;s.releasePower(s.powerBlocks[0]);window.item=s.items.getChildren().find(i=>i.kind==='laddoo');window.born=s.activeTime;item.body.reset(1000,480)});
 await p.waitForTimeout(1000);check(await p.evaluate(()=>item.active),'Laddoo expires too early');await p.waitForTimeout(1150);check(await p.evaluate(()=>!item.active),'Laddoo remains after two seconds');
 await p.evaluate(()=>{window.events=[];const play=m.sounds.play.bind(m.sounds);m.sounds.play=n=>{events.push(n);play(n)};m.app.scene.hurt(true)});
 check(await p.evaluate(()=>events.filter(n=>n==='death').length===1&&m.sounds.effects.size>0),'Respawn cuts off death sound');
 await p.waitForFunction(()=>m.app.phase==='playing');check(await p.evaluate(()=>m.app.scene.lives===2),'Death fails to reset stage');
 await p.evaluate(()=>{events.length=0;m.app.scene.lives=1;m.app.scene.hurt(true)});
 check(await p.evaluate(()=>m.app.phase==='over'&&events.includes('lose')&&!events.includes('death')),'Final death must retain game-over cue');
 return {passed:true,checks:'transparent labels, two-second laddoo lifetime, audible respawn cue, unchanged final cue'};
 }finally{await c.close()}
}
