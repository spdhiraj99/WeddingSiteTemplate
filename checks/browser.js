// Run this function with an existing Playwright page and the local preview server.
// No production dependencies; the browser tool can load this file directly.
async (hostPage) => {
  const testContext = await hostPage.context().browser().newContext();
  const page = await testContext.newPage();
  try {
  const assert = (condition, message) => { if (!condition) throw new Error(message); };
  const baseURL = 'http://127.0.0.1:8080';
  await page.goto(baseURL);
  await page.evaluate(() => { localStorage.clear(); sessionStorage.clear(); });
  await page.reload();
  assert(await page.locator('#language-prompt').isVisible(), 'First-visit choice is missing');
  await page.locator('#language-prompt [data-language="en"]').click();
  const layout = [];
  for (const width of [320, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const language of ['en', 'hi']) {
      await page.locator(`.language-switch [data-language="${language}"]`).click();
      assert(await page.locator('html').getAttribute('lang') === language, 'Language did not change');
      for (const control of ['en', 'hi']) {
        assert(await page.locator(`.language-switch [data-language="${control}"]`).isVisible(), 'Switch-back control was hidden');
      }
      const fits = await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth);
      assert(fits, `Horizontal overflow: ${width}px / ${language}`);
      layout.push(`${width}/${language}`);
    }
  }
  await page.reload();
  assert(await page.locator('html').getAttribute('lang') === 'hi', 'Saved language was lost');
  assert(await page.locator('.flower-play').getAttribute('aria-label') === 'गेंदे की कुछ पंखुड़ियाँ बिखेरें', 'Illustration label was not translated');
  await page.locator('.language-switch [data-language="en"]').click();
  await page.locator('.photo-shuffle').focus();
  await page.keyboard.press('Enter');
  assert(await page.locator('.photo-shuffle').getAttribute('aria-pressed') === 'true', 'Keyboard photo shuffle failed');
  await page.locator('.event-card summary').first().focus();
  await page.keyboard.press('Enter');
  assert(await page.locator('#event-dialog').evaluate(e => e.open), 'Keyboard event popup failed');
  assert(await page.locator('#event-dialog').innerText().then(text => text.includes('Haldi')), 'Wrong popup content');
  await page.keyboard.press('Escape');
  assert(await page.locator('.event-card summary').first().evaluate(e => e === document.activeElement), 'Popup did not restore focus');
  const haldi = page.locator('[data-event="haldi"]');
  assert(await page.locator('.personal-plan, .plan-explainer, .attendance-toggle, .calendar-marker').count()===0,'Removed guest-plan UI remains');
  const [download] = await Promise.all([page.waitForEvent('download'), haldi.locator('a[download]').click()]);
  assert(download.suggestedFilename() === 'haldi.ics', 'Wrong calendar file');
  assert(await page.evaluate(()=>localStorage.getItem('wedding-guest-plan-v1'))===null,'Calendar click stores guest-plan state');
  assert(await page.locator('.call-link').first().getAttribute('href') === 'tel:+12025550101', 'Wrong phone destination');
  assert(await page.locator('.call-link').nth(1).getAttribute('href') === 'tel:+12025550102', 'Wrong host phone');
  const celebration=page.locator('[data-event="wedding-celebration"]');
  assert(await celebration.locator('.event-programme li').count()===5,'Combined programme incomplete');
  await celebration.locator('summary').click();
  assert(await page.locator('#event-dialog .event-programme li').count()===5,'Popup omitted combined programme');
  assert((await page.locator('#event-dialog').innerText()).includes('FROM 4:30 PM'),'Popup start time incorrect');
  await page.keyboard.press('Escape');
  const [celebrationDownload]=await Promise.all([page.waitForEvent('download'),celebration.locator('a[download]').click()]);
  assert(celebrationDownload.suggestedFilename()==='wedding-celebration.ics','Combined calendar missing');
  const expectedSchedule={haldi:'WEDNESDAY · 18 DEC · 9:15 AM',janeu:'WEDNESDAY · 18 DEC · 12:15 PM',mehendi:'WEDNESDAY · 18 DEC · 4:15 PM',bhaat:'THURSDAY · 19 DEC · 11:15 AM','lagan-tilak':'THURSDAY · 19 DEC · 3:15 PM',preetibhoj:'THURSDAY · 19 DEC · 5:15 PM',sangeet:'THURSDAY · 19 DEC · 7:15 PM',nikasi:'FRIDAY · 20 DEC · 1:15 PM',baraat:'FRIDAY · 20 DEC · 4:15 PM','wedding-celebration':'FRIDAY · 20 DEC · FROM 4:30 PM'};
  for(const [id,when] of Object.entries(expectedSchedule))assert(await page.locator(`[data-event="${id}"] .event-date [lang="en"]`).innerText()===when,`Schedule mismatch: ${id}`);
  for(const id of Object.keys(expectedSchedule)) {
    const wedding=id==='wedding-celebration',card=page.locator(`[data-event="${id}"]`);
    const location=card.locator('.event-logistics a');
    assert(await location.getAttribute('href')===(wedding?'https://example.org/garden':'https://example.org/courtyard'),`Wrong map: ${id}`);
    assert((await location.innerText()).includes(wedding?'Rose Garden, Udaipur':'Courtyard, Udaipur'),`Wrong venue: ${id}`);
    const wear=id==='haldi'?'Pink':id==='mehendi'?'Green':id==='janeu'?'Ladies: orange or yellow':'Your choice';
    assert((await card.locator('.event-logistics').innerText()).toLowerCase().includes(wear.toLowerCase()),`Wrong outfit: ${id}`);
    if(id==='janeu')assert((await card.locator('.wear-value').innerText()).includes('Men: white'),'Janeu men outfit missing');
  }
  const baraat=page.locator('[data-event="baraat"]');
  assert((await baraat.innerText()).includes('4:15 PM')&&(await baraat.innerText()).includes('Main Gate, Courtyard'),'Baraat departure details missing');
  const wedding = await (await page.request.get(baseURL + '/calendar/wedding.ics')).text();
  assert(wedding.includes('DTSTART;VALUE=DATE:20301220') && wedding.includes('DTEND;VALUE=DATE:20301221'), 'Wrong all-day calendar boundaries');
  const sample = await (await page.request.get(baseURL + '/calendar/haldi.ics')).text();
  assert(sample.includes('DTSTART:20301218T034500Z') && sample.includes('STATUS:CONFIRMED') && !sample.includes('[SAMPLE]'), 'Confirmed time or status is incorrect');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.locator('.flower-play').click();
  assert(await page.locator('.petal').count() === 14, 'Petal burst did not run');
  await page.waitForTimeout(1500);
  assert(await page.locator('.petal').count() === 0, 'Petals were not cleaned up');
  await page.locator('.dhol-play').click();
  assert(await page.locator('.dhol-play').evaluate(e => e.classList.contains('is-playing')), 'Dhol did not respond');
  await page.waitForTimeout(1500);
  assert(await page.locator('.dhol-play').evaluate(e => !e.classList.contains('is-playing')), 'Dhol did not stop');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.locator('.flower-play').click();
  assert(await page.locator('.petal').count() === 0, 'Petals ignored reduced motion');
  assert(await page.locator('.print-front').evaluate(e => getComputedStyle(e).transitionDuration) === '0s', 'Photo animation ignored reduced motion');
  assert(await page.locator('.event-card').count() === 10, 'A ceremony is missing');
  assert(await page.locator('#rsvp a.rsvp-link').getAttribute('href') === 'https://example.org/rsvp', 'RSVP responder link is incorrect');
  assert(await page.locator('.notice-rsvp a').getAttribute('href') === 'https://example.org/rsvp', 'Deadline notice must link to the RSVP form');
  assert(await page.locator('#rsvp a.rsvp-link').getAttribute('target') === '_blank', 'RSVP should preserve the invitation in its tab');
  assert(await page.locator('#rsvp [aria-disabled], #rsvp form').count() === 0, 'RSVP is disabled or submits locally');
  const offline = await page.context().browser().newContext({ javaScriptEnabled: false, viewport: { width: 320, height: 740 } });
  try {
    const fallback = await offline.newPage();
    await fallback.goto(baseURL);
    assert(await fallback.locator('h1 [lang="en"]').isVisible(), 'No-JS English disappeared');
    assert(await fallback.locator('h1 [lang="hi"]').isVisible(), 'No-JS Hindi disappeared');
    assert(await fallback.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), 'No-JS overflow');
  } finally { await offline.close(); }
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto(baseURL);
  return { passed: true, layouts: layout, checks: ['language/persistence', 'keyboard/shuffle/popup', 'guest-plan removal', 'calendar download without tracking', 'telephone link', 'petal cleanup', 'dhol cleanup', 'reduced motion', 'ten events including the combined wedding celebration', 'RSVP responder link', 'no-JS'] };
  } finally { await testContext.close(); }
}
