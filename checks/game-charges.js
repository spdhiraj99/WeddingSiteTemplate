async(host)=>{
  const context=await host.context().browser().newContext({viewport:{width:844,height:390},hasTouch:true});
  const page=await context.newPage();const assert=(ok,message)=>{if(!ok)throw Error(message)};
  try{
    await page.goto('http://127.0.0.1:8080/game/chase.html');await page.evaluate(async()=>window.g=await import('/game/game.js'));
    await page.locator('[data-team="groom"]').click();await page.waitForFunction(()=>g.app.phase==='running'&&!g.app.scene.introRemaining);
    assert(await page.locator('#dash-cooldown').innerText()==='3/3','Round does not start full');
    const result=await page.evaluate(()=>{
      const s=g.app.scene,p=s.player,start=g.app.elapsed;
      s.dash();s.dash();s.dash();const end=p.dashUntil;s.dash();s.refreshHUD();
      const burst=s.dashRefills.length===3&&Math.abs(end-start-1.35)<.001&&p.dashUntil===end&&document.querySelector('#dash').getAttribute('aria-disabled')==='true';
      s.dashRefills=[];p.dashUntil=0;
      g.app.elapsed=10;s.dash();g.app.elapsed=11;s.dash();g.app.elapsed=12;s.dash();
      g.app.elapsed=13.99;s.refreshHUD();const before=s.dashRefills.length===3;
      g.app.elapsed=14;s.refreshHUD();const first=s.dashRefills.length===2&&s.dashRefills[0]===15;
      s.dash();const reused=s.dashRefills.length===3&&s.dashRefills[2]===18;
      g.app.elapsed=15;s.refreshHUD();const second=s.dashRefills.length===2;
      g.app.elapsed=16;s.refreshHUD();const third=s.dashRefills.length===1;
      g.app.elapsed=18;s.refreshHUD();const full=s.dashRefills.length===0;
      g.app.elapsed=start;s.dashRefills=[];p.dashUntil=0;
      s.placeTrap();s.placeTrap();const trap=s.traps.length===1;
      s.dash();g.pauseRound();
      return {burst,before,first,reused,second,third,full,trap,refills:[...s.dashRefills]};
    });
    for(const key of ['burst','before','first','reused','second','third','full','trap'])assert(result[key],`Charge check failed: ${key}`);
    await page.waitForTimeout(250);
    assert(await page.evaluate(expected=>JSON.stringify(g.app.scene.dashRefills)===JSON.stringify(expected),result.refills),'Pause changed recharge deadlines');
    await page.locator('#pause-teams').click();await page.locator('[data-team="bride"]').click();await page.waitForFunction(()=>g.app.phase==='running'&&!g.app.scene.introRemaining);
    assert(await page.locator('#dash-cooldown').innerText()==='3/3','Replay did not restore charges');
    return {passed:true,checks:['three initial charges','rapid triple dash adds full distance','fourth dash blocked','independent staggered refill','refilled charge reusable','pause preserves recharge','trap stays single','new round restores three']};
  }finally{await context.close();}
}
