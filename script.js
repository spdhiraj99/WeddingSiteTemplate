(() => {
  const languageLinks = document.querySelectorAll('[data-language]');
  const prompt = document.getElementById('language-prompt');
  const storageKey = 'wedding-language';

  function setLanguage(language, remember = true) {
    if (!['en','hi','bgc'].includes(language)) return;
    document.body.classList.remove('no-js');
    document.documentElement.lang = language;
    document.querySelectorAll('body [lang="en"], body [lang="hi"], body [lang="bgc"]').forEach((node) => {
      if (node.hasAttribute('data-language')) return;
      node.hidden = node.lang !== language;
    });
    languageLinks.forEach((link) => {
      if (link.tagName === 'A') {
        if (link.dataset.language === language) link.setAttribute('aria-current', 'true');
        else link.removeAttribute('aria-current');
      }
    });
    if (remember) {
      try { localStorage.setItem(storageKey, language); } catch (_) { /* Storage is optional. */ }
    }
    document.querySelectorAll('[data-label-en]').forEach((node) => {
      node.setAttribute('aria-label', node.dataset[language === 'bgc' ? 'labelBgc' : language === 'hi' ? 'labelHi' : 'labelEn']);
    });
    document.querySelectorAll('[data-alt-en]').forEach((node) => {
      node.alt = node.dataset[language === 'bgc' ? 'altBgc' : language === 'hi' ? 'altHi' : 'altEn'];
    });
    if (prompt) {
      const focusWasInside = prompt.contains(document.activeElement);
      if (prompt.open) prompt.close();
      prompt.hidden = true;
      if (focusWasInside) document.querySelector(`.language-switch [data-language="${language}"]`)?.focus({ preventScroll: true });
    }
  }

  languageLinks.forEach((control) => {
    control.addEventListener('click', (event) => {
      event.preventDefault();
      setLanguage(control.dataset.language);
    });
  });

  function dismissLanguagePrompt() {
    if (prompt.open) prompt.close();
    prompt.hidden = true;
    document.querySelector('.language-switch [aria-current]')?.focus({ preventScroll: true });
    try { sessionStorage.setItem(`${storageKey}-prompt-dismissed`, '1'); } catch (_) { /* Optional. */ }
  }
  document.querySelector('[data-dismiss]')?.addEventListener('click', dismissLanguagePrompt);
  prompt?.addEventListener('cancel', (event) => {
    event.preventDefault();
    dismissLanguagePrompt();
  });

  let savedLanguage = null;
  let dismissed = false;
  try {
    savedLanguage = localStorage.getItem(storageKey);
    dismissed = sessionStorage.getItem(`${storageKey}-prompt-dismissed`) === '1';
  } catch (_) { /* The default English page remains usable. */ }
  if (!['en','hi','bgc'].includes(savedLanguage)) savedLanguage = null;
  setLanguage(savedLanguage || 'en', false);
  if (!savedLanguage && !dismissed && prompt) {
    prompt.hidden = false;
    prompt.showModal();
    prompt.querySelector('[data-language]')?.focus();
  }

  // Each little flourish is deliberate, brief, and initiated by the guest.
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const stack = document.getElementById('photo-stack');
  const shuffle = document.querySelector('.photo-shuffle');
  shuffle?.setAttribute('aria-pressed', 'false');
  shuffle?.addEventListener('click', () => {
    const shuffled = stack.classList.toggle('is-shuffled');
    shuffle.setAttribute('aria-pressed', String(shuffled));
  });

  let dholTimer;
  const dhol = document.querySelector('.dhol-play');
  dhol?.addEventListener('click', () => {
    clearTimeout(dholTimer);
    dhol.classList.remove('is-playing');
    // Restart the short CSS beat even if clicked again mid-animation.
    void dhol.offsetWidth;
    dhol.classList.add('is-playing');
    dholTimer = setTimeout(() => dhol.classList.remove('is-playing'), 1400);
  });

  const flower = document.querySelector('.flower-play');
  let flowerTimer;
  flower?.addEventListener('click', () => {
    if (flower.classList.contains('is-playing')) return;
    flower.classList.add('is-playing');
    const bounds = flower.getBoundingClientRect();
    if (!reduceMotion.matches) {
      for (let i = 0; i < 14; i++) {
        const petal = document.createElement('span');
        petal.className = 'petal';
        petal.setAttribute('aria-hidden', 'true');
        petal.style.left = `${bounds.left + bounds.width / 2}px`;
        petal.style.top = `${bounds.top + bounds.height / 3}px`;
        const angle = (i / 14) * Math.PI * 2;
        const distance = 65 + Math.random() * 100;
        petal.style.setProperty('--dx', `${Math.cos(angle) * distance}px`);
        petal.style.setProperty('--dy', `${Math.sin(angle) * distance + 90}px`);
        petal.style.setProperty('--spin', `${i * 63}deg`);
        if (i % 3 === 0) petal.style.background = '#b6472b';
        document.body.append(petal);
        setTimeout(() => petal.remove(), 1250);
      }
    }
    clearTimeout(flowerTimer);
    flowerTimer = setTimeout(() => flower.classList.remove('is-playing'), 1400);
  });
  // Native dialog supplies focus containment and Escape; details remain the no-JS fallback.
  const eventDialog = document.getElementById('event-dialog');
  let dialogTrigger;
  if (eventDialog && typeof eventDialog.showModal === 'function') {
    document.querySelectorAll('.event-card summary').forEach((trigger) => {
      trigger.setAttribute('aria-haspopup', 'dialog');
      trigger.setAttribute('aria-controls', 'event-dialog');
      trigger.addEventListener('click', (event) => {
        event.preventDefault();
        const card = trigger.closest('.event-card');
        dialogTrigger = trigger;
        eventDialog.querySelector('#event-dialog-title').replaceChildren(...[...card.querySelector('h3').childNodes].map(node => node.cloneNode(true)));
        eventDialog.querySelector('.dialog-art').replaceChildren(card.querySelector('.ink-icon').cloneNode(true));
        const content = eventDialog.querySelector('.dialog-content');
        content.replaceChildren();
        for (const selector of ['.event-subtitle', '.event-date', '.event-programme', 'details > p', '.event-logistics', '.event-calendar']) {
          card.querySelectorAll(selector).forEach(node => content.append(node.cloneNode(true)));
        }
        eventDialog.showModal();
        eventDialog.scrollTop = 0;
        document.body.classList.add('dialog-open');
      });
    });
    eventDialog.querySelector('.dialog-close').addEventListener('click', () => eventDialog.close());
    eventDialog.addEventListener('click', (event) => {
      const bounds = eventDialog.getBoundingClientRect();
      if (event.target === eventDialog && (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom)) eventDialog.close();
    });
    eventDialog.addEventListener('close', () => {
      document.body.classList.remove('dialog-open');
      dialogTrigger?.focus({ preventScroll: true });
    });
  }

  // Move the same travel content into a modal; without JS it remains on the page.
  const travelDialog = document.getElementById('travel-dialog');
  const travelGuide = document.getElementById('travel-guide');
  const travelTrigger = document.querySelector('.travel-guide-link');
  if (travelDialog && typeof travelDialog.showModal === 'function') {
    travelDialog.append(travelGuide);
    const tabs = [...travelGuide.querySelectorAll('[role="tab"]')];
    travelGuide.querySelector('.travel-tabs').hidden = false;
    function selectRoute(tab, focus = false) {
      tabs.forEach(item => {
        const selected = item === tab;
        item.setAttribute('aria-selected', String(selected));
        item.tabIndex = selected ? 0 : -1;
        const panel = document.getElementById(item.getAttribute('aria-controls'));
        panel.hidden = !selected;
        panel.setAttribute('role', 'tabpanel');
        panel.setAttribute('aria-labelledby', item.id);
        panel.tabIndex = 0;
      });
      if (focus) tab.focus();
    }
    tabs.forEach((tab, index) => {
      tab.addEventListener('click', () => selectRoute(tab));
      tab.addEventListener('keydown', event => {
        let next;
        if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
        if (event.key === 'ArrowLeft') next = (index + tabs.length - 1) % tabs.length;
        if (event.key === 'Home') next = 0;
        if (event.key === 'End') next = tabs.length - 1;
        if (next !== undefined) { event.preventDefault(); selectRoute(tabs[next], true); }
      });
    });
    selectRoute(tabs[0]);
    travelTrigger.setAttribute('aria-haspopup', 'dialog');
    travelTrigger.setAttribute('aria-controls', 'travel-dialog');
    travelTrigger.addEventListener('click', event => {
      event.preventDefault(); travelDialog.showModal();
      travelDialog.scrollTop = 0;
      document.body.classList.add('dialog-open');
    });
    travelDialog.querySelector('.dialog-close').addEventListener('click', () => travelDialog.close());
    travelDialog.addEventListener('close', () => {
      document.body.classList.remove('dialog-open'); travelTrigger.focus({preventScroll:true});
    });
  }

  // A few pixels of mouse-follow depth; no scroll interception, touch movement, or endless loop.
  const depthEnabled = window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
  const collage = document.querySelector('.hero-collage');
  let depthFrame;
  function resetDepth() {
    cancelAnimationFrame(depthFrame);
    stack.style.translate = '';
  }
  collage?.addEventListener('pointermove', (event) => {
    if (!depthEnabled.matches || event.pointerType !== 'mouse') return;
    const box = collage.getBoundingClientRect();
    const x = ((event.clientX - box.left) / box.width - .5) * 10;
    const y = ((event.clientY - box.top) / box.height - .5) * 8;
    cancelAnimationFrame(depthFrame);
    depthFrame = requestAnimationFrame(() => { stack.style.translate = `${x}px ${y}px`; });
  });
  collage?.addEventListener('pointerleave', resetDepth);
  depthEnabled.addEventListener('change', resetDepth);

  const backToTop = document.getElementById('back-to-top');
  const topObserver = new IntersectionObserver(([entry]) => {
    backToTop.hidden = entry.isIntersecting || entry.boundingClientRect.top > 0;
  });
  topObserver.observe(document.querySelector('.site-header'));
  backToTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: reduceMotion.matches ? 'instant' : 'smooth' });
    document.querySelector('.wordmark')?.focus({ preventScroll: true });
  });
})();
