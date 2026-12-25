async(host)=>{
 const c=await host.context().browser().newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true}),p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));const check=(v,m)=>{if(!v)throw Error(m)};
 try{
 await p.goto('http://127.0.0.1:8080/game/');await p.locator('#start-run').click();await p.evaluate(async()=>window.m=await import('/game/chori.js'));await p.waitForFunction(()=>m.app.phase==='playing');
 await p.evaluate(()=>{const s=m.app.scene;s.pursuitWait=999;s.guards.clear(true,true);s.platforms.clear(true,true);s.block(0,500,2400,32);s.player.body.reset(90,500);window.jumps=0;const play=m.sounds.play.bind(m.sounds);m.sounds.play=n=>{if(n==='jump')jumps++;play(n)}});await p.waitForTimeout(100);
 await p.keyboard.down('Space');await p.waitForTimeout(25);await p.keyboard.up('Space');
 for(let i=0;i<8;i++){await p.keyboard.down('Space');await p.waitForTimeout(15);await p.keyboard.up('Space');}
 check(await p.evaluate(()=>jumps===1),'Rapid airborne repress caused extra jump');
 await p.waitForTimeout(750);await p.keyboard.down('Space');await p.waitForTimeout(30);check(await p.evaluate(()=>jumps===2),'Jump unavailable after landing');await p.keyboard.up('Space');await p.waitForTimeout(750);
 // Leaving a ledge must not grant an air jump, even if Jump is pressed immediately.
 await p.evaluate(()=>{const s=m.app.scene;s.block(60,400,90,15);s.player.body.reset(130,400);s.player.setVelocity(0)});await p.waitForTimeout(100);await p.keyboard.down('ArrowRight');await p.waitForFunction(()=>m.app.scene.player.x>170);await p.keyboard.up('ArrowRight');await p.keyboard.down('Space');await p.waitForTimeout(30);check(await p.evaluate(()=>jumps===2&&m.app.scene.player.body.velocity.y>=0),'Walk-off air jump');await p.keyboard.up('Space');
 // Last direction wins without needing to lift the first finger/key.
 await p.keyboard.down('ArrowRight');await p.keyboard.down('ArrowLeft');await p.waitForTimeout(50);check(await p.evaluate(()=>m.app.scene.player.body.velocity.x<0),'Opposing inputs freeze movement');await p.keyboard.up('ArrowLeft');await p.waitForTimeout(50);check(await p.evaluate(()=>m.app.scene.player.body.velocity.x>0),'Releasing newest direction lost previous hold');await p.keyboard.up('ArrowRight');
 const session=await c.newCDPSession(p),left=await p.locator('[data-control="left"]').boundingBox(),right=await p.locator('[data-control="right"]').boundingBox();
 await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:left.x+20,y:left.y+20,id:1}]});await session.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:right.x+20,y:right.y+20,id:1}]});await p.waitForTimeout(60);check(await p.evaluate(()=>m.app.scene.player.body.velocity.x>0),'Thumb slide does not change direction');
 await p.setViewportSize({width:390,height:780});await p.waitForTimeout(80);check(await p.evaluate(()=>m.app.scene.player.body.velocity.x>0),'Browser bar resize drops held input');await session.send('Input.dispatchTouchEvent',{type:'touchCancel',touchPoints:[]});await p.waitForTimeout(60);check(await p.evaluate(()=>m.app.scene.player.body.velocity.x===0),'Slide cancellation stuck');
 // Both clocks must consume the same simulated seconds under CPU throttling.
 await p.evaluate(()=>{window.physicsSeconds=0;window.startTime=m.app.scene.activeTime;m.app.scene.physics.world.on('worldstep',dt=>physicsSeconds+=dt)});await session.send('Emulation.setCPUThrottlingRate',{rate:6});await p.waitForTimeout(2000);await session.send('Emulation.setCPUThrottlingRate',{rate:1});check(await p.evaluate(()=>Math.abs(m.app.scene.activeTime-startTime-physicsSeconds)<.02),'Physics/gameplay clocks diverge');check(!errors.length,errors.join(';'));
 return {passed:true,checks:'no repress or ledge air jump, landing rearm, opposing input, thumb sliding, viewport resize, cancellation, aligned clocks at 6x CPU throttling'};
 }finally{await c.close()}
}
