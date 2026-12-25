async(hostPage)=>{
 const ctx=await hostPage.context().browser().newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});const p=await ctx.newPage();const results=[],deaths=[];
 try{await p.goto('http://127.0.0.1:8080/game/');await p.evaluate(async()=>{window.m=await import('/game/chori.js');m.sounds.enabled=false});
 for(let n=0;n<3;n++){
 if(n===0)await p.evaluate(()=>m.startLevel(0));else await p.locator('#next').click();await p.waitForFunction(()=>m.app.phase==='playing');await p.keyboard.down('ArrowRight');let jumping=false,jumpUntil=0,lastX=80;
 const end=Date.now()+await p.evaluate(()=>m.app.scene.level.seconds*m.app.scene.lives*1000+5000);
 while(Date.now()<end){
 const state=await p.evaluate(()=>{const s=m.app.scene;if(!s)return {phase:m.app.phase};const p=s.player,x=p.x,ground=p.body.blocked.down||p.body.touching.down;
 return {phase:m.app.phase,x,ground,y:p.body.bottom,vy:p.body.velocity.y,edge:s.level.gaps.find(([a])=>a>x)?.[0]-x,form:s.form,lives:s.lives,jump:s.level.gaps.some(([a,b])=>a-x<16&&b>x&&a-x> -10)||s.level.crates.some(([a])=>a-x<55&&a-x> -10)||s.guards.getChildren().some(e=>!e.dead&&e.body.bottom>=p.body.bottom-50&&e.body.bottom<=p.body.bottom+120&&e.x-x>0&&e.x-x<(p.body.bottom<490?95:65))};});
 if(['loading','intro','resetting'].includes(state.phase)){await p.waitForTimeout(100);continue;}
 if(state.phase==='over'){results.push({...state,level:n,title:await p.locator('#result-title').textContent()});break;}
 if(state.x<lastX-100){deaths.push({level:n,at:lastX,lives:state.lives});await p.keyboard.up('Space');jumping=false;}lastX=state.x;
 if(!state.ground&&state.vy>0&&state.edge<20&&state.edge>0)await p.keyboard.up('ArrowRight');else await p.keyboard.down('ArrowRight');
 if(jumping&&Date.now()>=jumpUntil){await p.keyboard.up('Space');jumping=false;}
 if(state.ground&&state.jump&&!jumping){await p.keyboard.down('Space');jumping=true;jumpUntil=Date.now()+250;}
 await p.waitForTimeout(40);
 }
 await p.keyboard.up('ArrowRight');await p.keyboard.up('Space');
 if(results.length!==n+1||!['Shoes secured!','The great escape is complete!'].includes(results.at(-1).title))throw Error(JSON.stringify({results,deaths,stalled:await p.evaluate(()=>({phase:m.app.phase,x:m.app.scene?.player.x,y:m.app.scene?.player.y}))}));
 }
 if(results.length!==3||results.some(r=>!['Shoes secured!','The great escape is complete!'].includes(r.title)))throw Error(JSON.stringify(results));return results;
 }finally{await ctx.close()}
}
