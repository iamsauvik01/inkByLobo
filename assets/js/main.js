/* =========================================================
   INK BY LOBO — interactions
   GSAP + ScrollTrigger + SplitText + Flip, Lenis smooth scroll
   ========================================================= */
(() => {
  'use strict';

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const html = document.documentElement;
  const page = document.body.dataset.page;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouch = matchMedia('(hover: none)').matches;
  const WA = '917630856430';

  gsap.registerPlugin(ScrollTrigger, SplitText, CustomEase, Flip);
  CustomEase.create('ink', '0.7,0,0.2,1');
  CustomEase.create('out', '0.16,1,0.3,1');
  gsap.defaults({ ease: 'out' });

  /* ---------------- smooth scroll ---------------- */
  let lenis = null;
  if (!reduce) {
    lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 1, touchMultiplier: 1.4 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  const lock = (on) => { if (lenis) on ? lenis.stop() : lenis.start(); else document.body.style.overflow = on ? 'hidden' : ''; };
  const scrollToEl = (target, immediate) => {
    if (!target) return;
    if (lenis) lenis.scrollTo(target, { offset: 0, duration: 1.6, immediate: !!immediate, force: true });
    else target.scrollIntoView({ behavior: immediate ? 'auto' : 'smooth' });
  };

  /* ---------------- clock + open status ---------------- */
  const istParts = () => {
    const p = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', weekday: 'short', hour12: false }).formatToParts(new Date());
    const get = (t) => (p.find((x) => x.type === t) || {}).value;
    return { h: +get('hour') % 24, m: +get('minute'), wd: get('weekday') };
  };
  const tick = () => {
    const { h, m, wd } = istParts();
    const hh = String(h).padStart(2, '0'), mm = String(m).padStart(2, '0');
    $$('[data-clock]').forEach((el) => (el.textContent = `${hh}:${mm}`));
    const open = wd !== 'Sun' && h >= 11 && h < 20;
    $$('[data-open]').forEach((el) => {
      el.classList.toggle('is-open', open);
      const t = $('[data-open-text]', el);
      if (t) t.textContent = open ? `Open now — until 20:00 IST` : (wd === 'Sun' ? 'Closed today — by appointment' : (h < 11 ? 'Opens 11:00 IST' : 'Closed — opens 11:00 IST'));
    });
  };
  tick(); setInterval(tick, 15000);
  $$('[data-year]').forEach((el) => (el.textContent = new Date().getFullYear()));

  /* ---------------- page transition ---------------- */
  const pt = $('.pt');
  const ptRed = $('.pt__layer--red');
  const ptInk = $('.pt__layer--ink');
  const ptLabel = $('.pt__label');
  // normalise: GSAP would otherwise read the CSS translateY(100%) as a px offset
  gsap.set([ptRed, ptInk], { y: 0, yPercent: html.classList.contains('is-arriving') ? 0 : 100 });
  const labels = {
    index: 'Ink <em>by</em> Lobo',
    studios: 'The <em>studios</em>',
    academy: 'The <em>academy</em>',
  };
  const keyOf = (path) => { const m = path.match(/([\w-]+)\.html$/); return m ? m[1] : 'index'; };

  const leave = (href) => {
    const key = keyOf(new URL(href, location.href).pathname);
    ptLabel.innerHTML = labels[key] || 'Ink';
    sessionStorage.setItem('ibl-pt', key);
    lock(true);
    gsap.set(pt, { pointerEvents: 'all' });
    gsap.timeline({ onComplete: () => { location.href = href; } })
      .fromTo(ptRed, { yPercent: 100 }, { yPercent: 0, duration: 0.75, ease: 'ink' })
      .fromTo(ptInk, { yPercent: 100 }, { yPercent: 0, duration: 0.75, ease: 'ink' }, 0.1)
      .fromTo(ptLabel, { yPercent: 120 }, { yPercent: 0, duration: 0.7, ease: 'out' }, 0.45)
      .to({}, { duration: 0.1 });
  };

  const arrive = () => {
    const key = sessionStorage.getItem('ibl-pt');
    sessionStorage.removeItem('ibl-pt');
    ptLabel.innerHTML = labels[key] || labels[page === 'home' ? 'index' : page] || 'Ink';
    const tl = gsap.timeline({
      onComplete: () => { html.classList.remove('is-arriving'); gsap.set(pt, { pointerEvents: 'none' }); gsap.set([ptRed, ptInk], { yPercent: 100 }); },
    });
    tl.set([ptRed, ptInk], { yPercent: 0 })
      .to(ptLabel, { yPercent: -120, duration: 0.55, ease: 'ink' }, 0.15)
      .to(ptInk, { yPercent: -100, duration: 0.85, ease: 'ink' }, 0.35)
      .to(ptRed, { yPercent: -100, duration: 0.85, ease: 'ink' }, 0.45);
    return tl;
  };

  window.addEventListener('pageshow', (e) => {
    if (e.persisted) {
      sessionStorage.removeItem('ibl-pt');
      html.classList.remove('is-arriving');
      gsap.set([ptRed, ptInk], { yPercent: 100 });
      gsap.set(pt, { pointerEvents: 'none' });
      lock(false);
    }
  });

  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    if (a.target === '_blank' || a.hasAttribute('download')) return;
    const raw = a.getAttribute('href');
    if (/^(tel:|mailto:|https?:)/.test(raw)) return;
    const url = new URL(a.href, location.href);
    const samePage = url.pathname === location.pathname;
    if (samePage && url.hash) {
      e.preventDefault();
      closeMenu();
      scrollToEl($(url.hash));
      return;
    }
    if (samePage && !url.hash) { e.preventDefault(); closeMenu(); scrollToEl(document.body); return; }
    if (!/\.html$/.test(url.pathname)) return;
    e.preventDefault();
    if (reduce) { location.href = a.href; return; }
    closeMenu(true);
    leave(a.href);
  });

  /* ---------------- menu ---------------- */
  const menu = $('.menu');
  const burger = $('.hdr__burger');
  let menuOpen = false;
  function closeMenu(instant) {
    if (!menuOpen) return;
    menuOpen = false;
    html.classList.remove('menu-open');
    burger.setAttribute('aria-expanded', 'false');
    gsap.to(menu, { clipPath: 'inset(0% 0% 100% 0%)', duration: instant ? 0 : 0.8, ease: 'ink', onComplete: () => gsap.set(menu, { visibility: 'hidden' }) });
    lock(false);
  }
  function openMenu() {
    menuOpen = true;
    html.classList.add('menu-open');
    burger.setAttribute('aria-expanded', 'true');
    gsap.set(menu, { visibility: 'visible' });
    gsap.fromTo(menu, { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.9, ease: 'ink' });
    gsap.from($$('.menu__links a', menu), { yPercent: 60, opacity: 0, duration: 0.9, stagger: 0.07, delay: 0.25 });
    lock(true);
  }
  burger && burger.addEventListener('click', () => (menuOpen ? closeMenu() : openMenu()));
  addEventListener('keydown', (e) => { if (e.key === 'Escape') closeMenu(); });

  /* ---------------- cursor ---------------- */
  if (!isTouch) {
    const dot = $('.cursor');
    const badge = $('.cursor-badge');
    const badgeText = $('span', badge);
    const dx = gsap.quickTo(dot, 'x', { duration: 0.12, ease: 'power3' });
    const dy = gsap.quickTo(dot, 'y', { duration: 0.12, ease: 'power3' });
    const bx = gsap.quickTo(badge, 'x', { duration: 0.45, ease: 'power3' });
    const by = gsap.quickTo(badge, 'y', { duration: 0.45, ease: 'power3' });
    addEventListener('mousemove', (e) => { dx(e.clientX); dy(e.clientY); bx(e.clientX); by(e.clientY); }, { passive: true });
    let cur = null;
    document.addEventListener('mouseover', (e) => {
      const t = e.target.closest('[data-lightbox], [data-cursor]');
      const link = e.target.closest('a, button, label, select, input, textarea, .srow');
      if (t !== cur) {
        cur = t;
        if (t) { badgeText.textContent = t.dataset.cursor || 'View'; gsap.to(badge, { scale: 1, duration: 0.5, ease: 'out' }); }
        else gsap.to(badge, { scale: 0, duration: 0.4, ease: 'power3' });
      }
      gsap.to(dot, { scale: t ? 0 : link ? 3.2 : 1, duration: 0.35, ease: 'power3' });
    });
    document.addEventListener('mouseleave', () => gsap.to([dot, badge], { scale: 0, duration: 0.3 }));
  }

  /* ---------------- magnetic ---------------- */
  if (!isTouch && !reduce) {
    $$('.btn, .hdr__book, .duo__go, [data-magnetic]').forEach((el) => {
      const xTo = gsap.quickTo(el, 'x', { duration: 0.6, ease: 'elastic.out(1, 0.4)' });
      const yTo = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'elastic.out(1, 0.4)' });
      el.addEventListener('mousemove', (e) => {
        const r = el.getBoundingClientRect();
        xTo((e.clientX - r.left - r.width / 2) * 0.3);
        yTo((e.clientY - r.top - r.height / 2) * 0.35);
      });
      el.addEventListener('mouseleave', () => { xTo(0); yTo(0); });
    });
  }

  /* ---------------- lazy videos: load + play only in view ---------------- */
  const vio = new IntersectionObserver((entries) => {
    entries.forEach(({ target: v, isIntersecting }) => {
      if (isIntersecting) {
        if (v.dataset.src && !v.src) { v.src = v.dataset.src; v.preload = 'auto'; }
        const p = v.play(); p && p.catch(() => {});
      } else if (!v.paused) v.pause();
    });
  }, { rootMargin: '200px 0px' });
  $$('video').forEach((v) => { v.muted = true; vio.observe(v); });

  /* ---------------- lightbox ---------------- */
  const lb = $('.lb');
  if (lb) {
    const img = $('.lb__stage img', lb);
    const cap = $('.lb__cap', lb);
    const count = $('.lb__count', lb);
    let list = [], idx = 0, open = false;
    const show = (i, dir = 0) => {
      idx = (i + list.length) % list.length;
      const el = list[idx];
      gsap.fromTo(img, { opacity: 0, x: dir * 60 }, { opacity: 1, x: 0, duration: 0.6, ease: 'out' });
      img.src = el.dataset.src;
      img.alt = ($('img', el) || {}).alt || '';
      cap.innerHTML = el.dataset.caption || '';
      count.textContent = `${String(idx + 1).padStart(2, '0')} / ${String(list.length).padStart(2, '0')}`;
    };
    const openLb = (el) => {
      list = $$('[data-lightbox]').filter((x) => x.offsetParent !== null);
      const seen = new Set();
      list = list.filter((x) => (seen.has(x.dataset.src) ? false : seen.add(x.dataset.src)));
      const i = list.findIndex((x) => x.dataset.src === el.dataset.src);
      open = true;
      lb.setAttribute('aria-hidden', 'false');
      lock(true);
      gsap.set(lb, { visibility: 'visible' });
      gsap.to(lb, { opacity: 1, duration: 0.45, ease: 'power2.out' });
      show(Math.max(0, i));
      $('.lb__close', lb).focus({ preventScroll: true });
    };
    const closeLb = () => {
      if (!open) return;
      open = false;
      lb.setAttribute('aria-hidden', 'true');
      gsap.to(lb, { opacity: 0, duration: 0.4, onComplete: () => gsap.set(lb, { visibility: 'hidden' }) });
      lock(false);
    };
    document.addEventListener('click', (e) => {
      const el = e.target.closest('[data-lightbox]');
      if (el) { e.preventDefault(); openLb(el); }
    });
    $('.lb__close', lb).addEventListener('click', closeLb);
    $('.lb__prev', lb).addEventListener('click', () => show(idx - 1, -1));
    $('.lb__next', lb).addEventListener('click', () => show(idx + 1, 1));
    lb.addEventListener('click', (e) => { if (e.target === lb || e.target.classList.contains('lb__stage')) closeLb(); });
    addEventListener('keydown', (e) => {
      if (!open) return;
      if (e.key === 'Escape') closeLb();
      if (e.key === 'ArrowRight') show(idx + 1, 1);
      if (e.key === 'ArrowLeft') show(idx - 1, -1);
    });
    let sx = 0;
    lb.addEventListener('touchstart', (e) => (sx = e.touches[0].clientX), { passive: true });
    lb.addEventListener('touchend', (e) => { const d = e.changedTouches[0].clientX - sx; if (Math.abs(d) > 50) show(idx + (d < 0 ? 1 : -1), d < 0 ? 1 : -1); });
  }

  /* ---------------- accordions ---------------- */
  $$('[data-acc]').forEach((acc) => {
    const single = acc.hasAttribute('data-single');
    $$('.acc__item', acc).forEach((item) => {
      const btn = $('.acc__btn', item);
      const panel = $('.acc__panel', item);
      btn.setAttribute('aria-expanded', item.classList.contains('is-open'));
      if (item.classList.contains('is-open')) gsap.set(panel, { height: 'auto' });
      btn.addEventListener('click', () => {
        const willOpen = !item.classList.contains('is-open');
        if (single) $$('.acc__item.is-open', acc).forEach((o) => { if (o !== item) { o.classList.remove('is-open'); $('.acc__btn', o).setAttribute('aria-expanded', 'false'); gsap.to($('.acc__panel', o), { height: 0, duration: 0.7, ease: 'ink' }); } });
        item.classList.toggle('is-open', willOpen);
        btn.setAttribute('aria-expanded', willOpen);
        gsap.to(panel, { height: willOpen ? 'auto' : 0, duration: 0.7, ease: 'ink', onComplete: () => ScrollTrigger.refresh() });
      });
    });
  });

  /* ---------------- back to top ---------------- */
  $$('[data-top]').forEach((b) => b.addEventListener('click', () => (lenis ? lenis.scrollTo(0, { duration: 2.2 }) : scrollTo({ top: 0, behavior: 'smooth' }))));

  /* =========================================================
     SCROLL ANIMATIONS (built after fonts so line splits are right)
     ========================================================= */
  function buildScroll() {
    if (reduce) return;
    const mm = gsap.matchMedia();

    /* split headings: masked line reveal */
    $$('[data-split]').forEach((el) => {
      SplitText.create(el, {
        type: 'lines', linesClass: 'sl', mask: 'lines', autoSplit: true,
        onSplit: (self) => gsap.from(self.lines, {
          yPercent: 115, rotate: 2, duration: 1.2, stagger: 0.09, ease: 'out',
          scrollTrigger: { trigger: el, start: 'top 88%', once: true },
        }),
      });
    });

    /* generic fade-up */
    $$('[data-up]').forEach((el) => {
      gsap.from(el, { y: 50, opacity: 0, duration: 1.2, ease: 'out', scrollTrigger: { trigger: el, start: 'top 90%', once: true } });
    });

    /* image reveal */
    $$('[data-reveal]').forEach((el) => {
      const inner = el.querySelector('img, video');
      const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 85%', once: true } });
      tl.fromTo(el, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.4, ease: 'ink' });
      if (inner) tl.from(inner, { scale: 1.35, duration: 1.8, ease: 'out' }, 0);
    });

    /* parallax */
    $$('[data-speed]').forEach((el) => {
      const s = parseFloat(el.dataset.speed);
      gsap.to(el, { y: () => -s * innerHeight, ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true, invalidateOnRefresh: true } });
    });

    /* marquees — velocity + direction aware */
    $$('[data-marquee]').forEach((m) => {
      const track = $('.marquee__track', m);
      const group = $('.marquee__group', m);
      const dir = +(m.dataset.dir || 1);
      let w = group.offsetWidth;
      const need = Math.ceil((innerWidth * 2) / Math.max(w, 1)) + 1;
      for (let i = 0; i < need; i++) track.appendChild(group.cloneNode(true));
      let x = 0, scrollDir = 1;
      const set = gsap.quickSetter(track, 'x', 'px');
      addEventListener('resize', () => (w = group.offsetWidth));
      gsap.ticker.add((t, dt) => {
        const v = lenis ? lenis.velocity : 0;
        if (lenis && lenis.direction) scrollDir = lenis.direction;
        x -= (dt * 0.06 + Math.abs(v) * 0.6) * dir * scrollDir;
        x = gsap.utils.wrap(-w, 0, x);
        set(x);
      });
    });

    /* footer wordmark — rise in */
    const fw = $('.ftr__word');
    if (fw) {
      gsap.from($$('span', fw), { yPercent: 100, opacity: 0, duration: 1.3, stagger: 0.05, ease: 'out', scrollTrigger: { trigger: fw, start: 'top 95%', once: true } });
      if (!isTouch) {
        const letters = $$('span', fw);
        fw.addEventListener('mousemove', (e) => {
          letters.forEach((l) => {
            const r = l.getBoundingClientRect();
            const d = Math.abs(e.clientX - (r.left + r.width / 2));
            const k = gsap.utils.clamp(0, 1, 1 - d / 320);
            gsap.to(l, { '--wght': 800 - k * 650, duration: 0.6, ease: 'power3' });
          });
        });
        fw.addEventListener('mouseleave', () => gsap.to(letters, { '--wght': 800, duration: 0.8 }));
      }
    }

    if (page === 'home') home(mm);
    if (page === 'academy') academy(mm);
    if (page === 'studios') studios(mm);
  }

  /* ---------------- HOME ---------------- */
  function heroIntro() {
    const tl = gsap.timeline();
    const rows = $$('.hero__row');
    if (!rows.length) return tl;
    gsap.set(rows, { clipPath: 'inset(-30% -10% -30% -10%)' });
    tl.from('.hero__ch', { yPercent: 120, '--wdth': 125, duration: 1.5, stagger: 0.06, ease: 'out' }, 0)
      .from('[data-hero-media]', { scale: 0, rotate: -25, duration: 1.4, ease: 'out' }, 0.35)
      .from('.hero__top > *, .hero__note, .hero__bottom > *', { y: 24, opacity: 0, duration: 1, stagger: 0.06 }, 0.6)
      .from('.hdr', { yPercent: -100, opacity: 0, duration: 1 }, 0.5)
      .add(() => { gsap.set(rows, { clearProps: 'clipPath' }); ScrollTrigger.refresh(); });
    return tl;
  }

  function home(mm) {
    /* hero: the O of LOBO becomes the screen */
    const hero = $('[data-hero]');
    const o = $('[data-hero-o]');
    const media = $('[data-hero-media]');
    if (hero && o && media) {
      const R = () => {
        const r = o.getBoundingClientRect(), h = hero.getBoundingClientRect();
        return { left: r.left - h.left, top: r.top - h.top, width: r.width, height: r.height };
      };
      o.style.background = 'transparent';
      const tl = gsap.timeline({
        scrollTrigger: { trigger: hero, start: 'top top', end: '+=170%', pin: true, scrub: 1, invalidateOnRefresh: true },
      });
      tl.fromTo(media,
        { left: () => R().left, top: () => R().top, width: () => R().width, height: () => R().height, borderRadius: () => R().width / 2 },
        { left: 0, top: 0, width: () => hero.clientWidth, height: () => hero.clientHeight, borderRadius: 0, duration: 1, ease: 'power2.inOut' }, 0)
        .fromTo($('video', media), { scale: 1.5 }, { scale: 1, duration: 1, ease: 'power2.inOut' }, 0)
        .to('.hero__ch[data-x="-1"]', { x: () => -innerWidth * 0.7, duration: 1, ease: 'power2.inOut' }, 0)
        .to('.hero__ch[data-x="1"], .hero__note', { x: () => innerWidth * 0.7, duration: 1, ease: 'power2.inOut' }, 0)
        .to('.hero__top, .hero__bottom', { opacity: 0, duration: 0.3 }, 0)
        .to(media, { '--shade': 1, duration: 0.4 }, 0.7)
        .fromTo('.hero__cap', { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.4 }, 0.85)
        .to({}, { duration: 0.35 });
    }

    /* manifesto: word-by-word ink-in */
    const mt = $('[data-words]');
    if (mt) {
      const split = SplitText.create(mt, { type: 'words', wordsClass: 'w' });
      gsap.to(split.words, {
        opacity: 1, stagger: 0.1, ease: 'none',
        scrollTrigger: { trigger: mt, start: 'top 78%', end: 'bottom 50%', scrub: 1 },
      });
      $$('.manifesto__inl', mt).forEach((inl) => {
        gsap.from(inl, { width: 0, ease: 'none', scrollTrigger: { trigger: inl, start: 'top 85%', end: 'top 55%', scrub: 1 } });
      });
      gsap.from('.stat', { y: 60, opacity: 0, duration: 1.2, stagger: 0.12, scrollTrigger: { trigger: '.manifesto__stats', start: 'top 88%', once: true } });
    }

    /* selected works: horizontal pinned track */
    mm.add('(min-width: 861px)', () => {
      const section = $('[data-works]');
      const track = $('.works__track', section);
      const cards = $$('.wcard', track);
      const bar = $('.works__bar .track i', section);
      const num = $('[data-wcount]', section);
      const dist = () => track.scrollWidth - innerWidth;
      const skewTo = gsap.quickTo(cards, 'skewX', { duration: 0.8, ease: 'power3' });
      const clamp = gsap.utils.clamp(-7, 7);
      const tween = gsap.to(track, {
        x: () => -dist(), ease: 'none',
        scrollTrigger: {
          trigger: section, start: 'top top', end: () => '+=' + dist(), pin: true, scrub: 1, invalidateOnRefresh: true,
          onUpdate: (self) => {
            gsap.set(bar, { scaleX: self.progress });
            skewTo(clamp(self.getVelocity() / -400));
            let best = 0, bd = Infinity;
            cards.forEach((c, i) => { const r = c.getBoundingClientRect(); const d = Math.abs(r.left + r.width / 2 - innerWidth / 2); if (d < bd) { bd = d; best = i; } });
            num.textContent = String(best + 1).padStart(2, '0');
          },
          onScrubComplete: () => skewTo(0),
        },
      });
      $$('.wcard__img img', track).forEach((img) => {
        gsap.fromTo(img, { xPercent: -6 }, { xPercent: 6, ease: 'none', scrollTrigger: { trigger: img.parentElement, containerAnimation: tween, start: 'left right', end: 'right left', scrub: true } });
      });
      cards.forEach((c) => {
        gsap.from($('.wcard__img', c), { clipPath: 'inset(0% 0% 0% 100%)', duration: 1.2, ease: 'ink', scrollTrigger: { trigger: c, containerAnimation: tween, start: 'left 95%', once: true } });
      });
      $$('.wword', track).forEach((w) => {
        gsap.fromTo(w, { xPercent: 30 }, { xPercent: -30, ease: 'none', scrollTrigger: { trigger: w, containerAnimation: tween, start: 'left right', end: 'right left', scrub: true } });
      });
      return () => gsap.set(cards, { skewX: 0 });
    });

    /* styles: hover follower */
    const styles = $('[data-styles]');
    if (styles && !isTouch) {
      const follow = $('.follow', styles);
      const rows = $$('.srow', styles);
      const imgs = rows.map((r) => { const im = new Image(); im.src = r.dataset.img; im.alt = ''; follow.appendChild(im); return im; });
      const xTo = gsap.quickTo(follow, 'x', { duration: 0.7, ease: 'power3' });
      const yTo = gsap.quickTo(follow, 'y', { duration: 0.7, ease: 'power3' });
      const rTo = gsap.quickTo(follow, 'rotation', { duration: 0.9, ease: 'power3' });
      let lx = 0;
      const list = $('.styles__list', styles);
      list.addEventListener('mouseenter', (e) => { gsap.set(follow, { x: e.clientX, y: e.clientY }); lx = e.clientX; gsap.to(follow, { scale: 1, duration: 0.6, ease: 'out' }); });
      list.addEventListener('mouseleave', () => gsap.to(follow, { scale: 0, duration: 0.5, ease: 'power3' }));
      list.addEventListener('mousemove', (e) => { xTo(e.clientX); yTo(e.clientY); rTo(gsap.utils.clamp(-14, 14, (e.clientX - lx) * 0.8)); lx = e.clientX; });
      rows.forEach((r, i) => r.addEventListener('mouseenter', () => imgs.forEach((im, k) => im.classList.toggle('on', k === i))));
    }
    gsap.from('.srow', { y: 40, opacity: 0, duration: 1, stagger: 0.08, scrollTrigger: { trigger: '.styles__list', start: 'top 85%', once: true } });

    /* process: steps follow the videos */
    const proc = $('[data-process]');
    if (proc) {
      const steps = $$('.step', proc);
      $$('.pvid', proc).forEach((v, i) => {
        ScrollTrigger.create({ trigger: v, start: 'top 60%', end: 'bottom 60%', onToggle: (self) => { if (self.isActive) steps.forEach((s, k) => s.classList.toggle('is-on', k === i)); } });
      });
      mm.add('(min-width: 861px)', () => {
        $$('.pvid', proc).forEach((v, i) => {
          gsap.fromTo(v, { rotate: i % 2 ? 5 : -5, y: 100 }, { rotate: i % 2 ? -2 : 2, y: -60, ease: 'none', scrollTrigger: { trigger: v, start: 'top bottom', end: 'bottom top', scrub: true } });
        });
      });
    }

    /* archive: filter with Flip */
    const arch = $('[data-archive]');
    if (arch) {
      const items = $$('.arc', arch);
      const chips = $$('.chip', arch);
      chips.forEach((c) => {
        const f = c.dataset.filter;
        $('sup', c).textContent = f === 'all' ? items.length : items.filter((i) => i.dataset.cat === f).length;
      });
      gsap.set(items, { y: 70, opacity: 0 });
      ScrollTrigger.batch(items, { start: 'top 92%', once: true, onEnter: (b) => gsap.to(b, { y: 0, opacity: 1, duration: 1.1, stagger: 0.08, ease: 'out' }) });
      chips.forEach((c) => c.addEventListener('click', () => {
        if (c.classList.contains('is-on')) return;
        chips.forEach((x) => x.classList.toggle('is-on', x === c));
        const f = c.dataset.filter;
        gsap.set(items, { y: 0, opacity: 1 });
        const state = Flip.getState(items);
        items.forEach((it) => { it.style.display = f === 'all' || it.dataset.cat === f ? '' : 'none'; });
        Flip.from(state, {
          duration: 0.9, ease: 'ink', absolute: true, scale: true, stagger: 0.02,
          onEnter: (els) => gsap.fromTo(els, { opacity: 0, scale: 0.85 }, { opacity: 1, scale: 1, duration: 0.8, delay: 0.2 }),
          onLeave: (els) => gsap.to(els, { opacity: 0, scale: 0.85, duration: 0.5 }),
          onComplete: () => ScrollTrigger.refresh(),
        });
      }));
    }

    /* road: polaroids fan out */
    const road = $('[data-road]');
    if (road) {
      const pols = $$('.polaroid', road);
      const start = [{ r: -4, x: -4 }, { r: 3, x: 2 }, { r: -1, x: 0 }];
      const end = [{ r: -10, x: -62, y: 5 }, { r: 2, x: 0, y: -5 }, { r: 9, x: 62, y: 7 }];
      pols.forEach((p, i) => gsap.set(p, { y: 0, yPercent: -50, rotation: start[i].r, xPercent: start[i].x }));
      mm.add('(min-width: 861px)', () => {
        const tl = gsap.timeline({ scrollTrigger: { trigger: road, start: 'top 75%', end: 'center 45%', scrub: 1 } });
        pols.forEach((p, i) => tl.to(p, { rotation: end[i].r, xPercent: end[i].x, yPercent: -50 + end[i].y, ease: 'power2.inOut' }, 0));
      });
      mm.add('(max-width: 860px)', () => {
        const tl = gsap.timeline({ scrollTrigger: { trigger: road, start: 'top 60%', end: 'bottom 70%', scrub: 1 } });
        pols.forEach((p, i) => tl.to(p, { rotation: end[i].r * 0.7, xPercent: end[i].x * 0.55, yPercent: -50 + end[i].y, ease: 'power2.inOut' }, 0));
      });
    }

    /* duo panels */
    const duo = $('[data-duo]');
    if (duo) {
      gsap.from($$('.duo__panel', duo), { clipPath: 'inset(100% 0% 0% 0%)', duration: 1.5, stagger: 0.15, ease: 'ink', scrollTrigger: { trigger: duo, start: 'top 80%', once: true } });
      gsap.from($$('.duo__panel h3', duo), { yPercent: 40, opacity: 0, duration: 1.3, stagger: 0.15, delay: 0.5, scrollTrigger: { trigger: duo, start: 'top 80%', once: true } });
    }
  }

  /* ---------------- ACADEMY ---------------- */
  function academy(mm) {
    gsap.from('.ac-float', { scale: 0.6, opacity: 0, duration: 1.6, stagger: 0.12, delay: 0.2, ease: 'out' });
    $$('.ac-float').forEach((f, i) => {
      gsap.to(f, { yPercent: [-30, -60, -15][i] || -20, rotate: [6, -5, 8][i] || 0, ease: 'none', scrollTrigger: { trigger: '.phero', start: 'top top', end: 'bottom top', scrub: true } });
    });

    mm.add('(min-width: 861px)', () => {
      const cards = $$('.course');
      cards.forEach((c, i) => {
        const next = cards[i + 1];
        if (!next) return;
        gsap.to(c, {
          scale: 0.92, filter: 'brightness(0.55)', ease: 'none',
          scrollTrigger: { trigger: next, start: 'top bottom', end: 'top 20%', scrub: true },
        });
      });
    });

    gsap.from('.pillar', { y: 60, opacity: 0, duration: 1.2, stagger: 0.12, scrollTrigger: { trigger: '.pillars', start: 'top 85%', once: true } });
    gsap.from('.intake', { y: 60, opacity: 0, duration: 1.2, stagger: 0.1, scrollTrigger: { trigger: '.intakes__row', start: 'top 85%', once: true } });
    gsap.from('.kit__item', { opacity: 0, scale: 0.9, duration: 1, stagger: { each: 0.06, from: 'random' }, scrollTrigger: { trigger: '.kit__grid', start: 'top 85%', once: true } });
    $$('.kit__item svg').forEach((s) => {
      const paths = $$('path, circle, rect, line, ellipse, polyline', s);
      paths.forEach((p) => { const l = p.getTotalLength ? p.getTotalLength() : 200; gsap.set(p, { strokeDasharray: l, strokeDashoffset: l }); });
      gsap.to(paths, { strokeDashoffset: 0, duration: 1.8, ease: 'power2.inOut', stagger: 0.08, scrollTrigger: { trigger: s, start: 'top 90%', once: true } });
    });
  }

  /* ---------------- STUDIOS ---------------- */
  function studios(mm) {
    $$('.studio').forEach((s) => {
      gsap.from($('.studio__no', s), { yPercent: 60, opacity: 0, duration: 1.4, scrollTrigger: { trigger: s, start: 'top 75%', once: true } });
      gsap.from($$('.studio__table > div', s), { x: -30, opacity: 0, duration: 1, stagger: 0.07, scrollTrigger: { trigger: $('.studio__table', s), start: 'top 88%', once: true } });
    });
    const rc = $('.receipt');
    if (rc) {
      gsap.from(rc, { clipPath: 'inset(0% 0% 100% 0%)', y: -60, duration: 2, ease: 'power2.inOut', scrollTrigger: { trigger: rc, start: 'top 80%', once: true } });
      gsap.from($$('.receipt__row', rc), { opacity: 0, duration: 0.4, stagger: 0.12, delay: 0.6, scrollTrigger: { trigger: rc, start: 'top 80%', once: true } });
    }
  }

  /* ---------------- forms → WhatsApp ---------------- */
  const sendWA = (text) => window.open(`https://wa.me/${WA}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');

  const enrol = $('[data-enrol]');
  if (enrol) {
    $$('[data-course]').forEach((b) => b.addEventListener('click', () => { const sel = $('select[name=course]', enrol); if (sel) sel.value = b.dataset.course; }));
    enrol.addEventListener('submit', (e) => {
      e.preventDefault();
      const d = new FormData(enrol);
      const err = $('.form__err', enrol);
      if (!d.get('name') || !d.get('phone') || !d.get('course')) { err.textContent = 'Name, phone and course please — the rest is optional.'; return; }
      err.textContent = '';
      sendWA(`Hi Ink By Lobo Academy!\n\nName: ${d.get('name')}\nPhone: ${d.get('phone')}\nCourse: ${d.get('course')}\nIntake: ${d.get('intake') || '—'}\nExperience: ${d.get('level') || '—'}\n\n${d.get('msg') || ''}`);
    });
  }

  const stepper = $('[data-stepper]');
  if (stepper) {
    const panels = $$('.stepper__panel', stepper);
    const wrap = $('.stepper__panels', stepper);
    const view = $('.stepper__view', stepper);
    const tabs = $$('.stepper__bar button', stepper);
    const prev = $('[data-prev]', stepper);
    const next = $('[data-next]', stepper);
    const count = $('.stepper__nav .count', stepper);
    const err = $('.form__err', stepper);
    let cur = 0, maxDone = 0;
    const fit = () => gsap.to(view, { height: panels[cur].offsetHeight, duration: 0.6, ease: 'ink' });
    const go = (i) => {
      cur = Math.max(0, Math.min(panels.length - 1, i));
      maxDone = Math.max(maxDone, cur);
      wrap.style.transform = `translateX(${-100 * cur}%)`;
      panels.forEach((p, k) => p.setAttribute('aria-hidden', k !== cur));
      tabs.forEach((t, k) => { t.classList.toggle('is-on', k === cur); t.classList.toggle('is-done', k < cur); t.disabled = k > maxDone; });
      prev.style.visibility = cur ? 'visible' : 'hidden';
      next.innerHTML = cur === panels.length - 1 ? 'Send on WhatsApp <span class="arr">→</span>' : 'Next step <span class="arr">→</span>';
      count.textContent = `Step ${cur + 1} of ${panels.length}`;
      err.textContent = '';
      fit();
    };
    const valid = () => {
      const p = panels[cur];
      for (const el of $$('[required]', p)) {
        if (el.type === 'radio' ? !$(`input[name="${el.name}"]:checked`, p) : el.type === 'checkbox' ? !el.checked : !el.value.trim()) {
          err.textContent = el.dataset.msg || 'Fill this one in, please.';
          return false;
        }
      }
      return true;
    };
    next.addEventListener('click', () => {
      if (!valid()) return;
      if (cur < panels.length - 1) return go(cur + 1);
      const d = new FormData(stepper);
      const styles = d.getAll('style').join(', ') || '—';
      sendWA(`Hi Ink By Lobo! I'd like to book a session.\n\nIdea: ${d.get('idea')}\nStyle: ${styles}\nPlacement: ${d.get('placement') || '—'}\nSize: ${d.get('size') || '—'}\nStudio: ${d.get('studio') || '—'}\nWhen: ${d.get('when') || '—'}\nBudget: ${d.get('budget') || '—'}\n\nName: ${d.get('name')}\nPhone: ${d.get('phone')}`);
    });
    prev.addEventListener('click', () => go(cur - 1));
    tabs.forEach((t, k) => t.addEventListener('click', () => { if (k <= maxDone) go(k); }));
    stepper.addEventListener('submit', (e) => e.preventDefault());
    addEventListener('resize', () => gsap.set(view, { height: panels[cur].offsetHeight }));
    $$('[data-studio]').forEach((b) => b.addEventListener('click', () => {
      const r = $(`input[name="studio"][value="${b.dataset.studio}"]`, stepper);
      if (r) r.checked = true;
    }));
    go(0);
    gsap.set(view, { height: panels[0].offsetHeight });
  }

  /* =========================================================
     BOOT
     ========================================================= */
  function runLoader() {
    const loader = $('.loader');
    const imgs = $$('.loader__flip img', loader);
    const num = $('[data-count]', loader);
    let k = 0;
    const flip = setInterval(() => { imgs.forEach((im, i) => im.classList.toggle('on', i === k % imgs.length)); k++; }, 120);
    const c = { v: 0 };
    return new Promise((resolve) => {
      gsap.timeline()
        .to('.loader__flip', { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.1, ease: 'ink' }, 0)
        .from('.loader__row > *, .loader__word', { y: 20, opacity: 0, duration: 0.8, stagger: 0.05 }, 0)
        .to(c, { v: 100, duration: 2.4, ease: 'power3.inOut', onUpdate: () => (num.textContent = String(Math.round(c.v)).padStart(3, '0')) }, 0)
        .to('.loader__bar i', { scaleX: 1, duration: 2.4, ease: 'power3.inOut' }, 0)
        .add(() => clearInterval(flip))
        .to('.loader__flip', { scale: 1.15, duration: 0.6, ease: 'power2.in' })
        .to('.loader__count, .loader__word, .loader__row', { yPercent: -40, opacity: 0, duration: 0.6, ease: 'power2.in' }, '<')
        .to(loader, { clipPath: 'inset(0% 0% 100% 0%)', duration: 1.1, ease: 'ink' }, '-=0.15')
        .add(resolve, '-=0.7')
        .add(() => { html.classList.remove('is-loading'); sessionStorage.setItem('ibl-seen', '1'); });
    });
  }

  const fontsReady = document.fonts && document.fonts.ready ? Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 2500))]) : Promise.resolve();

  async function boot() {
    const loading = html.classList.contains('is-loading');
    const arriving = html.classList.contains('is-arriving');
    lock(true);
    if (history.scrollRestoration) history.scrollRestoration = 'manual';
    scrollTo(0, 0);
    await fontsReady;
    buildScroll();

    if (loading) await runLoader();
    else sessionStorage.setItem('ibl-seen', '1');
    if (arriving) arrive();

    const intro = !reduce && page === 'home' ? heroIntro() : (!reduce ? pageIntro() : null);
    if (intro && arriving) intro.delay(0.55);

    lock(false);
    ScrollTrigger.refresh();
    if (location.hash) {
      const t = $(location.hash);
      if (t) setTimeout(() => scrollToEl(t, true), 60);
    }
  }

  function pageIntro() {
    const h = $('.phero h1');
    if (!h) return null;
    const tl = gsap.timeline();
    const split = SplitText.create(h, { type: 'lines', linesClass: 'sl', mask: 'lines' });
    tl.from(split.lines, { yPercent: 115, rotate: 3, duration: 1.4, stagger: 0.1, ease: 'out' }, 0)
      .from('.phero__top > *, .phero__bot > *', { y: 24, opacity: 0, duration: 1, stagger: 0.06 }, 0.4)
      .from('.hdr', { yPercent: -100, opacity: 0, duration: 1 }, 0.4);
    return tl;
  }

  boot();
  addEventListener('load', () => ScrollTrigger.refresh());
})();
