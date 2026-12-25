// Calendar destinations, portrait-first layout and accessible travel guide.
async(host)=>{
 const c=await host.context().browser().newContext();const p=await c.newPage();
 const assert=(ok,message)=>{if(!ok)throw Error(message)};
 try {
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto('http://127.0.0.1:8080/');await p.locator('#language-prompt [data-language="en"]').click();
  for(const width of [320,390,540,600,760,768,1024,1440]) {
   await p.setViewportSize({width,height:844});
   for(const language of ['en','hi']) {
    await p.locator(`.language-switch [data-language="${language}"]`).click();
    await p.evaluate(()=>scrollTo(0,0));
    const boxes=await p.evaluate(()=>{
     const box=s=>{const r=document.querySelector(s).getBoundingClientRect();return {top:r.top,bottom:r.bottom,left:r.left,right:r.right}};
     return {name:box('#hero-title'),photo:box('.photo-window'),details:box('.hero-details'),shuffle:box('.photo-shuffle'),bottom:box('.hero-bottom'),badge:box('.date-sticker'),charm:box('.flower-play')};
    });
    if(width<=760) {
     assert(boxes.photo.top>=boxes.name.bottom-20,'Photo precedes name');
     assert(boxes.photo.bottom<760,`Portrait needs scrolling: ${width}/${language}`);
     assert(boxes.details.top>boxes.photo.bottom, 'Copy before photo');
    }
    assert(boxes.shuffle.bottom<=boxes.bottom.top+2,`Shuffle overlaps bottom: ${width}/${language}`);
    assert(!(boxes.badge.left<boxes.charm.right&&boxes.badge.right>boxes.charm.left&&boxes.badge.top<boxes.charm.bottom&&boxes.badge.bottom>boxes.charm.top),`Charm covers badge: ${width}/${language}`);
    assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Overflow');
   }
  }
  await p.locator('.language-switch [data-language="en"]').click();
  await p.locator('.calendar-choices summary').click();
  const urls=await p.locator('.google-calendar').evaluateAll(es=>es.map(e=>({id:e.dataset.calendarId,url:e.href})));
  assert(urls.length===11,'Missing calendar options');
  for(const {id,url} of urls) {
   const q=new URL(url).searchParams;
   assert(q.get('action')==='TEMPLATE'&&q.get('ctz')==='Asia/Kolkata','Calendar timezone missing');
   assert(q.get('details').includes('Map: https://'),'Missing venue map');
   if(id==='wedding')assert(q.get('dates')==='20301220/20301221','Wrong day');
   if(id==='wedding-celebration')assert(q.get('dates').startsWith('20301220T110000Z/'),'Wrong celebration time');
  }
  const master=await(await p.request.get('http://127.0.0.1:8080/calendar/all-events.ics')).text();
  assert(master.split('BEGIN:VEVENT').length===11,'Incomplete master itinerary');
  await p.setViewportSize({width:390,height:844});
  await p.locator('.travel-guide-link').click();await p.waitForTimeout(300);
  assert(await p.locator('#travel-dialog').evaluate(e=>e.open),'Travel modal did not open');
  await p.locator('#tab-delhi').focus();await p.keyboard.press('ArrowRight');
  assert(await p.locator('#tab-jaipur').getAttribute('aria-selected')==='true','Keyboard tab navigation failed');
  assert(await p.locator('#from-delhi').isHidden()&&await p.locator('#from-jaipur').isVisible(),'Wrong panel');
  await p.locator('#travel-dialog').evaluate(e=>e.scrollTop=e.scrollHeight);
  assert(await p.locator('#travel-dialog .dialog-close').evaluate(e=>e.getBoundingClientRect().top>=0),'Travel close scrolled away');
  await p.keyboard.press('Escape');
  assert(await p.locator('.travel-guide-link').evaluate(e=>e===document.activeElement),'Travel focus not restored');
  await p.locator('.language-switch [data-language="hi"]').click();await p.locator('.travel-guide-link').click();
  assert((await p.locator('#from-jaipur').innerText()).includes('उदयपुर'),'Hindi route missing');
  await p.keyboard.press('Escape');
  assert(errors.length===0,errors.join(';'));
  const nojs=await host.context().browser().newContext({javaScriptEnabled:false});
  try { const n=await nojs.newPage();await n.goto('http://127.0.0.1:8080/');assert(await n.locator('#from-delhi').isVisible()&&await n.locator('#from-jaipur').isVisible(),'No-JS routes missing'); }finally{await nojs.close()}
  return {passed:true,checks:['portraits in first phone viewport','no badge or shuffle overlap in 16 layouts','11 prefilled calendar links','10-event master','travel tabs and keyboard focus','Hindi routes','no-JS travel fallback','no browser errors']};
 }finally{await c.close()}
}
