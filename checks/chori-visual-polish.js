async(host)=>{
 const browser=host.context().browser(),results=[];
 const assert=(value,message)=>{if(!value)throw Error(message)};
 for(const [width,height] of [[320,568],[390,844],[430,932],[844,390]]){
  const context=await browser.newContext({viewport:{width,height},isMobile:true,hasTouch:true,deviceScaleFactor:2});
  try{
   const page=await context.newPage(),errors=[];
   page.on('pageerror',error=>errors.push(error.message));
   await page.goto('http://127.0.0.1:8080/game/');
   for(const lang of ['en','hi','bgc']){
    await page.locator(`[data-lang="${lang}"]`).click();
    const layout=await page.evaluate(()=>{const r=document.querySelector('#start-run').getBoundingClientRect();return {bottom:r.bottom,width:document.documentElement.scrollWidth}});
    assert(layout.width<=width,`Menu overflow: ${width} ${lang}`);
    if(height>width)assert(layout.bottom<=height,`Play below fold: ${width} ${lang} (${layout.bottom})`);
    results.push({width,height,lang,playBottom:layout.bottom});
   }
   await page.locator('#start-run').click();
   await page.evaluate(async()=>{window.polishGame=await import('/game/chori.js')});
   await page.waitForFunction(()=>polishGame.app.phase==='playing');
   await page.evaluate(()=>polishGame.app.scene.setForm(2,false));
   assert(await page.evaluate(()=>{
    const a=document.querySelector('#arena').getBoundingClientRect(),c=document.querySelector('.controls').getBoundingClientRect();
    return a.bottom<=c.top+1&&c.bottom<=innerHeight&&document.documentElement.scrollWidth<=innerWidth&&getComputedStyle(document.querySelector('#play')).touchAction==='none';
   }),`Controls overlap or overflow: ${width}`);
   assert(await page.evaluate(()=>{const s=polishGame.app.scene;return s.gate&&s.gateDoors.length===2&&s.gateDoors.every(d=>!d.body)&&['small','big'].every(k=>{const t=s.textures.get(k);return t.source[0].width===3072&&t.source[0].height===160&&Array.from({length:24},(_,i)=>t.get(i)).every(f=>f.width===128&&f.height===160)})}),'Gate hooks or sprite dimensions');
   assert(errors.length===0,errors.join('\n'));
  }finally{await context.close()}
 }
 return {passed:true,results};
}
