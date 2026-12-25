async(host)=>{
 const browser=host.context().browser(),results=[];
 for(const [width,height,dpr,reducedMotion] of [[390,844,3,'no-preference'],[768,1024,2,'no-preference'],[820,1180,2,'reduce'],[1024,1366,2,'no-preference']]){
 const c=await browser.newContext({viewport:{width,height},deviceScaleFactor:dpr,reducedMotion,isMobile:true,hasTouch:true}),p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));const check=(v,m)=>{if(!v)throw Error(`${width}/${reducedMotion}: ${m}`)};
 try{
 await p.goto('http://127.0.0.1:8080/game/');await p.locator('#start-run').click();await p.evaluate(async()=>window.m=await import('/game/chori.js'));await p.waitForFunction(()=>m.app.phase==='intro');check(await p.evaluate(()=>m.app.scene.startMarker.type==='Graphics'),'Start still uses enclosing ring');await p.waitForFunction(()=>m.app.phase==='playing');
 for(const form of [0,1]){
 await p.evaluate(form=>{const s=m.app.scene;s.pursuitWait=999;s.player.body.reset(90,500);s.setForm(form,false);window.frames=new Set();window.dustSeen=false;window.feetVisible=true;window.sample=()=>{frames.add(s.avatar.frame.name);dustSeen ||=s.feedback.some(f=>f.dot.fillColor===0x967358);feetVisible &&=s.avatar.getBottomCenter().y<s.cameras.main.worldView.bottom-12};s.events.on('postupdate',sample)},form);
 await p.keyboard.down('ArrowRight');await p.waitForTimeout(550);await p.keyboard.up('ArrowRight');
 const result=await p.evaluate(()=>{m.app.scene.events.off('postupdate',sample);return {frames:frames.size,dustSeen,feetVisible}});check(result.frames>=8,'Leg animation not advancing '+JSON.stringify(result));check(result.dustSeen,'No footstep dust');check(result.feetVisible,'Feet too close to canvas clipping edge');results.push({width,form,reducedMotion,...result});
 }
 await p.evaluate(()=>{m.app.scene.invulnerable=m.app.scene.activeTime+1});await p.waitForTimeout(60);check(await p.evaluate(()=>m.app.scene.protection.type==='Graphics'&&m.app.scene.protection.visible),'Protection marker wrong');
 if(width===820)await p.screenshot({path:'.playwright-mcp/tablet-feet-refined.png'});
 check(!errors.length,errors.join(';'));
 }finally{await c.close()}
 }
 return {passed:true,results};
}
