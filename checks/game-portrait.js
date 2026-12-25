async(host)=>{
 const c=await host.context().browser().newContext({isMobile:true,hasTouch:true});
 const p=await c.newPage();const errors=[];p.on('pageerror',e=>errors.push(e.message));
 const assert=(v,m)=>{if(!v)throw Error(m)};
 const layouts=[];
 try {
  for(const [width,height] of [[320,568],[390,667],[390,844],[430,932]])for(const lang of ['en','hi']) {
   await p.setViewportSize({width,height});await p.goto('http://127.0.0.1:8080/game/chase.html');
   await p.evaluate(language=>localStorage.setItem('wedding-language',language),lang);await p.reload();
   await p.locator('#difficulty').selectOption('hard');
   await p.locator('[data-team="bride"]').click();
   await p.evaluate(async()=>window.testGame=await import('/game/game.js'));
   await p.waitForFunction(()=>testGame.app.phase==='running'&&testGame.app.scene.introRemaining===0);
   const geometry=await p.evaluate(async()=>{
    const r=await import('/game/rules.mjs');const b=document.querySelector('canvas').getBoundingClientRect();
    const controls=['#joystick','#dash','#stun'].map(s=>{const a=document.querySelector(s).getBoundingClientRect();return {top:a.top,bottom:a.bottom,left:a.left,right:a.right,width:a.width}});
    return {portrait:r.HEIGHT>r.WIDTH,board:{top:b.top,bottom:b.bottom,width:b.width,height:b.height},controls,overflow:document.documentElement.scrollWidth>innerWidth,actors:testGame.app.scene.actors.every(a=>r.walkable(...r.cell(a)))};
   });
   assert(geometry.portrait,'Arena not portrait');assert(geometry.actors,'An actor spawned inside a wall');assert(!geometry.overflow,'Horizontal overflow');
   assert(geometry.board.width>=200&&geometry.board.height>geometry.board.width,'Arena too small');
   for(const control of geometry.controls)assert(control.top>=geometry.board.bottom-1&&control.bottom<=height&&control.left>=0&&control.right<=width&&control.width>=58,'Controls obscure the arena or escape the viewport');
   await p.locator('#pause').click();await p.locator('#resume').click();assert(await p.evaluate(()=>testGame.app.phase==='running'),'Portrait cannot resume');
   const joy=await p.locator('#joystick').boundingBox();
   await p.mouse.move(joy.x+joy.width*.8,joy.y+joy.height/2);await p.mouse.down();
   assert(await p.evaluate(()=>testGame.app.input==='right'),'Joystick did not steer on touch-down');
   await p.mouse.move(joy.x+joy.width/2,joy.y+joy.height/2-5);
   assert(await p.evaluate(()=>testGame.app.input==='up'),'Small joystick motion did not update direction');
   await p.mouse.up();
   assert(await p.evaluate(()=>testGame.app.input===null),'Joystick release left stale input');
   const before=await p.evaluate(()=>testGame.app.scene.dashRefills.length);await p.locator('#dash').tap();assert(await p.evaluate(n=>testGame.app.scene.dashRefills.length>n,before),'Touch dash failed');
   layouts.push({width,height,lang,board:geometry.board});
  }
  await p.setViewportSize({width:844,height:390});await p.reload();await p.locator('[data-team="groom"]').click();
  await p.evaluate(async()=>window.testGame=await import('/game/game.js'));
   await p.waitForFunction(()=>testGame.app.phase==='running'&&testGame.app.scene.introRemaining===0);
  assert(await p.evaluate(async()=>{const r=await import('/game/rules.mjs');return r.WIDTH>r.HEIGHT}),'Landscape arena not restored');
  assert(errors.length===0,errors.join('\n'));return {passed:true,layouts};
 } finally {await c.close();}
}
