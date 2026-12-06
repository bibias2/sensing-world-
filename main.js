{
  const root = document.documentElement;

  /* ---- KO / EN switch ---- */
  const langBtns = document.querySelectorAll('[data-set-lang]');
  const setLang = (l) => {
    root.setAttribute('data-lang', l);
    root.setAttribute('lang', l);
    langBtns.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.setLang === l)));
    try { localStorage.setItem('ss-lang', l); } catch (e) {}
  };
  langBtns.forEach(b => b.addEventListener('click', () => setLang(b.dataset.setLang)));
  setLang(root.getAttribute('data-lang') || 'ko');

  /* ---- top bar: hairline once you scroll, active chapter tab ---- */
  const nav = document.getElementById('nav');
  const onScroll = () => nav.classList.toggle('scrolled', window.scrollY > 8);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const tabs = [...document.querySelectorAll('#tabs a')];
  const chapters = tabs.map(a => document.querySelector(a.getAttribute('href'))).filter(Boolean);
  const chapterIO = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      tabs.forEach(a => {
        const on = a.getAttribute('href') === '#' + e.target.id;
        a.classList.toggle('on', on);
        // Keep the active tab visible inside the tab strip only.
        // (scrollIntoView here also moved the whole page while you were scrolling — that was the jump.)
        if (on) {
          const strip = a.parentElement;
          const l = a.offsetLeft, r = l + a.offsetWidth;
          if (l < strip.scrollLeft) strip.scrollLeft = l - 12;
          else if (r > strip.scrollLeft + strip.clientWidth) strip.scrollLeft = r - strip.clientWidth + 12;
        }
      });
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  chapters.forEach(c => chapterIO.observe(c));

  /* ---- reveal on scroll ---- */
  const revealIO = new IntersectionObserver((entries) => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); revealIO.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('.rv').forEach(el => revealIO.observe(el));

  /* ---- videos: play only while on screen (saves data and battery) ---- */
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const videoIO = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      const v = e.target;
      if (e.isIntersecting && !reduce) { v.play().catch(() => {}); }
      else { v.pause(); }
    });
  }, { threshold: 0.25 });
  document.querySelectorAll('video[data-auto]').forEach(v => videoIO.observe(v));

  /* ---- galleries: previous / next buttons + arrow keys ---- */
  const arrow = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="${d}"/></svg>`;
  document.querySelectorAll('.gal').forEach(gal => {
    const strip = gal.querySelector('.strip');
    const holder = gal.querySelector('.g-btns');
    if (!strip || !holder) return;
    const step = (dir) => {
      const fig = strip.querySelector('figure');
      const w = fig ? fig.getBoundingClientRect().width + 14 : strip.clientWidth * 0.8;
      strip.scrollBy({ left: dir * w, behavior: reduce ? 'auto' : 'smooth' });
    };
    holder.innerHTML =
      `<button class="g-btn" type="button" aria-label="Previous">${arrow('M15 5l-7 7 7 7')}</button>` +
      `<button class="g-btn" type="button" aria-label="Next">${arrow('M9 5l7 7-7 7')}</button>`;
    const [prev, next] = holder.querySelectorAll('button');
    prev.addEventListener('click', () => step(-1));
    next.addEventListener('click', () => step(1));
    strip.tabIndex = 0;
    strip.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
    });
  });

  /* ---- hide any image that fails to load, so no broken icons show ---- */
  document.querySelectorAll('img').forEach(img => {
    img.addEventListener('error', () => { const f = img.closest('figure'); (f || img).style.display = 'none'; });
  });
}
