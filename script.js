/* =========================================================
   Yukti's birthday story — engine
   You shouldn't need to edit this file: all words, photos,
   the video and timings live in content.js
   ========================================================= */
(() => {
  'use strict';

  const C = window.BIRTHDAY || {};
  const T = Object.assign({ title: 7500, perWord: 290, photo: 4200, autoBlow: 14000 }, C.timing || {});
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const body = document.body;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const rand = (a, b) => a + Math.random() * (b - a);
  const setText = (sel, txt) => { const el = $(sel); if (el && txt != null) el.textContent = txt; };

  /* ---------------- Fill in the content ---------------- */
  const name = C.name || 'You';
  $$('[data-name]').forEach(el => { el.textContent = name; });
  document.title = `For ${name}, with love ♡`;
  setText('#titleSub', C.subtitle);
  setText('#letterGreeting', C.letterGreeting);
  setText('#letterTitle', C.letterTitle);
  setText('#letterSign', C.letterSign);
  setText('#photosTitle', C.photosTitle);
  setText('#filmTitle', C.filmTitle);
  setText('#filmNote', C.filmNote);
  setText('#wishHint', C.wishHint);
  setText('#endingTitle', C.endingTitle);
  setText('#endingMessage', C.endingMessage);

  // "Happy Birthday" — every letter drops in on its own
  const hb = $('#hb');
  const hbText = hb.textContent.trim();
  hb.setAttribute('aria-label', hbText);
  hb.textContent = '';
  let ci = 0;
  hbText.split(' ').forEach((word, wi) => {
    if (wi > 0) hb.appendChild(document.createTextNode(' '));
    const w = document.createElement('span');
    w.style.display = 'inline-block';
    w.style.whiteSpace = 'nowrap';
    w.setAttribute('aria-hidden', 'true');
    [...word].forEach(ch => {
      const s = document.createElement('span');
      s.className = 'ch';
      s.textContent = ch;
      s.style.setProperty('--i', ci++);
      w.appendChild(s);
    });
    ci++;
    hb.appendChild(w);
  });

  // Letter
  const paras = (C.letter || []).filter(p => p && p.trim());
  const letterBody = $('#letterBody');
  const letterScroll = $('#letterScroll');
  paras.forEach(txt => {
    const p = document.createElement('p');
    p.textContent = txt.trim();
    letterBody.appendChild(p);
  });
  const pEls = $$('p', letterBody);
  const pDur = paras.map(p => Math.max(3800, p.trim().split(/\s+/).length * T.perWord + 1400));
  const pStart = [];
  pDur.reduce((acc, d, i) => { pStart[i] = acc; return acc + d; }, 0);
  const letterTotal = pDur.reduce((a, b) => a + b, 0) || 4000;

  // Photos (3D ring + orbit on the title screen)
  const photos = (C.photos || []).filter(p => p && p.src);
  const n = Math.max(1, photos.length);
  const ring = $('#ring');
  const orbit = $('#orbit');
  photos.forEach((ph, i) => {
    const fig = document.createElement('figure');
    fig.className = 'card';
    fig.style.setProperty('--i', i);
    const img = new Image();
    img.src = ph.src;
    img.alt = ph.title || `Photo ${i + 1}`;
    img.decoding = 'async';
    fig.appendChild(img);
    ring.appendChild(fig);

    const o = new Image();
    o.src = ph.src;
    o.alt = '';
    o.style.setProperty('--i', i);
    o.style.setProperty('--n', n);
    orbit.appendChild(o);
  });
  const cards = $$('.card', ring);
  const caption = $('#caption');

  function layout() {
    const pw = ring.offsetWidth || 160;
    const R = n > 1 ? (pw / 2) / Math.tan(Math.PI / n) * 1.18 : 0;
    ring.style.setProperty('--pr', `${R}px`);
    ring.style.setProperty('--step', `${360 / n}deg`);
    const tw = orbit.offsetWidth || 90;
    const r = Math.max((tw / 2) / Math.tan(Math.PI / n) * 1.5, Math.min(window.innerWidth * 0.42, 330));
    $$('img', orbit).forEach(img => img.style.setProperty('--r', `${r}px`));
  }

  // Film
  const film = $('#film');
  const filmPlay = $('#filmPlay');
  if (C.poster) film.poster = C.poster;
  film.src = C.video || '';

  // Real-photo backdrop that changes with each screen
  const backdrop = document.createElement('div');
  backdrop.className = 'backdrop';
  backdrop.setAttribute('aria-hidden', 'true');
  body.prepend(backdrop);
  const grain = document.createElement('div');
  grain.className = 'grain';
  body.appendChild(grain);
  const P = i => (photos[i % Math.max(1, photos.length)] || {}).src;
  const BG = { gate: [0, 'blur'], title: [0, 'sharp'], letter: [2, 'blur'], photos: null, film: [1, 'blur'], finale: [3, 'sharp'] };
  function setBackdrop(id) {
    $$('.layer', backdrop).forEach(o => { o.classList.remove('on'); setTimeout(() => o.remove(), 1800); });
    const b = BG[id];
    if (!b || !P(b[0])) return;
    const l = document.createElement('div');
    l.className = `layer ${b[1]}`;
    l.style.backgroundImage = `url("${P(b[0])}")`;
    backdrop.appendChild(l);
    requestAnimationFrame(() => requestAnimationFrame(() => l.classList.add('on')));
  }
  setBackdrop('gate');

  // Candles
  const candles = $('#candles');
  const count = clamp(C.candles || 5, 1, 9);
  for (let i = 0; i < count; i++) {
    const c = document.createElement('span');
    c.className = 'candle';
    const x = count === 1 ? 50 : 6 + (i / (count - 1)) * 88;
    c.style.left = `calc(${x}% - 4.5px)`;
    c.style.bottom = `${i % 2 ? 8 : 0}px`;
    c.innerHTML = '<span class="flame"></span><span class="smoke"></span>';
    candles.appendChild(c);
  }

  // Toast for small messages
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.setAttribute('role', 'status');
  body.appendChild(toast);
  let toastTimer;
  function showToast(msg, ms = 2600) {
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), ms);
  }

  /* ---------------- Background: 3D hearts & stars ---------------- */
  const sky = $('#sky');
  const sctx = sky.getContext('2d');
  let W = 0, H = 0, DPR = 1;

  function makeSprite(size, draw) {
    const c = document.createElement('canvas');
    c.width = c.height = size;
    draw(c.getContext('2d'), size);
    return c;
  }
  function heartPath(x, cx, cy, s) {
    x.beginPath();
    x.moveTo(cx, cy + s * 0.38);
    x.bezierCurveTo(cx - s * 0.95, cy - s * 0.2, cx - s * 0.5, cy - s * 0.95, cx, cy - s * 0.42);
    x.bezierCurveTo(cx + s * 0.5, cy - s * 0.95, cx + s * 0.95, cy - s * 0.2, cx, cy + s * 0.38);
    x.closePath();
  }
  const glowHeart = (fill, glow) => makeSprite(96, (x, s) => {
    const g = x.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    g.addColorStop(0, glow); g.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = g; x.fillRect(0, 0, s, s);
    heartPath(x, s / 2, s / 2 + 4, s * 0.36);
    const hg = x.createLinearGradient(0, s * 0.25, 0, s * 0.8);
    hg.addColorStop(0, '#fff'); hg.addColorStop(0.35, fill); hg.addColorStop(1, fill);
    x.fillStyle = hg; x.fill();
  });
  const sparkle = makeSprite(64, (x, s) => {
    const g = x.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    g.addColorStop(0, 'rgba(255,240,200,.9)'); g.addColorStop(.25, 'rgba(255,211,110,.35)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = g; x.fillRect(0, 0, s, s);
    x.fillStyle = '#fff';
    x.beginPath();
    const c = s / 2, L = s * 0.42, w = s * 0.06;
    x.moveTo(c, c - L); x.quadraticCurveTo(c + w, c - w, c + L, c); x.quadraticCurveTo(c + w, c + w, c, c + L);
    x.quadraticCurveTo(c - w, c + w, c - L, c); x.quadraticCurveTo(c - w, c - w, c, c - L);
    x.fill();
  });
  const bokeh = (r, g, b) => makeSprite(96, (x, sz) => {
    const gr = x.createRadialGradient(sz / 2, sz / 2, 0, sz / 2, sz / 2, sz / 2);
    gr.addColorStop(0, `rgba(${r},${g},${b},.55)`); gr.addColorStop(.55, `rgba(${r},${g},${b},.32)`);
    gr.addColorStop(.8, `rgba(${r},${g},${b},.12)`); gr.addColorStop(1, `rgba(${r},${g},${b},0)`);
    x.fillStyle = gr; x.fillRect(0, 0, sz, sz);
  });
  const sprites = [bokeh(255, 214, 160), bokeh(255, 190, 150), bokeh(255, 236, 210), bokeh(255, 170, 140)];
  const Z_FAR = 1.25, Z_NEAR = 0.16;
  let parts = [], stars = [];
  function spawn(p, far) {
    p.x = rand(-1.3, 1.3);
    p.y = rand(-1.2, 1.2);
    p.z = far ? Z_FAR : rand(0.3, Z_FAR);
    p.s = sprites[(Math.random() * sprites.length) | 0];
    p.size = rand(30, 70);
    p.rot = rand(-0.5, 0.5);
    p.vr = rand(-0.0006, 0.0006);
    p.vy = rand(0.00002, 0.00006);
    p.wob = rand(0, Math.PI * 2);
    return p;
  }
  function resize() {
    DPR = Math.min(2, window.devicePixelRatio || 1);
    W = window.innerWidth; H = window.innerHeight;
    [sky, fxc].forEach(c => { c.width = W * DPR; c.height = H * DPR; });
    const N = reduce ? 22 : (W < 700 ? 46 : 80);
    parts = Array.from({ length: N }, () => spawn({}, false));
    stars = Array.from({ length: W < 700 ? 90 : 160 }, () => ({
      x: Math.random() * W, y: Math.random() * H, r: rand(0.4, 1.4), t: rand(0, Math.PI * 2), sp: rand(0.0008, 0.0025),
    }));
    layout();
  }

  let warp = 1, camX = 0, camY = 0, tgtX = 0, tgtY = 0, clock = 0;
  function drawSky(dt) {
    clock += dt;
    warp += (1 - warp) * Math.min(1, dt * 0.0025);
    const driftX = Math.sin(clock / 5200) * 0.35, driftY = Math.cos(clock / 6100) * 0.25;
    const k = 1 - Math.pow(0.94, dt / 16);
    camX += (tgtX + driftX - camX) * k;
    camY += (tgtY + driftY - camY) * k;

    sctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    sctx.clearRect(0, 0, W, H);
    // stars
    sctx.fillStyle = '#fff';
    for (const s of stars) {
      s.t += s.sp * dt;
      sctx.globalAlpha = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(s.t));
      sctx.fillRect(s.x - camX * 6, s.y - camY * 6, s.r, s.r);
    }
    // hearts & sparkles in 3D
    const speed = reduce ? 0.3 : 1;
    for (const p of parts) {
      p.z -= dt * 0.000012 * warp * speed;
      p.y -= dt * p.vy * speed;
      p.rot += p.vr * dt;
      p.wob += dt * 0.001;
      if (p.z < Z_NEAR || p.y < -1.5) spawn(p, true);
      const sc = 0.62 / p.z;
      const sx = W / 2 + (p.x + Math.sin(p.wob) * 0.03) * (W / 2) * sc - camX * 28 / p.z;
      const sy = H / 2 + p.y * (H / 2) * sc - camY * 28 / p.z;
      const size = p.size * sc;
      if (sx < -size || sx > W + size || sy < -size || sy > H + size) { if (p.z < 0.6) spawn(p, true); continue; }
      sctx.globalAlpha = clamp((Z_FAR - p.z) * 3, 0, 1) * clamp((p.z - Z_NEAR) * 5, 0, 1) * 0.45;
      sctx.setTransform(DPR, 0, 0, DPR, sx * DPR, sy * DPR);
      sctx.rotate(p.rot);
      sctx.drawImage(p.s, -size / 2, -size / 2, size, size);
    }
    sctx.globalAlpha = 1;
  }

  // Parallax: pointer on desktop, tilt on Android, gentle drift everywhere
  window.addEventListener('pointermove', e => {
    if (e.pointerType === 'touch') return;
    tgtX = (e.clientX / W - 0.5) * 2;
    tgtY = (e.clientY / H - 0.5) * 2;
  }, { passive: true });
  window.addEventListener('deviceorientation', e => {
    if (e.gamma == null) return;
    tgtX = clamp(e.gamma / 30, -1, 1);
    tgtY = clamp((e.beta - 45) / 30, -1, 1);
  }, { passive: true });
  let lastVar = 0;
  function pushParallax(ts) {
    if (ts - lastVar < 90) return;
    lastVar = ts;
    const root = document.documentElement.style;
    root.setProperty('--px', `${(camX * 5).toFixed(2)}deg`);
    root.setProperty('--py', `${(-camY * 3.5).toFixed(2)}deg`);
  }

  /* ---------------- Confetti & fireworks ---------------- */
  const fxc = $('#fx');
  const fctx = fxc.getContext('2d');
  const COLORS = ['#ff6f9f', '#ffd36e', '#ffffff', '#c9a7ff', '#7fe0ff', '#ff9ec0'];
  let fx = [];
  function confetti(x, y, num = 100, power = 1) {
    for (let i = 0; i < num; i++) {
      const a = rand(-Math.PI, 0) + rand(-0.3, 0.3);
      const v = rand(0.35, 1.15) * power;
      fx.push({
        t: 'c', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 0.25 * power,
        w: rand(6, 11), h: rand(9, 16), c: COLORS[(Math.random() * COLORS.length) | 0],
        r: rand(0, 6), vr: rand(-0.012, 0.012), f: rand(0, 6), vf: rand(0.006, 0.018), life: rand(3500, 5500),
      });
    }
  }
  function rain(num = 50) {
    for (let i = 0; i < num; i++) {
      fx.push({
        t: 'c', x: rand(0, W), y: rand(-60, -10), vx: rand(-0.06, 0.06), vy: rand(0.05, 0.2),
        w: rand(6, 10), h: rand(9, 15), c: COLORS[(Math.random() * COLORS.length) | 0],
        r: rand(0, 6), vr: rand(-0.01, 0.01), f: rand(0, 6), vf: rand(0.006, 0.016), life: 7000,
      });
    }
  }
  function firework(x = rand(W * 0.15, W * 0.85), y = rand(H * 0.12, H * 0.42)) {
    const c1 = COLORS[(Math.random() * COLORS.length) | 0];
    const c2 = COLORS[(Math.random() * COLORS.length) | 0];
    const num = reduce ? 30 : 70;
    for (let i = 0; i < num; i++) {
      const a = (i / num) * Math.PI * 2 + rand(-0.05, 0.05);
      const v = rand(0.12, 0.38);
      fx.push({ t: 's', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, c: i % 2 ? c1 : c2, life: rand(900, 1500), max: 1500 });
    }
    // heart-shaped inner burst
    for (let i = 0; i < 24; i++) {
      const tt = (i / 24) * Math.PI * 2;
      const hx = 16 * Math.pow(Math.sin(tt), 3);
      const hy = -(13 * Math.cos(tt) - 5 * Math.cos(2 * tt) - 2 * Math.cos(3 * tt) - Math.cos(4 * tt));
      fx.push({ t: 's', x, y, vx: hx * 0.012, vy: hy * 0.012, c: '#ff6f9f', life: 1300, max: 1300 });
    }
  }
  function drawFx(dt) {
    if (!fx.length) { if (fxDirty) { fctx.setTransform(1, 0, 0, 1, 0, 0); fctx.clearRect(0, 0, fxc.width, fxc.height); fxDirty = false; } return; }
    fxDirty = true;
    fctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    fctx.clearRect(0, 0, W, H);
    const drag = Math.pow(0.985, dt / 16);
    const sdrag = Math.pow(0.965, dt / 16);
    fx = fx.filter(p => (p.life -= dt) > 0 && p.y < H + 40);
    for (const p of fx) {
      if (p.t === 'c') {
        p.vx *= drag; p.vy = p.vy * drag + 0.0011 * dt;
        p.vy = Math.min(p.vy, 0.32);
        p.x += p.vx * dt + Math.sin(p.f) * 0.3; p.y += p.vy * dt;
        p.r += p.vr * dt; p.f += p.vf * dt;
        fctx.globalAlpha = Math.min(1, p.life / 600);
        fctx.setTransform(DPR, 0, 0, DPR, p.x * DPR, p.y * DPR);
        fctx.rotate(p.r);
        fctx.scale(1, Math.cos(p.f));
        fctx.fillStyle = p.c;
        fctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      } else {
        p.vx *= sdrag; p.vy = p.vy * sdrag + 0.00018 * dt;
        const ox = p.x, oy = p.y;
        p.x += p.vx * dt; p.y += p.vy * dt;
        fctx.setTransform(DPR, 0, 0, DPR, 0, 0);
        fctx.globalAlpha = clamp(p.life / p.max, 0, 1);
        fctx.strokeStyle = p.c;
        fctx.lineWidth = 2.2;
        fctx.beginPath();
        fctx.moveTo(ox - p.vx * 40, oy - p.vy * 40);
        fctx.lineTo(p.x, p.y);
        fctx.stroke();
      }
    }
    fctx.globalAlpha = 1;
  }
  let fxDirty = false;

  /* ---------------- Story engine ---------------- */
  const sceneEls = $$('.scene');
  const el = id => $(`.scene[data-scene="${id}"]`);
  const finaleEl = el('finale');
  const cake = $('#cake');

  let letterK = -1, letterManual = false;
  let photoK = -1;
  let blown = false, fwCount = 0, lastFw = 0;

  const scenes = [
    { id: 'gate', manual: true },
    { id: 'title', dur: () => T.title },
    {
      id: 'letter', dur: () => letterTotal,
      enter() { letterK = -1; letterManual = false; letterScroll.scrollTop = 0; pEls.forEach(p => p.classList.remove('past', 'active')); },
      tick: letterTick,
    },
    {
      id: 'photos', dur: () => n * T.photo + 500,
      enter() { layout(); photoK = -1; photoTick(0); },
      tick: photoTick,
    },
    {
      id: 'film', media: true,
      enter() { filmPlay.hidden = true; try { film.currentTime = 0; } catch (e) { /* not loaded yet */ } setTimeout(playFilm, 700); },
      exit() { film.pause(); },
    },
    {
      id: 'finale', dur: () => Infinity,
      enter() { finaleEl.classList.add('wished'); if (!reduce) setTimeout(() => rain(30), 1600); },
      tick: finaleTick,
    },
  ];
  const timed = scenes.map((s, i) => i).filter(i => i > 0 && i < scenes.length - 1);

  // progress bar
  const progress = $('#progress');
  const segFills = timed.map(() => {
    const seg = document.createElement('span');
    seg.className = 'seg';
    const f = document.createElement('i');
    seg.appendChild(f);
    progress.appendChild(seg);
    return f;
  });
  function paintProgress(frac) {
    timed.forEach((sceneIdx, j) => {
      const w = sceneIdx < idx ? 1 : sceneIdx > idx ? 0 : clamp(frac, 0, 1);
      segFills[j].style.width = `${(w * 100).toFixed(2)}%`;
    });
  }

  let idx = 0, elapsed = 0, playing = true, rate = 1, last = performance.now();

  function go(i) {
    if (i < 0 || i >= scenes.length || i === idx) return;
    const prevScene = scenes[idx];
    const prevEl = sceneEls[idx];
    prevScene.exit && prevScene.exit();
    prevEl.classList.remove('is-active');
    prevEl.classList.add('is-leaving');
    setTimeout(() => prevEl.classList.remove('is-leaving'), 1200);

    idx = i;
    elapsed = 0;
    const s = scenes[idx];
    sceneEls[idx].classList.remove('is-leaving');
    sceneEls[idx].classList.add('is-active');
    setBackdrop(s.id);
    body.classList.toggle('at-gate', idx === 0);
    warp = reduce ? 1 : 4;
    s.enter && s.enter();
    setPlaying(true, true);
    paintProgress(0);
  }
  const next = () => { if (idx > 0 && idx < scenes.length - 1) go(idx + 1); };
  const prev = () => { if (idx > 1) go(idx - 1); };

  const playBtn = $('#playBtn');
  function setPlaying(on, silent) {
    if (on && !playing && scenes[idx].id === 'letter' && letterManual) {
      // resume from the paragraph you scrolled to
      const mid = letterScroll.scrollTop + letterScroll.clientHeight / 2;
      let best = 0, bestD = Infinity;
      pEls.forEach((p, k) => { const d = Math.abs(p.offsetTop + p.offsetHeight / 2 - mid); if (d < bestD) { bestD = d; best = k; } });
      elapsed = pStart[best] || 0;
      letterK = -1;
      letterManual = false;
    }
    playing = on;
    body.classList.toggle('is-paused', !on);
    playBtn.setAttribute('aria-label', on ? 'Pause' : 'Play');
    if (scenes[idx].id === 'film' && !silent) { on ? playFilm() : film.pause(); }
  }

  function letterTick(e, dt) {
    if (!pEls.length) return;
    let k = 0;
    while (k < pStart.length - 1 && e >= pStart[k + 1]) k++;
    if (k !== letterK) {
      letterK = k;
      pEls.forEach((p, j) => { p.classList.toggle('past', j < k); p.classList.toggle('active', j === k); });
    }
    const p = pEls[k];
    const frac = clamp((e - pStart[k]) / pDur[k], 0, 1);
    const viewH = letterScroll.clientHeight;
    const pH = p.offsetHeight;
    const win = viewH * 0.6;
    let target;
    if (pH <= win) target = p.offsetTop - (viewH - pH) / 2;
    else target = p.offsetTop - viewH * 0.2 + clamp((frac - 0.08) / 0.84, 0, 1) * (pH - win);
    target = clamp(target, 0, letterScroll.scrollHeight - viewH);
    const kk = 1 - Math.pow(0.93, dt / 16);
    letterScroll.scrollTop += (target - letterScroll.scrollTop) * kk;
  }

  function photoTick(e) {
    const k = Math.min(n - 1, Math.floor(e / T.photo));
    if (k === photoK) return;
    photoK = k;
    ring.style.setProperty('--angle', `${-k * (360 / n)}deg`);
    cards.forEach((c, j) => c.classList.toggle('front', j === k));
    const ph = photos[k] || {};
    caption.classList.add('swap');
    setTimeout(() => {
      $('b', caption).textContent = ph.title || '';
      $('span', caption).textContent = ph.caption || '';
      caption.classList.remove('swap');
    }, k === 0 && e === 0 ? 0 : 380);
  }

  function finaleTick() {}
  function blow() {
    if (blown) return;
    blown = true;
    cake.classList.add('blown');
    finaleEl.classList.add('wished');
    const r = cake.getBoundingClientRect();
    confetti(r.left + r.width / 2, r.top + r.height * 0.25, reduce ? 60 : 180, 1.2);
    [0, 350, 700, 1100].forEach(d => setTimeout(() => firework(), d));
    if (!reduce) for (let i = 0; i < 6; i++) setTimeout(() => rain(35), 300 + i * 450);
  }
  cake.addEventListener('click', blow);

  // Film helpers
  function playFilm() {
    if (scenes[idx].id !== 'film' || !playing) return;
    film.muted = false;
    const pr = film.play();
    if (pr && pr.catch) {
      pr.then(() => { filmPlay.hidden = true; }).catch(() => {
        film.muted = true;
        film.play().then(() => showToast('Tap the video for sound 🔊', 3500)).catch(() => { filmPlay.hidden = false; });
      });
    }
  }
  filmPlay.addEventListener('click', e => {
    e.stopPropagation();
    filmPlay.hidden = true;
    film.muted = false;
    setPlaying(true, true);
    film.play().catch(() => { filmPlay.hidden = false; });
  });
  film.addEventListener('click', () => {
    if (film.muted) { film.muted = false; showToast('Sound on 🔊', 1400); return; }
    setPlaying(film.paused);
  });
  film.addEventListener('ended', () => { if (scenes[idx].id === 'film') next(); });
  film.addEventListener('error', () => {
    if (scenes[idx].id === 'film') { showToast('The video could not load, skipping ahead ♡', 3000); setTimeout(next, 2500); }
  });

  /* ---------------- Opening the gift ---------------- */
  const gift = $('#gift');
  let opened = false;
  gift.addEventListener('click', () => {
    if (opened) return;
    opened = true;
    gift.classList.add('opening');
    // Unlock the video for sound later (iPhone needs this inside a tap)
    try {
      film.muted = false;
      const pr = film.play();
      if (pr && pr.then) pr.then(() => { film.pause(); film.currentTime = 0; }).catch(() => {});
      film.pause();
    } catch (e) { /* ignore */ }
    setTimeout(() => go(1), 700);
  });

  /* ---------------- Controls ---------------- */
  $('#nextBtn').addEventListener('click', next);
  $('#prevBtn').addEventListener('click', prev);
  playBtn.addEventListener('click', () => setPlaying(!playing));
  const speeds = [1, 1.5, 2];
  const speedBtn = $('#speedBtn');
  speedBtn.addEventListener('click', () => {
    rate = speeds[(speeds.indexOf(rate) + 1) % speeds.length];
    speedBtn.textContent = `${rate}×`;
    film.playbackRate = 1;
    showToast(rate === 1 ? 'Normal speed' : `${rate}× faster`, 1200);
  });
  $('#replay').addEventListener('click', () => go(1));
  $('#reread').addEventListener('click', () => go(2));

  document.addEventListener('keydown', e => {
    if (idx === 0) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); gift.click(); } return; }
    if (e.key === 'ArrowRight') next();
    else if (e.key === 'ArrowLeft') prev();
    else if (e.key === ' ') { e.preventDefault(); setPlaying(!playing); }
  });

  // Touching the letter pauses it so it can be read at your own pace
  const pauseForReading = () => {
    if (scenes[idx].id !== 'letter' || !playing) return;
    letterManual = true;
    setPlaying(false);
    showToast('Paused — press ▶ to keep going', 2400);
  };
  letterScroll.addEventListener('wheel', pauseForReading, { passive: true });
  letterScroll.addEventListener('touchmove', pauseForReading, { passive: true });

  // Swipe left / right like stories
  let sx = 0, sy = 0, st = 0;
  const story = $('#story');
  story.addEventListener('touchstart', e => { const t = e.touches[0]; sx = t.clientX; sy = t.clientY; st = Date.now(); }, { passive: true });
  story.addEventListener('touchend', e => {
    if (idx === 0) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - sx, dy = t.clientY - sy;
    if (Date.now() - st < 700 && Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) { dx < 0 ? next() : prev(); }
  }, { passive: true });

  // Pause when the app goes to the background
  let autoPaused = false;
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && playing && idx > 0) { autoPaused = true; setPlaying(false); }
    else if (!document.hidden && autoPaused) { autoPaused = false; setPlaying(true); }
  });

  /* ---------------- Main loop ---------------- */
  function loop(ts) {
    const dt = Math.min(64, Math.max(0, ts - last));
    last = ts;
    const s = scenes[idx];
    if (playing && !s.manual) {
      if (s.media) {
        const d = (isFinite(film.duration) && film.duration > 0 ? film.duration : 39) * 1000;
        elapsed = film.currentTime * 1000;
        paintProgress(elapsed / d);
      } else {
        elapsed += dt * rate;
        s.tick && s.tick(elapsed, dt);
        const d = s.dur();
        if (isFinite(d)) paintProgress(elapsed / d);
        if (elapsed >= d) next();
      }
    }
    drawSky(dt);
    drawFx(dt);
    pushParallax(ts);
    requestAnimationFrame(loop);
  }

  window.addEventListener('resize', resize);
  body.classList.add('at-gate');
  resize();
  requestAnimationFrame(t => { last = t; loop(t); });

  // Handy for testing: add #letter, #photos, #film or #finale to the address
  const jump = scenes.findIndex(s => `#${s.id}` === location.hash);
  if (jump > 0) { opened = true; gift.classList.add('opening'); go(jump); }
})();
