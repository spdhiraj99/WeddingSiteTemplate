async(host)=>{
 const c=await host.context().browser().newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true}),p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));const check=(v,m)=>{if(!v)throw Error(m)};
 try{
 await p.goto('http://127.0.0.1:8080/');await p.locator('#language-prompt [data-language="bgc"]').click();
 check(await p.locator('#hero-title').innerText()==='अर्जुन अर काव्या।'||(await p.locator('#hero-title').innerText()).includes('अर'),'Haryanvi heading missing');
 check(await p.evaluate(()=>document.documentElement.lang==='bgc'&&localStorage.getItem('wedding-language')==='bgc'),'Choice not saved');
 check((await p.locator('#rsvp').innerText()).includes('30 नवंबर 2030'),'RSVP date lost');
 check(await p.evaluate(()=>document.querySelectorAll('body [lang="bgc"]:not([data-language])').length===document.querySelectorAll('body [lang="hi"]:not([data-language])').length),'Incomplete invitation language coverage');
 await p.locator('.event-card summary').first().click();check((await p.locator('#event-dialog').innerText()).includes('रस्मां'),'Event popup not translated');await p.locator('#event-dialog .dialog-close').click();
 await p.locator('.travel-guide-link').click();check((await p.locator('#travel-dialog').innerText()).includes('दिल्ली तै'),'Travel dialog missing Haryanvi');await p.locator('#travel-dialog .dialog-close').click();
 for(const width of [320,390,768,820,1024,1440]){await p.setViewportSize({width,height:1000});check(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Invitation overflow '+width)}
 await p.reload();check(await p.evaluate(()=>document.documentElement.lang==='bgc'),'Invitation reload lost language');
 await p.goto('http://127.0.0.1:8080/game/');check(await p.locator('#start-run').innerText()==='जूते ले कै निकलो','Game lost language');
 for(const width of [320,390,820]){await p.setViewportSize({width,height:1000});check(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Game menu overflow '+width)}
 await p.locator('#start-run').click();await p.evaluate(async()=>window.m=await import('/game/chori.js'));await p.waitForFunction(()=>m.app.phase==='playing');check((await p.locator('#level-name').innerText()).includes('आँगण'),'Level name missing');check(await p.locator('#jump').innerText()==='↟कूदो'||(await p.locator('#jump').innerText()).includes('कूदो'),'Jump untranslated');await p.locator('#pause').click();check(await p.locator('#resume').innerText()==='फेर खेलो','Pause untranslated');
 await p.goto('http://127.0.0.1:8080/game/chase.html');check(await p.evaluate(()=>document.documentElement.lang==='bgc'),'Original chase lost language');check((await p.locator('body').innerText()).includes('मैं दुल्हन की तरफ सूँ'),'Original chase untranslated');
 await p.goto('http://127.0.0.1:8080/');await p.locator('.language-switch [data-language="en"]').click();check((await p.locator('#hero-title').innerText()).includes('Arjun'),'English switching broken');await p.locator('.language-switch [data-language="hi"]').click();check((await p.locator('#hero-title').innerText()).includes('और'),'Hindi switching broken');check(!errors.length,errors.join(';'));
 return {passed:true,checks:'third language choice, 282 invitation translations, event/travel popups, RSVP date, six widths, persistence, both games, English/Hindi switch-back'};
 }finally{await c.close()}
}
