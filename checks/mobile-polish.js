async(host)=>{
 const c=await host.context().browser().newContext({hasTouch:true});const p=await c.newPage();
 const assert=(ok,m)=>{if(!ok)throw Error(m)};
 try {
  const requests=[];p.on('request',r=>requests.push(r.url()));
  await p.goto('http://127.0.0.1:8080/');await p.locator('#language-prompt [data-language="en"]').click();await p.evaluate(()=>document.fonts.ready);
  assert(await p.evaluate(()=>document.fonts.check('16px "Space Grotesk"')&&document.fonts.check('12px "Space Mono"')),'Local fonts not loaded');
  for(const width of [320,390,540,760])for(const lang of ['en','hi']) {
   await p.setViewportSize({width,height:844});await p.locator(`.language-switch [data-language="${lang}"]`).click();
   for(const id of ['haldi','janeu','mehendi']) {
    const row=p.locator(`[data-event="${id}"] .wear-row`);
    assert(await row.evaluate(e=>{const label=e.querySelector('b').getBoundingClientRect(),value=e.querySelector('.wear-value').getBoundingClientRect(),r=e.getBoundingClientRect();return value.left>=label.right+5&&value.right<=r.right+1&&Math.abs(label.top-value.top)<2}),`Wear alignment ${width}/${lang}/${id}`);
    assert(await row.locator('.shade-strip').evaluateAll(es=>es.every(e=>{const r=e.getBoundingClientRect(),v=e.closest('.wear-value').getBoundingClientRect();return r.right<=v.right+1&&r.left>=v.left})),`Palette overflow ${width}/${lang}/${id}`);
   }
   assert(await p.locator('.mobile-nav .nav-game').isVisible(),'Game tab missing');
  }
  await p.setViewportSize({width:390,height:844});await p.evaluate(()=>scrollTo(0,0));
  const photo=await p.locator('.photo-shuffle').boundingBox();await p.touchscreen.tap(photo.x+photo.width/2,photo.y+photo.height/2);
  assert(await p.locator('#photo-stack').evaluate(e=>e.classList.contains('is-shuffled')),'Photo tap failed');
  await p.locator('.photo-shuffle').focus();await p.keyboard.press('Enter');
  assert(await p.locator('.photo-shuffle').getAttribute('aria-pressed')==='false','Keyboard toggle failed');
  assert((await p.locator('.photo-shuffle').innerText())==='','Old photo text remains');
  assert(await p.locator('.photo-shuffle').evaluate(e=>getComputedStyle(e,'::after').content==='none'),'Visible photo-cycle badge remains');
  assert(await p.locator('.mobile-nav .nav-game').getAttribute('href')==='game/','Wrong game link');
  assert(!requests.some(u=>u.includes('/game/')),'Invitation loads game resources');
  return {passed:true,checks:['local fonts loaded','outfit labels and palettes in 8 mobile/language layouts','portrait touch and keyboard activation','game tab without engine downloads']};
 }finally{await c.close()}
}
