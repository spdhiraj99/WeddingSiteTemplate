// Geometry checks catch overlaps and misalignment that document overflow alone misses.
async(host)=>{
  const c=await host.context().browser().newContext();const p=await c.newPage();
  const assert=(ok,message)=>{if(!ok)throw Error(message)};
  try{
    await p.setViewportSize({width:390,height:667});
    await p.goto('http://127.0.0.1:8080/');
    assert(await p.locator('#language-prompt').evaluate(e=>e.matches(':modal')&&e.contains(document.activeElement)),'Language chooser must be modal with initial focus');
    for(let i=0;i<2;i++){await p.keyboard.press('Tab');assert(await p.locator('#language-prompt').evaluate(e=>e.contains(document.activeElement)),'Keyboard focus escaped language chooser');}
    await p.keyboard.press('Escape');
    assert(await p.locator('#language-prompt').isHidden(),'Escape did not dismiss language chooser');
    assert(await p.locator('.language-switch [data-language="en"]').evaluate(e=>e===document.activeElement),'Language chooser did not restore focus');
    await p.reload();assert(await p.locator('#language-prompt').isHidden(),'Dismissed chooser reappeared');
    for(const width of [320,390,540,600,760,768,1024,1440])for(const lang of ['en','hi','bgc']){
      await p.setViewportSize({width,height:900});await p.locator(`.language-switch [data-language="${lang}"]`).click();
      const result=await p.evaluate(()=>{
        const cards=[...document.querySelectorAll('.event-card')],first=cards[0].getBoundingClientRect();
        const failures=[];
        cards.forEach((card,i)=>{
          const r=card.getBoundingClientRect();
          if(Math.abs(r.x-first.x)>1||Math.abs(r.width-first.width)>1)failures.push('inconsistent row '+i);
          if(i&&r.top<cards[i-1].getBoundingClientRect().bottom+15)failures.push('overlap '+i);
          for(const cls of ['event-main','event-logistics','event-calendar']){
            const item=card.querySelector('.'+cls),b=item.getBoundingClientRect();
            if(b.left<r.left||b.right>r.right||b.bottom>r.bottom)failures.push('clipped '+i+'/'+cls);
            if(innerWidth<=760&&Math.abs(b.left-card.querySelector('.event-main').getBoundingClientRect().left)>1)failures.push('mobile gutter '+i+'/'+cls);
          }
        });
        const header=[...document.querySelector('.site-header').children].filter(e=>getComputedStyle(e).display!=='none').map(e=>e.getBoundingClientRect());
        for(let i=1;i<header.length;i++)if(header[i].left<header[i-1].right)failures.push('header overlap');
        if(document.documentElement.scrollWidth>innerWidth)failures.push('page overflow');
        return failures;
      });
      assert(result.length===0,`${width}/${lang}: ${result.join(', ')}`);
    }
    await p.setViewportSize({width:1440,height:900});await p.locator('.language-switch [data-language="en"]').click();
    const nav=p.locator('.desktop-nav a').first(),before=await nav.boundingBox();await nav.hover();await p.waitForTimeout(300);
    assert(await nav.evaluate(e=>getComputedStyle(e).textDecorationLine==='none'&&getComputedStyle(e.querySelector('.nav-blossom')).opacity==='1'),'Nav still underlines or wedding accent missing');
    const after=await nav.boundingBox();assert(before.width===after.width&&before.x===after.x,'Nav hover shifts layout');
    await p.keyboard.press('Tab');await nav.focus();
    assert(await nav.evaluate(e=>getComputedStyle(e).outlineStyle!=='none'),'Keyboard focus disappeared');
    await p.setViewportSize({width:390,height:844});await p.locator('[data-event="wedding-celebration"] summary').click();
    const dialog=p.locator('#event-dialog');await dialog.evaluate(e=>e.scrollTop=e.scrollHeight);await p.waitForTimeout(250);
    assert(await dialog.locator('.dialog-close').evaluate(e=>{const r=e.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight}),'Close button disappears while scrolling popup');
    assert(await dialog.locator('a[download]').isVisible(),'Calendar inaccessible in long popup');
    await p.keyboard.press('Escape');
    await p.locator('[data-event="haldi"] summary').click();
    assert(await dialog.evaluate(e=>e.scrollTop===0),'New ceremony retained stale dialog scroll');
    await p.keyboard.press('Escape');
    await p.locator('.travel-guide-link').click();
    const travel=p.locator('#travel-dialog');await travel.evaluate(e=>e.scrollTop=e.scrollHeight);
    assert(await travel.evaluate(e=>e.scrollTop>0),'Travel scroll regression setup failed');
    await p.keyboard.press('Escape');await p.locator('.travel-guide-link').click();
    assert(await travel.evaluate(e=>e.scrollTop===0),'Reopened travel dialog retained stale scroll');
    await p.keyboard.press('Escape');
    await p.emulateMedia({reducedMotion:'reduce'});await p.setViewportSize({width:1440,height:900});await nav.hover();
    assert(await nav.locator('.nav-blossom').evaluate(e=>getComputedStyle(e).transitionDuration==='0s'),'Decoration ignores reduced motion');
    return {passed:true,checks:['aligned non-overlapping event rows','full-width mobile content','header spacing','8 widths in all three languages','SVG hover without layout shift','keyboard focus','scrolling popup close/calendar access','reduced motion']};
  }finally{await c.close();}
}
