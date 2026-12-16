/* Geneo B2C landing page — interactions.
   GSAP + ScrollTrigger drive the reveals; scrolling itself is native.
   Everything degrades: without JS the page is a complete static document,
   and prefers-reduced-motion removes smoothing, pinning and particles. */
(() => {
  'use strict';

  // "For Clinics" / "I'm a clinic or physician" target. Placeholder until POL
  // confirms the B2B page the paid media points at.
  const CLINIC_URL = 'https://pollogen.com/products/geneo-x/';
  // Lead form endpoint (HubSpot or POL's CRM). Empty = validate + thank-you only.
  const FORM_ENDPOINT = '';

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
  const desktop = () => innerWidth > 960;
  const hasGsap = !!window.gsap;

  /* ---------------------------------------------------------------- data */
  // Wheel order runs round the colour spectrum. Lines are verbatim from the
  // copy doc; ingredients from pollogen.com / geneo-official.com pod pages.
  const PODS = [
    { id: 'hydrate', name: 'Hydrate', goal: 'Dry, dehydrated skin', c: '#2F5597', t: '#DCE6F4',
      line: 'For skin that’s thirsty. Deep hydration that shows up as softness, not just shine.',
      ing: ['Niacinamide', 'Hyaluronic Acid', 'Blue Spirulina'] },
    { id: 'clarify', name: 'Clarify', goal: 'Oily, blemish-prone skin', c: '#3E5A58', t: '#DCE5E3',
      line: 'For oily and acne-prone skin. A clearer, calmer complexion without stripping it.',
      ing: ['Bamboo Charcoal', 'Willow Extract'] },
    { id: 'detox', name: 'Detox', goal: 'Congested pores', c: '#5E9A35', t: '#E2EED6',
      line: 'For congested, dull-looking skin. A deeper clean that leaves skin feeling clear.',
      ing: ['Green Tea Extract', 'Copper Gluconate'] },
    { id: 'protect', name: 'Protect', goal: 'Stressed or sensitive skin', c: '#C9A21F', t: '#F4ECCB',
      line: 'For stressed or sensitive skin. Helps support a healthy-looking skin barrier.',
      ing: ['Turmeric', 'Mangosteen', 'Goji Berry'] },
    { id: 'exofirm', name: 'ExoFirm', goal: 'Loss of firmness', c: '#9A7B4F', t: '#F0E7D7',
      line: 'Our newest treatment, powered by exosomes. Luxury firming for mature or dull skin.',
      ing: ['Exosomes (Centella asiatica)', 'Gold', 'Copper', 'Peptides'] },
    { id: 'energize', name: 'Energize', goal: 'Dull, tired-looking skin', c: '#B4472C', t: '#F5DFD4',
      line: 'For dull, tired-looking skin. A smooth, velvety finish that looks rested and refreshed.',
      ing: ['Caffeine', 'Cocoa Beans', 'Cinnamon Oil'] },
    { id: 'illuminate', name: 'Illuminate', goal: 'Uneven tone and dark spots', c: '#E9825F', t: '#FBE3D8',
      line: 'For dullness and uneven tone. A brighter, more even glow, session after session.',
      ing: ['Kojic Acid', 'Alpha-Arbutin', 'Vitamin C'] },
    { id: 'revive', name: 'Revive', goal: 'Early signs of aging', c: '#D9789A', t: '#F8E0E8',
      line: 'For fine lines and tired-looking skin. A firmer, more refreshed feel.',
      ing: ['Red Algae', 'Retinol', 'Caffeic Acid'] },
    { id: 'retouch', name: 'Retouch', goal: 'Rough or uneven texture', c: '#5B4785', t: '#E5DFEF',
      line: 'For rough or uneven texture. A gentle acid complex for smooth, picture-ready skin.',
      ing: ['Mandelic Acid', 'Salicylic Acid', 'Succinic Acid', 'Bilberry Extract'] },
  ];
  const byId = Object.fromEntries(PODS.map((p, i) => [p.id, i]));
  const learnUrl = id => `https://www.geneo-official.com/geneo-${id}`;

  // Quiz. Q1 uses the copy doc's goal list in its own order. Q2/Q3 wording is
  // design placeholder copy — flagged for the copywriter.
  const QUIZ = [
    { q: 'What does your skin need today?', one: false,
      opts: ['hydrate', 'energize', 'illuminate', 'revive', 'exofirm', 'clarify', 'detox', 'retouch', 'protect']
        .map(id => ({ label: PODS[byId[id]].goal, pod: id, w: { [id]: 6 } })) },
    { q: 'How does your skin feel most days?', one: true,
      opts: [
        { label: 'Dry or tight', w: { hydrate: 2, protect: 1, revive: 1 } },
        { label: 'Oily or shiny', w: { clarify: 2, detox: 1, retouch: 1 } },
        { label: 'Easily irritated', w: { protect: 2, hydrate: 1 } },
        { label: 'A bit of everything', w: { detox: 1, retouch: 1, hydrate: 1, illuminate: 1 } },
        { label: 'Balanced', w: { energize: 1, illuminate: 1, revive: 1, exofirm: 1 } },
      ] },
    { q: 'When do you want to see the glow?', one: true,
      opts: [
        { label: 'The week before an event', w: { energize: 1, illuminate: 1, hydrate: 1 } },
        { label: 'As a regular ritual', w: { revive: 1, exofirm: 1, protect: 1, clarify: 1 } },
        { label: 'Both, honestly', w: {} },
      ] },
  ];

  /* -------------------------------------------------------------- scroll */
  // 17 Nov: native scrolling only (no wheel smoothing, no pinned sections), so
  // the page never feels stuck under the visitor's finger.
  if (hasGsap) gsap.registerPlugin(ScrollTrigger);
  const scrollToEl = (target, offset = -70) => {
    const el = typeof target === 'string' ? $(target) : target;
    if (!el) return;
    const top = el.getBoundingClientRect().top + scrollY + offset;
    scrollTo({ top, behavior: reduce ? 'auto' : 'smooth' });
  };

  $$('[data-clinic-link]').forEach(a => { a.href = CLINIC_URL; });
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const href = a.getAttribute('href');
    if (a.dataset.toPod) { e.preventDefault(); showTreatment(a.dataset.toPod); return; }
    if (href.length > 1 && $(href)) { e.preventDefault(); scrollToEl(href, href === '#contact' ? 0 : -70); }
  });

  /* ------------------------------------------------------------ splitting */
  function splitWords(el) {
    const out = document.createDocumentFragment();
    let last = null;
    [...el.childNodes].forEach(n => {
      if (n.nodeType === 3) {
        n.textContent.split(/(\s+)/).forEach(tok => {
          if (!tok) return;
          if (/^\s+$/.test(tok)) { out.append(' '); last = null; return; }
          const w = document.createElement('span'); w.className = 'w';
          const i = document.createElement('span'); i.textContent = tok;
          w.append(i); out.append(w); last = i;
        });
      } else if (last) last.append(n.cloneNode(true));
      else out.append(n.cloneNode(true));
    });
    el.textContent = ''; el.append(out);
    return $$('.w > span', el);
  }
  $$('[data-split]').forEach(splitWords);

  // Scroll-scrubbed word reveal (Why section headline)
  $$('[data-scrub]').forEach(el => {
    const words = el.textContent.trim().split(/\s+/);
    el.innerHTML = words.map(w => `<span class="wd">${w}</span>`).join(' ');
  });

  /* -------------------------------------------------------------- bubbles */
  class Bubbles {
    constructor(canvas, opts) {
      this.c = canvas; this.x = canvas.getContext('2d'); this.o = opts;
      this.p = []; this.on = false; this.dpr = Math.min(devicePixelRatio || 1, 2);
      this.resize(); addEventListener('resize', () => this.resize());
      new IntersectionObserver(([en]) => { this.on = en.isIntersecting; if (this.on) this.loop(); }).observe(canvas);
    }
    resize() {
      const r = this.c.getBoundingClientRect();
      this.w = r.width; this.h = r.height;
      this.c.width = this.w * this.dpr; this.c.height = this.h * this.dpr;
      this.x.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }
    spawn() {
      const s = this.o.source ? this.o.source(this) : { x: Math.random() * this.w, y: this.h + 10 };
      const r = this.o.minR + Math.random() ** 2.2 * (this.o.maxR - this.o.minR);
      this.p.push({ x: s.x, y: s.y, r, vy: (0.25 + Math.random() * 0.6) * (1.2 - r / (this.o.maxR * 1.6)) * this.o.speed,
        ph: Math.random() * 6.28, amp: 0.3 + Math.random() * 0.9, life: 0 });
    }
    loop() {
      if (!this.on) return;
      const { x } = this;
      x.clearRect(0, 0, this.w, this.h);
      const rate = this.o.rate * (this.o.intensity ? this.o.intensity() : 1);
      this.acc = (this.acc || 0) + rate;
      while (this.acc > 1) { this.spawn(); this.acc--; }
      for (let i = this.p.length - 1; i >= 0; i--) {
        const b = this.p[i];
        b.life++; b.y -= b.vy; b.ph += 0.03; b.x += Math.sin(b.ph) * b.amp * 0.4;
        const fadeIn = clamp(b.life / 30, 0, 1);
        const fadeOut = clamp((b.y - this.o.top) / (this.h * 0.35), 0, 1);
        const a = fadeIn * fadeOut;
        if (b.y < -20 || a <= 0 && b.life > 30) { this.p.splice(i, 1); continue; }
        const g = x.createRadialGradient(b.x - b.r * .35, b.y - b.r * .35, b.r * .1, b.x, b.y, b.r);
        g.addColorStop(0, `rgba(255,255,255,${0.55 * a})`);
        g.addColorStop(.7, `rgba(255,255,255,${0.08 * a})`);
        g.addColorStop(1, `rgba(255,255,255,${0.32 * a})`);
        x.beginPath(); x.arc(b.x, b.y, b.r, 0, 6.283); x.fillStyle = g; x.fill();
        x.lineWidth = 1; x.strokeStyle = `rgba(${this.o.rim},${0.5 * a})`; x.stroke();
        x.beginPath(); x.arc(b.x - b.r * .38, b.y - b.r * .38, b.r * .18, 0, 6.283);
        x.fillStyle = `rgba(255,255,255,${0.9 * a})`; x.fill();
      }
      requestAnimationFrame(() => this.loop());
    }
  }

  if (!reduce) {
    const heroCanvas = $('[data-bubbles="hero"]');
    const heroStack = $('[data-hero-vis] .hv__device');
    if (heroCanvas && heroStack) new Bubbles(heroCanvas, {
      rate: 0.32, minR: 2, maxR: 16, speed: 1.15, top: -40, rim: '120,110,100',
      source(b) {
        const cr = heroCanvas.getBoundingClientRect(), sr = heroStack.getBoundingClientRect();
        if (Math.random() < .72) return { x: sr.left - cr.left + Math.random() * sr.width, y: sr.top - cr.top + sr.height * (0.15 + Math.random() * .8) };
        return { x: Math.random() * b.w, y: b.h + 10 };
      },
    });
    const finalCanvas = $('[data-bubbles="final"]');
    if (finalCanvas) new Bubbles(finalCanvas, { rate: 0.22, minR: 2, maxR: 22, speed: 1, top: -40, rim: '255,255,255' });
  }

  /* ------------------------------------------------------------- stacks */
  // Slices are in DOM bottom→top; flip so index 0 is the top pod.
  const stackSlices = el => $$('.sl', el).reverse();
  function explode(slices, amt, el) {
    const h = el.offsetHeight, w = el.offsetWidth;
    // at rest the intact photograph shows (real contact shadows); split pods take over once they move
    el.classList.toggle('is-split', amt > 0.012 || el.dataset.lock === '1');
    slices.forEach((s, i) => {
      const k = i - 3;
      gsap.set(s, {
        y: k * h * 0.1 * amt,
        x: Math.sin(i * 1.9 + 0.6) * w * 0.16 * amt,
        rotation: (i % 2 ? 1 : -1) * 7 * amt + k * 0.8 * amt,
      });
    });
  }

  /* -------------------------------------------------------------- motion */
  if (hasGsap && !reduce) {
    // Generic fades
    ScrollTrigger.batch($$('[data-fade]').filter(el => !el.closest('.hero')), {
      start: 'top 88%', once: true,
      onEnter: els => gsap.to(els, { opacity: 1, y: 0, duration: 1.1, ease: 'expo.out', stagger: .09 }),
    });
    // Word risers (hero handled by the intro timeline)
    $$('[data-split]').forEach(el => {
      if (el.closest('.hero')) return;
      gsap.to($$('.w > span', el), {
        y: 0, duration: 1.15, ease: 'expo.out', stagger: .045,
        scrollTrigger: { trigger: el, start: 'top 86%', once: true },
      });
    });
    // Scrubbed headline
    $$('[data-scrub]').forEach(el => {
      gsap.to($$('.wd', el), {
        opacity: 1, stagger: .1, ease: 'none',
        scrollTrigger: { trigger: el, start: 'top 80%', end: 'bottom 40%', scrub: .6 },
      });
    });
    // Image reveals with inner parallax
    $$('[data-reveal]').forEach(fig => {
      const img = $('img', fig);
      gsap.fromTo(fig, { clipPath: 'inset(100% 0 0 0)' }, {
        clipPath: 'inset(0% 0 0 0)', duration: 1.5, ease: 'expo.inOut',
        scrollTrigger: { trigger: fig, start: 'top 82%', once: true },
      });
      gsap.fromTo(img, { yPercent: -7 }, {
        yPercent: 7, ease: 'none', scrollTrigger: { trigger: fig, start: 'top bottom', end: 'bottom top', scrub: true },
      });
    });
    // Staggered lists
    $$('[data-stagger]').forEach(list => gsap.from(list.children, {
      opacity: 0, y: 40, duration: 1, ease: 'expo.out', stagger: .08,
      scrollTrigger: { trigger: list, start: 'top 85%', once: true },
    }));
    /* Hero intro: the device rises in, the treatment card slides up beside it */
    const tl = gsap.timeline({ delay: .15 });
    tl.from('.hv__disc', { scale: .55, opacity: 0, duration: 1.6, ease: 'expo.out' }, 0)
      .from('.hv__device', { y: 90, opacity: 0, duration: 1.3, ease: 'expo.out' }, .15)
      .from('.hv__treat', { y: 140, opacity: 0, rotate: 5, duration: 1.4, ease: 'expo.out' }, .35)
      .to($$('.hero .w > span'), { y: 0, duration: 1.2, ease: 'expo.out', stagger: .05 }, .3)
      .to($$('.hero [data-fade]'), { opacity: 1, y: 0, duration: 1.1, ease: 'expo.out', stagger: .1 }, .65)
      .from('.marquee', { yPercent: 100, duration: 1, ease: 'expo.out' }, .9)
      .from('.quick a', { opacity: 0, y: 30, duration: .9, ease: 'expo.out', stagger: .06 }, 1.1);
    // Pointer parallax on the hero visual
    if (fine) {
      const layers = $$('[data-hero-vis] [data-depth]');
      const movers = layers.map(el => ({ el, k: +el.dataset.depth, x: gsap.quickTo(el, 'x', { duration: 1.1, ease: 'power3.out' }), y: gsap.quickTo(el, 'y', { duration: 1.1, ease: 'power3.out' }) }));
      $('.hero').addEventListener('pointermove', e => {
        const nx = e.clientX / innerWidth - .5, ny = e.clientY / innerHeight - .5;
        movers.forEach(m => { m.x(nx * -26 * m.k); m.y(ny * -18 * m.k); });
      });
      $('.hero').addEventListener('pointerleave', () => movers.forEach(m => { m.x(0); m.y(0); }));
    }
    if (desktop()) gsap.to('.hero__visual', { yPercent: -16, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    if (desktop()) gsap.to('.hero__copy', { yPercent: -10, opacity: .2, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'center center', end: 'bottom top', scrub: true } });

    /* About band */
    gsap.fromTo('#outlineRun', { xPercent: 0 }, { xPercent: -35, ease: 'none', scrollTrigger: { trigger: '.about', start: 'top bottom', end: 'bottom top', scrub: true } });

    /* Final stack floats apart and back */
    const fs = $('[data-stack="final"]');
    if (fs) {
      const fSl = stackSlices(fs), amt = { v: 0 };
      gsap.to(amt, { v: .9, duration: 3.4, ease: 'sine.inOut', repeat: -1, yoyo: true, onUpdate: () => explode(fSl, amt.v, fs) });
    }
  } else {
    $$('[data-fade]').forEach(el => { el.style.opacity = 1; el.style.transform = 'none'; });
    $$('.w > span').forEach(el => { el.style.transform = 'none'; });
    $$('.wd').forEach(el => { el.style.opacity = 1; });
  }

  /* ----------------------------------------------------- OxyPod story */
  // 17 Nov: no longer pinned to the scroll. While the section is on screen the
  // stack opens, cycles through its three actions and closes again on a timer.
  (() => {
    const scroll = $('#oxyScroll'), stack = $('[data-stack="oxy"]'), canvas = $('#oxyCanvas');
    if (!scroll || !stack || !hasGsap) return;
    const slices = stackSlices(stack), steps = $$('#steps3 li'), bar = $('#oxyBar');
    const ctx = canvas.getContext('2d'); const dpr = Math.min(devicePixelRatio || 1, 2);
    let W = 0, H = 0, P = 0, stage = 0, on = false; const parts = [];
    const COLORS = PODS.map(p => p.c);
    const size = () => { const r = canvas.getBoundingClientRect(); W = r.width; H = r.height; canvas.width = W * dpr; canvas.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
    size(); addEventListener('resize', size);

    const setStage = s => { if (s === stage) return; stage = s; steps.forEach((li, i) => li.classList.toggle('is-on', i === s)); };
    const amtFor = p => p < .08 ? 0 : p < .2 ? (p - .08) / .12 : p < .86 ? 1 : p < .98 ? 1 - (p - .86) / .12 : 0;
    const update = p => {
      P = p; bar.style.transform = `scaleX(${p})`;
      setStage(p < .36 ? 0 : p < .64 ? 1 : 2);
      explode(slices, gsap.parseEase('power2.inOut')(amtFor(p)) * (desktop() ? 1 : .7), stack);
    };
    if (reduce) { explode(slices, .45, stack); steps.forEach(li => li.classList.add('is-on')); return; }

    const CYCLE = 10;   // seconds: open, three actions, close
    const prog = { v: 0 };
    const tw = gsap.to(prog, { v: 1, duration: CYCLE, ease: 'none', repeat: -1, paused: true, onUpdate: () => update(prog.v) });
    // the visitor can also jump straight to an action
    steps.forEach((li, i) => { li.style.cursor = 'pointer'; li.addEventListener('click', () => { tw.progress([.25, .5, .76][i]); }); });
    new IntersectionObserver(([en]) => {
      on = en.isIntersecting;
      if (on) { tw.play(); loop(); } else tw.pause();
    }, { threshold: .2 }).observe(scroll);
    update(0);

    function spawn() {
      const sr = stack.getBoundingClientRect(), cr = canvas.getBoundingClientRect();
      const cx = sr.left - cr.left + sr.width / 2, cy = sr.top - cr.top + sr.height / 2;
      const mode = stage;
      if (mode === 0) {          // exfoliation: fine specks shed off the pod edges
        const side = Math.random() < .5 ? -1 : 1;
        parts.push({ k: 0, x: cx + side * sr.width * (.3 + Math.random() * .25), y: cy + (Math.random() - .5) * sr.height * 1.1,
          vx: side * (0.8 + Math.random() * 2.2), vy: -0.6 + Math.random() * 0.9, r: 1.5 + Math.random() * 3.5, rot: Math.random() * 3, vr: (Math.random() - .5) * .2,
          life: 0, max: 110 + Math.random() * 70, col: Math.random() < .55 ? '104,88,76' : '255,255,255' });
      } else if (mode === 1) {   // oxygenation: bubbles rise through the gaps
        parts.push({ k: 1, x: cx + (Math.random() - .5) * sr.width * 1.1, y: cy + sr.height * (.1 + Math.random() * .5),
          vx: 0, vy: -(0.7 + Math.random() * 1.6), r: 2 + Math.random() ** 2 * 18, ph: Math.random() * 6, life: 0, max: 400 });
      } else {                   // actives: coloured droplets drawn into the pods
        const a = Math.random() * 6.283, d = Math.max(W, H) * (.35 + Math.random() * .2);
        parts.push({ k: 2, x: cx + Math.cos(a) * d, y: cy + Math.sin(a) * d * .7, tx: cx + (Math.random() - .5) * sr.width * .7,
          ty: cy + (Math.random() - .5) * sr.height * .8, r: 5 + Math.random() * 11, life: 0, max: 120 + Math.random() * 70,
          col: COLORS[(Math.random() * COLORS.length) | 0] });
      }
    }
    let acc = 0;
    function loop() {
      if (!on || !W) return;
      ctx.clearRect(0, 0, W, H);
      const rate = [3, 1.1, 1.5][stage] * (P > .08 && P < .97 ? 1 : .25) * (desktop() ? 1 : .5);
      acc += rate; while (acc > 1) { spawn(); acc--; }
      for (let i = parts.length - 1; i >= 0; i--) {
        const q = parts[i]; q.life++;
        const t = q.life / q.max;
        if (t >= 1 || q.y < -30) { parts.splice(i, 1); continue; }
        if (q.k === 0) {
          q.x += q.vx; q.y += q.vy; q.vy += 0.022; q.vx *= .985; q.rot += q.vr;
          ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.rot);
          ctx.fillStyle = `rgba(${q.col},${(1 - t) * .85})`; ctx.fillRect(-q.r / 2, -q.r / 3, q.r, q.r * .66); ctx.restore();
        } else if (q.k === 1) {
          q.y += q.vy; q.ph += .04; q.x += Math.sin(q.ph) * .5;
          const a = clamp(q.life / 25, 0, 1) * clamp(q.y / (H * .25), 0, 1);
          ctx.beginPath(); ctx.arc(q.x, q.y, q.r, 0, 6.283);
          ctx.fillStyle = `rgba(255,255,255,${.22 * a})`; ctx.fill();
          ctx.lineWidth = 1; ctx.strokeStyle = `rgba(110,100,92,${.35 * a})`; ctx.stroke();
          ctx.beginPath(); ctx.arc(q.x - q.r * .35, q.y - q.r * .35, q.r * .2, 0, 6.283);
          ctx.fillStyle = `rgba(255,255,255,${.95 * a})`; ctx.fill();
        } else {
          const e = 1 - Math.pow(1 - t, 3);
          const x = lerp(q.x, q.tx, e), y = lerp(q.y, q.ty, e) - Math.sin(t * Math.PI) * 40;
          const a = Math.sin(t * Math.PI);
          const g = ctx.createRadialGradient(x, y, 0, x, y, q.r * (1.6 - t));
          g.addColorStop(0, hexA(q.col, .95 * a)); g.addColorStop(1, hexA(q.col, 0));
          ctx.beginPath(); ctx.arc(x, y, q.r * (1.6 - t), 0, 6.283); ctx.fillStyle = g; ctx.fill();
        }
      }
      requestAnimationFrame(loop);
    }
  })();
  function hexA(h, a) { const n = parseInt(h.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; }

  /* ------------------------------------------- ingredient → its treatment */
  // 17 Nov: the packshot grid is gone, so an ingredient's treatment chip turns
  // the OxyPod wheel to that treatment and opens it in the finder.
  function showTreatment(id) {
    scrollToEl('#finder', -70);
    setTimeout(() => finder.show(id, true), reduce ? 0 : 450);
  }

  /* ------------------------------------------------------------- videos */
  // Muted loops only play while on screen; preload="none" keeps the hidden
  // (desktop vs phone) copies from ever downloading.
  const playIf = (v, on) => { if (reduce) return; if (on) v.play().catch(() => {}); else v.pause(); };
  // Review films: our own play button; the browser controls show only once playing
  $$('.rev--video > video').forEach(v => {
    const box = document.createElement('div'), b = document.createElement('button');
    box.className = 'rev__film'; b.type = 'button'; b.className = 'rev__play'; b.setAttribute('aria-label', 'Play video');
    b.innerHTML = '<svg viewBox="0 0 22 22" aria-hidden="true"><path d="M5 2.5v17l14-8.5z"/></svg>';
    v.before(box); box.append(v, b); v.controls = false;
    b.addEventListener('click', () => {
      $$('.rev--video video').forEach(o => { if (o !== v) o.pause(); });      // one voice at a time
      v.controls = true; box.classList.add('is-playing'); v.play().catch(() => {});
    });
    v.addEventListener('ended', () => { v.controls = false; box.classList.remove('is-playing'); v.load(); });
  });
  if (reduce) $$('video').forEach(v => { if (!v.closest('.rev__film')) v.controls = true; });
  const vio = new IntersectionObserver(ens => ens.forEach(en => playIf(en.target, en.isIntersecting)), { threshold: .25 });
  $$('video[data-autoplay], .evid--m video').forEach(v => vio.observe(v));
  // Step 2 film: the chip under the playhead lights up
  $$('[data-chips]').forEach(fig => {
    const v = $('video', fig), chips = $$('.echips li', fig);
    v.addEventListener('timeupdate', () => {
      let k = 0; chips.forEach((c, i) => { if (v.currentTime >= +c.dataset.t) k = i; });
      chips.forEach((c, i) => c.classList.toggle('is-on', i === k));
    });
    chips[0].classList.add('is-on');
  });

  /* --------------------------------------------------------------- finder */
  const finder = (() => {
    const wheel = $('#wheel'), ring = $('#wheelRing'), core = $('#wheelCore'), rail = $('#rail'), panel = $('#panel');
    const sec = $('#finder'), vQ = $('#viewQuiz'), vE = $('#viewExplore'), tQ = $('#tabQuiz'), tE = $('#tabExplore');
    const step = 360 / PODS.length;
    let rot = 0, cur = 0, quiz = { i: 0, a: [] }, result = null;

    // Build wheel
    const podEls = PODS.map((p, i) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'pod'; b.style.setProperty('--c', p.c);
      b.style.transform = `rotate(${i * step}deg) translateY(-283%)`;
      b.setAttribute('aria-label', `Geneo ${p.name}`);
      b.innerHTML = `<span class="pod__inner"><img class="pod__img" src="assets/img/op-${p.id}-s.webp" width="200" height="200" alt="" loading="lazy" draggable="false"><span class="pod__lbl">${p.name}</span></span>`;
      b.addEventListener('click', () => { if (!dragMoved) { show(p.id); tab('explore'); } });
      ring.append(b); return b;
    });
    PODS.forEach((p, i) => {
      const im = new Image(); im.loading = 'lazy'; im.src = `assets/img/op-${p.id}.webp`; im.alt = ''; im.width = im.height = 560; im.draggable = false; im.dataset.i = i;
      core.append(im);
    });
    const coreImgs = $$('img', core);

    // Phones: the same nine pods as a native swipe row. Swiping picks the treatment;
    // a tap on a neighbour brings it to the middle.
    const railItems = PODS.map((p, i) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'rail__item'; b.setAttribute('aria-label', `Geneo ${p.name}`);
      b.innerHTML = `<img src="assets/img/op-${p.id}.webp" width="560" height="560" alt="" loading="lazy" draggable="false">`;
      b.addEventListener('click', () => show(i, false));
      rail.append(b); return b;
    });
    const railX = i => railItems[i].offsetLeft + railItems[i].offsetWidth / 2 - rail.clientWidth / 2;
    let railLock = 0, railRaf = 0;
    const railTo = (i, smooth) => {
      if (!rail.clientWidth) return;
      railLock = performance.now() + (smooth ? 700 : 80);
      rail.scrollTo({ left: railX(i), behavior: smooth && !reduce ? 'smooth' : 'instant' });
    };
    rail.addEventListener('scroll', () => {
      if (railRaf) return;
      railRaf = requestAnimationFrame(() => {
        railRaf = 0;
        if (performance.now() < railLock) return;
        const mid = rail.scrollLeft + rail.clientWidth / 2;
        let best = 0, bd = 1e9;
        railItems.forEach((el, k) => { const d = Math.abs(el.offsetLeft + el.offsetWidth / 2 - mid); if (d < bd) { bd = d; best = k; } });
        if (best !== cur) show(best, false, 0, true);
      });
    }, { passive: true });
    rail.addEventListener('pointerdown', () => { railLock = 0; });   // the finger always wins
    addEventListener('resize', () => railTo(cur, false));

    function paint() {
      ring.style.rotate = `${rot}deg`;
      podEls.forEach((el, i) => { $('.pod__inner', el).style.rotate = `${-(i * step + rot)}deg`; });
    }
    function show(id, toExplore = false, spins = 0, fromRail = false) {
      const i = typeof id === 'number' ? id : byId[id];
      cur = (i + PODS.length) % PODS.length;
      const target = -cur * step;
      // shortest path from the current rotation, plus optional celebratory turns
      let d = ((target - rot) % 360 + 540) % 360 - 180;
      rot += d - spins * 360;
      paint();
      podEls.forEach((el, k) => el.classList.toggle('is-on', k === cur));
      coreImgs.forEach((im, k) => im.classList.toggle('is-on', k === cur));
      const p = PODS[cur];
      railItems.forEach((el, k) => el.classList.toggle('is-on', k === cur));
      if (!fromRail) railTo(cur, panel.dataset.view === 'explore');
      sec.style.setProperty('--pod', p.c); sec.style.setProperty('--pod-tint', p.t);
      if (toExplore) tab('explore'); else if (tE.getAttribute('aria-selected') === 'true') renderExplore();
    }

    // Drag to rotate
    let dragging = false, dragMoved = false, startA = 0, startRot = 0;
    const angle = e => { const r = wheel.getBoundingClientRect(); return Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)) * 180 / Math.PI; };
    wheel.addEventListener('pointerdown', e => { dragging = true; dragMoved = false; startA = angle(e); startRot = rot; });
    addEventListener('pointermove', e => {
      if (!dragging) return;
      let d = angle(e) - startA; d = ((d + 540) % 360) - 180;
      if (Math.abs(d) > 3 && !dragMoved) { dragMoved = true; wheel.classList.add('is-drag'); wheel.setPointerCapture?.(e.pointerId); }
      if (dragMoved) { rot = startRot + d; paint(); }
    });
    addEventListener('pointerup', () => {
      if (!dragging) return; dragging = false; wheel.classList.remove('is-drag');
      if (dragMoved) { const i = Math.round(-rot / step); show(((i % PODS.length) + PODS.length) % PODS.length, true); setTimeout(() => { dragMoved = false; }, 50); }
    });
    $('#wheelPrev').addEventListener('click', () => show(cur - 1, true));
    $('#wheelNext').addEventListener('click', () => show(cur + 1, true));
    wheel.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); show(cur + 1, true); podEls[cur].focus(); }
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); show(cur - 1, true); podEls[cur].focus(); }
    });

    // Tabs
    function tab(which) {
      const q = which === 'quiz';
      tQ.setAttribute('aria-selected', q); tE.setAttribute('aria-selected', !q);
      const was = panel.dataset.view; panel.dataset.view = which;
      if (!q && was !== which) railTo(cur, false);
      vQ.classList.toggle('is-on', q); vE.classList.toggle('is-on', !q);
      if (!q) renderExplore(); else renderQuiz();
    }
    tQ.addEventListener('click', () => tab('quiz'));
    tE.addEventListener('click', () => tab('explore'));

    const arrow = '<svg class="arr" viewBox="0 0 18 10" fill="none" stroke="currentColor"><path d="M0 5h17M12.5.5 17 5l-4.5 4.5"/></svg>';
    const podCard = (p, k) => `
      <p class="res__k">${k}</p>
      <img class="res__pod" src="assets/img/op-${p.id}.webp" width="560" height="560" alt="The Geneo ${p.name} OxyPod">
      <h3 class="res__name">Geneo ${p.name}</h3>
      <span class="res__goal">${p.goal}</span>
      <p class="res__line">${p.line}</p>
      <p class="res__ingk">Key ingredients</p>
      <p class="res__ing">${p.ing.join(', ')}</p>`;

    function renderExplore() {
      const p = PODS[cur];
      vE.innerHTML = podCard(p, `Treatment ${String(cur + 1).padStart(2, '0')} / ${String(PODS.length).padStart(2, '0')}`) + `
        <div class="res__actions">
          <a class="btn btn--solid" href="#contact">Get in touch ${arrow}</a>
          <a class="link" href="${learnUrl(p.id)}" target="_blank" rel="noopener">Learn more</a>
        </div>`;
      vE.classList.remove('is-on'); void vE.offsetWidth; vE.classList.add('is-on');
    }

    function renderQuiz() {
      if (result) return renderResult();
      const s = QUIZ[quiz.i];
      vQ.innerHTML = `
        <div class="q__meta"><span class="q__step">Question ${quiz.i + 1} / ${QUIZ.length}</span>
          <span class="q__dots">${QUIZ.map((_, k) => `<i class="${k <= quiz.i ? 'is-on' : ''}"></i>`).join('')}</span></div>
        <h3 class="q__title">${s.q}</h3>
        <div class="q__opts ${s.one ? 'q__opts--1' : ''}">${s.opts.map((o, k) => `
          <button type="button" class="opt" data-k="${k}" aria-pressed="${quiz.a[quiz.i] === k}" >
            ${o.pod ? `<img src="assets/img/op-${o.pod}-s.webp" width="200" height="200" alt="">` : ''}<span>${o.label}</span></button>`).join('')}</div>
        <div class="q__nav"><button type="button" class="q__back ${quiz.i ? 'is-on' : ''}">Back</button></div>`;
      $$('.opt', vQ).forEach(b => {
        const o = s.opts[+b.dataset.k];
        if (o.pod) b.addEventListener('mouseenter', () => fine && show(o.pod));
        b.addEventListener('click', () => {
          quiz.a[quiz.i] = +b.dataset.k;
          $$('.opt', vQ).forEach(x => x.setAttribute('aria-pressed', x === b));
          if (o.pod) show(o.pod);
          setTimeout(() => {
            if (quiz.i < QUIZ.length - 1) { quiz.i++; vQ.classList.remove('is-on'); void vQ.offsetWidth; vQ.classList.add('is-on'); renderQuiz(); }
            else finish();
            keepInView();
          }, 380);
        });
      });
      $('.q__back', vQ).addEventListener('click', () => { quiz.i = Math.max(0, quiz.i - 1); renderQuiz(); keepInView(); });
    }

    // on a phone the tapped answer can sit far below the next question
    function keepInView() {
      if (desktop()) return;
      const top = panel.getBoundingClientRect().top, bar = $('#hdr').offsetHeight + 14;
      if (top < bar - 4) scrollTo({ top: top + scrollY - bar, behavior: reduce ? 'auto' : 'smooth' });
    }

    function finish() {
      const score = Object.fromEntries(PODS.map(p => [p.id, 0]));
      quiz.a.forEach((k, i) => Object.entries(QUIZ[i].opts[k].w).forEach(([id, v]) => { score[id] += v; }));
      const best = Object.entries(score).sort((a, b) => b[1] - a[1])[0][0];
      result = best;
      show(best, false, reduce ? 0 : 1);
      renderResult();
    }

    function renderResult() {
      const p = PODS[byId[result]];
      vQ.innerHTML = podCard(p, 'Your match') + `
        <div class="res__actions">
          <a class="btn btn--solid" href="#contact">Get in touch ${arrow}</a>
          <a class="link" href="${learnUrl(p.id)}" target="_blank" rel="noopener">Learn more</a>
          <button type="button" class="link" id="retake">Retake</button>
        </div>`;
      vQ.classList.remove('is-on'); void vQ.offsetWidth; vQ.classList.add('is-on');
      $('#retake').addEventListener('click', () => { quiz = { i: 0, a: [] }; result = null; renderQuiz(); });
    }


    // Idle drift until the visitor touches the wheel
    let idle = true;
    wheel.addEventListener('pointerdown', () => { idle = false; });
    sec.addEventListener('click', () => { idle = false; });
    if (!reduce) {
      const io = new IntersectionObserver(([en]) => {
        if (!en.isIntersecting || !idle || !desktop()) return;
        let k = 0;
        const t = setInterval(() => { if (!idle || k++ > 2) return clearInterval(t); show(cur + 1); }, 2200);
      }, { threshold: .5 });
      io.observe(wheel);
    }
    wheel.tabIndex = -1;

    show(0); renderQuiz();
    return { show: (id, explore) => { idle = false; show(id, explore); } };
  })();

  /* ------------------------------------------------------ before & after */
  $$('[data-cmp]').forEach(c => {
    const input = $('input', c);
    const set = v => c.style.setProperty('--p', `${v}%`);
    input.addEventListener('input', () => set(input.value));
    let down = false;
    const at = e => { const r = c.getBoundingClientRect(), v = clamp((e.clientX - r.left) / r.width * 100, 0, 100); input.value = v; set(v); };
    c.addEventListener('pointerdown', e => { down = true; c.sweep?.kill(); c.setPointerCapture?.(e.pointerId); if (e.pointerType === 'mouse') at(e); });
    c.addEventListener('pointermove', e => { if (down) at(e); });
    ['pointerup', 'pointercancel'].forEach(k => c.addEventListener(k, e => { if (down && k === 'pointerup') at(e); down = false; }));
    if (hasGsap && !reduce) {
      const o = { v: 50 };
      ScrollTrigger.create({
        trigger: c, start: 'top 75%', once: true,
        onEnter: () => c.sweep = gsap.timeline({ onUpdate: () => { set(o.v); input.value = o.v; } })
          .to(o, { v: 78, duration: .9, ease: 'power2.inOut' })
          .to(o, { v: 24, duration: 1.1, ease: 'power2.inOut' })
          .to(o, { v: 50, duration: .8, ease: 'power2.inOut' }),
      });
    }
  });

  /* --------------------------------------------------------- count-up */
  $$('[data-count]').forEach(el => {
    if (!hasGsap || reduce) return;
    const end = +el.dataset.count, o = { v: 0 }; el.textContent = '0';
    ScrollTrigger.create({ trigger: el, start: 'top 85%', once: true,
      onEnter: () => gsap.to(o, { v: end, duration: 2, ease: 'expo.out', onUpdate: () => { el.textContent = Math.round(o.v); } }) });
  });

  /* --------------------------------------------------- what to expect */
  // Desktop: one sticky frame, each step wipes its film in and only that film plays.
  (() => {
    const media = $('#expectMedia'), figs = $$('#expectMedia figure'), count = $('#expectCount');
    const vids = figs.map(f => $('video', f));
    let cur = 0, inView = false;
    const sync = () => vids.forEach((v, k) => playIf(v, inView && k === cur && desktop()));
    const set = i => {
      if (i !== cur && vids[i].readyState) vids[i].currentTime = 0;   // each film starts from its first shot
      cur = i; figs.forEach((f, k) => f.classList.toggle('is-on', k <= i)); count.textContent = `0${i + 1} / 03`; sync();
    };
    new IntersectionObserver(([en]) => { inView = en.isIntersecting; sync(); }).observe(media);
    if (!hasGsap) return;
    $$('.estep').forEach((s, i) => ScrollTrigger.create({ trigger: s, start: 'top 60%', end: 'bottom 60%', onEnter: () => set(i), onEnterBack: () => set(i) }));
  })();

  /* ---------------------------------------------------------- lead forms */
  // The full form at #contact and the sticky one share validation and endpoint.
  function wireLead(f, err, done, wrapSel) {
    if (!f) return;
    f.addEventListener('submit', async e => {
      e.preventDefault();
      let bad = null;
      $$('[required]', f).forEach(el => {
        const ok = el.type === 'checkbox' ? el.checked : el.value.trim() && el.checkValidity();
        el.closest(wrapSel).classList.toggle('is-bad', !ok);
        if (!ok && !bad) bad = el;
      });
      if (bad) { err.textContent = 'Please complete the highlighted fields.'; bad.focus(); return; }
      err.textContent = '';
      if (FORM_ENDPOINT) {
        try { await fetch(FORM_ENDPOINT, { method: 'POST', body: new FormData(f) }); }
        catch { err.textContent = 'Something went wrong. Please try again.'; return; }
      }
      f.classList.add('is-done'); done.focus();
    });
    f.addEventListener('input', e => e.target.closest(wrapSel)?.classList.remove('is-bad'));
  }
  wireLead($('#lead'), $('#leadErr'), $('#leadDone'), '.fld, .chk');
  wireLead($('#dockForm'), $('#dockErr'), $('#dockDone'), '.dfld, .dchk');

  /* ---------------------------------------------------------------- FAQ */
  $$('.qa__q').forEach(b => b.addEventListener('click', () => {
    const open = b.getAttribute('aria-expanded') === 'true';
    b.setAttribute('aria-expanded', !open);
    setTimeout(() => hasGsap && ScrollTrigger.refresh(), 650);
  }));

  /* ------------------------------------------------------ header + bars */
  (() => {
    const hdr = $('#hdr'), bar = $('#progress');
    const on = y => {
      const max = document.documentElement.scrollHeight - innerHeight;
      bar.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
      hdr.classList.toggle('is-scrolled', y > 40);
    };
    addEventListener('scroll', () => on(scrollY), { passive: true });
    on(scrollY);
  })();

  /* --------------------------------------------------- sticky lead form */
  // 17 Nov feedback 8: the form travels with the visitor. It appears once the hero
  // is behind them, opens by itself on wide screens (a tab on phones), and steps
  // aside while the full form at #contact is on screen.
  (() => {
    const dock = $('#dock'), tab = $('#dockTab'); if (!dock) return;
    const KEY = 'geneo-dock';
    let pref = null; try { pref = sessionStorage.getItem(KEY); } catch {}
    const wide = () => innerWidth > 1100;
    const setOpen = (o, remember) => {
      dock.classList.toggle('is-open', o); tab.setAttribute('aria-expanded', o);
      if (remember) try { sessionStorage.setItem(KEY, o ? 'open' : 'closed'); } catch {}
    };
    setOpen(pref === 'open');
    tab.addEventListener('click', () => setOpen(!dock.classList.contains('is-open'), true));
    $('#veil').addEventListener('click', () => setOpen(false, true));
    let past = false, atForm = false, first = true;
    const sync = () => {
      const show = past && !atForm;
      dock.classList.toggle('is-on', show);
      if (show && first) { first = false; if (!pref && wide()) setOpen(true); }
    };
    new IntersectionObserver(([en]) => { past = !en.isIntersecting && en.boundingClientRect.top < 0; sync(); }).observe($('.hero'));
    new IntersectionObserver(([en]) => { atForm = en.isIntersecting; sync(); }, { threshold: .15 }).observe($('#contact'));
    addEventListener('keydown', e => { if (e.key === 'Escape' && dock.classList.contains('is-open') && !wide()) setOpen(false, true); });
  })();

  /* ------------------------------------------------------------ scrollspy */
  (() => {
    const ids = [...new Set($$('[data-spy]').map(a => a.dataset.spy))];
    const secs = ids.map(id => document.getElementById(id)).filter(Boolean);
    const nav = $('.hdr__links'); let lit;
    const mark = id => {
      if (id === lit) return; lit = id;
      $$('[data-spy]').forEach(a => a.classList.toggle('is-active', a.dataset.spy === id));
      if (nav.scrollWidth > nav.clientWidth + 2) {
        const a = id && $(`[data-spy="${id}"]`, nav);
        nav.scrollTo({ left: a ? a.offsetLeft - nav.offsetLeft - 20 : 0, behavior: reduce ? 'auto' : 'smooth' });
      }
    };
    const pick = () => {
      let cur = null;
      secs.forEach(sec => { if (sec.getBoundingClientRect().top < innerHeight * .35) cur = sec.id; });
      const last = secs[secs.length - 1];
      if (cur && last && last.getBoundingClientRect().bottom < innerHeight * .2) cur = null;   // past FAQ: nothing lit
      mark(cur);
    };
    addEventListener('scroll', pick, { passive: true });
    addEventListener('resize', pick); pick();
  })();

  /* ---------------------------------------------- tilt + light on cards */
  if (fine && !reduce) {
    $$('[data-tilt], .tcard, .qbtn').forEach(el => {
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        el.style.setProperty('--mx', `${x * 100}%`); el.style.setProperty('--my', `${y * 100}%`);
        if (el.hasAttribute('data-tilt')) { el.style.setProperty('--ry', `${(x - .5) * 8}deg`); el.style.setProperty('--rx', `${(.5 - y) * 6}deg`); }
      });
      el.addEventListener('pointerleave', () => { el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg'); });
    });
  }

  /* ------------------------------------------------------ cursor, magnets */
  if (fine && !reduce) {
    const cur = $('#cursor'), ringEl = $('#cursorRing');
    let x = innerWidth / 2, y = innerHeight / 2, cx = x, cy = y;
    addEventListener('pointermove', e => { x = e.clientX; y = e.clientY; cur.style.opacity = 1; });
    (function f() { cx = lerp(cx, x, .2); cy = lerp(cy, y, .2); cur.style.transform = `translate(${cx}px,${cy}px)`; requestAnimationFrame(f); })();
    $$('[data-cursor]').forEach(el => {
      el.addEventListener('mouseenter', () => { ringEl.textContent = el.dataset.cursor; cur.classList.add('is-label'); });
      el.addEventListener('mouseleave', () => cur.classList.remove('is-label'));
    });
    if (hasGsap) document.addEventListener('mousemove', e => {
      const m = e.target.closest('[data-magnet]');
      $$('[data-magnet].is-mag').forEach(b => { if (b !== m) { b.classList.remove('is-mag'); gsap.to(b, { x: 0, y: 0, duration: .8, ease: 'elastic.out(1,.4)' }); } });
      if (!m) return;
      const r = m.getBoundingClientRect();
      m.classList.add('is-mag');
      gsap.to(m, { x: (e.clientX - r.left - r.width / 2) * .25, y: (e.clientY - r.top - r.height / 2) * .35, duration: .5, ease: 'power3.out' });
    });
  }

  addEventListener('load', () => hasGsap && ScrollTrigger.refresh());
})();
