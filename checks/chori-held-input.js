async(host)=>{
 const c=await host.context().browser().newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true}),p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
 const check=(v,m)=>{if(!v)throw Error(m)};
 try{
 await p.goto('http://127.0.0.1:8080/game/');await p.locator('#start-run').click();await p.evaluate(async()=>window.m=await import('/game/chori.js'));await p.waitForFunction(()=>m.app.phase==='playing');
 // Isolate input from enemy damage and authored obstacles, retaining real physics.
 await p.evaluate(()=>{const s=m.app.scene;s.pursuitWait=999;s.guards.clear(true,true);s.platforms.clear(true,true);s.block(0,500,2400,32);s.setForm(2,false);window.counts={jump:0,shot:0};const play=m.sounds.play.bind(m.sounds);m.sounds.play=n=>{if(n in counts)counts[n]++;play(n)}});
 const session=await c.newCDPSession(p),points=[];
 for(const [i,selector] of ['[data-control="right"]','#jump','#shoot'].entries()){const r=await p.locator(selector).boundingBox();points.push({x:r.x+r.width/2,y:r.y+r.height/2,id:i+1})}
 await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:points});await p.waitForTimeout(2300);
 check(await p.evaluate(()=>counts.jump>=3&&counts.shot>=4&&m.app.scene.player.x>400&&m.app.phase==='playing'),'Held movement/jump/fire failed');
 await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[points[2]]});const shots=await p.evaluate(()=>counts.shot);await p.waitForTimeout(600);
 check(await p.evaluate(n=>counts.shot===n&&m.app.scene.player.body.velocity.x>0,shots),'Releasing shoot interrupts other inputs '+JSON.stringify(await p.evaluate(()=>({counts,v:m.app.scene.player.body.velocity.x,pressed:[...document.querySelectorAll('.pressed')].map(e=>e.dataset.control)}))));
 await session.send('Input.dispatchTouchEvent',{type:'touchCancel',touchPoints:[]});await p.waitForTimeout(900);const jumps=await p.evaluate(()=>counts.jump);await p.waitForTimeout(400);
 check(await p.evaluate(n=>counts.jump===n&&m.app.scene.player.body.velocity.x===0,jumps),'Cancelled touches remain held');
 await p.keyboard.down('ArrowRight');await p.keyboard.down('KeyD');await p.keyboard.up('ArrowRight');await p.waitForTimeout(100);
 check(await p.evaluate(()=>m.app.scene.player.body.velocity.x>0),'Releasing one keyboard alias cancels another');
 await p.keyboard.down('Space');await p.keyboard.down('KeyF');await p.waitForTimeout(1700);await p.keyboard.up('Space');await p.keyboard.up('KeyF');await p.keyboard.up('KeyD');
 check(await p.evaluate(n=>counts.jump>=n+2,jumps),'Keyboard hold does not repeat jump');
 await p.locator('#pause').click();await p.locator('#resume').click();await p.waitForTimeout(200);check(await p.evaluate(()=>m.app.scene.player.body.velocity.x===0),'Resume has stuck movement');check(!errors.length,errors.join('\n'));
 return {passed:true,checks:'held auto-jump, three simultaneous touches, independent release/cancel, keyboard aliases and simultaneous controls, pause cleanup'};
 }finally{await c.close()}
}
