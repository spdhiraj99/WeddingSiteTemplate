async(host)=>{
 const browser=host.context().browser(),c=await browser.newContext({viewport:{width:820,height:1180},isMobile:true,hasTouch:true}),p=await c.newPage();const check=(v,m)=>{if(!v)throw Error(m)};
 try{
 await p.goto('http://127.0.0.1:8080/');await p.locator('#language-prompt [data-language="en"]').click();
 for(const [width,height] of [[320,568],[390,844],[768,1024],[820,1180],[960,1280],[1024,1366]])for(const lang of ['en','hi','bgc']){
 await p.setViewportSize({width,height});await p.locator(`.language-switch [data-language="${lang}"]`).click();await p.evaluate(()=>window.scrollTo(0,document.body.scrollHeight));
 const result=await p.evaluate(()=>{const nav=document.querySelector('.mobile-nav'),r=nav.getBoundingClientRect(),items=[...nav.children].map(e=>e.getBoundingClientRect()),footer=document.querySelector('.site-footer').getBoundingClientRect();return {fixed:getComputedStyle(nav).position==='fixed',bottom:r.bottom,h:innerHeight,left:r.left,right:r.right,w:innerWidth,aligned:items.every(b=>Math.abs(b.top-items[0].top)<1&&Math.abs(b.width-items[0].width)<1&&b.bottom<=r.bottom),footerClear:footer.bottom<=r.top,overflow:document.documentElement.scrollWidth>innerWidth}});
 check(result.fixed&&Math.abs(result.bottom-result.h)<1&&result.left===0&&result.right===width&&result.aligned&&result.footerClear&&!result.overflow,`${width}/${lang} ${JSON.stringify(result)}`);
 }
 // Browser toolbar expansion/collapse changes available height. The dock must remain in view.
 for(const height of [844,700,780,844]){await p.setViewportSize({width:390,height});check(await p.locator('.mobile-nav').evaluate(e=>Math.abs(e.getBoundingClientRect().bottom-innerHeight)<1),'Dock lost after viewport height change')}
 // Simulate a nonzero safe-area value to verify the complete reserved space, not a specific device inset.
 await p.addStyleTag({content:'.mobile-nav{height:112px!important;padding-bottom:34px!important}body{padding-bottom:128px!important}'});await p.evaluate(()=>window.scrollTo(0,document.body.scrollHeight));check(await p.evaluate(()=>document.querySelector('.site-footer').getBoundingClientRect().bottom<=document.querySelector('.mobile-nav').getBoundingClientRect().top),'Safe-area footer obscured');
 await p.locator('.mobile-nav a[href="#events"]').click();await p.locator('.event-card summary').first().click();check(await p.locator('#event-dialog').evaluate(e=>{const r=e.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight}),'Popup clipped');await p.locator('#event-dialog .dialog-close').click();
 await p.setViewportSize({width:820,height:1180});await p.screenshot({path:'.playwright-mcp/invitation-tablet-nav.png'});
 return {passed:true,checks:'six phone/tablet sizes in three languages, equal fixed tabs, footer clearance, changing viewport height, simulated safe area, popup bounds'};
 }finally{await c.close()}
}
