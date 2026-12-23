/* Davranış kodu. İçerik ve eşikler için config.js'e bak. */
(() => {
  const S = window.SITE, $ = (s, r = document) => r.querySelector(s), html = document.documentElement;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const rm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const portrait = matchMedia('(orientation:portrait) and (max-width:1100px)');   // dikey telefon + dikey tablet
  if (rm) html.classList.add('rm');
  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  const lines = (node, text) => text.split('\n').forEach((t, k) => { if (k) node.append(el('br')); node.append(t); });
  // Çift dilli içerik: her dil için bir <span lang="..">; hangisinin görüneceğini CSS (html[lang]) belirler
  const dual = (node, fn) => ['en', 'tr'].forEach(l => { const s = el('span'); s.lang = l; fn(l, s); node.append(s); });
  const pick = (o, l) => (o && (o[l] != null ? o[l] : o.en));
  const curLang = () => html.lang === 'tr' ? 'tr' : 'en';
  const progress = s => { const r = s.getBoundingClientRect(), d = r.height - innerHeight; return d > 0 ? clamp(-r.top / d) : 0; };
  const lerpKeys = (keys, p) => {                       // [[x,y],…] parçalı lineer
    for (let k = 1; k < keys.length; k++) if (p <= keys[k][0]) {
      const [x0, y0] = keys[k - 1], [x1, y1] = keys[k]; return x1 === x0 ? y1 : y0 + (y1 - y0) * (p - x0) / (x1 - x0);
    }
    return keys[keys.length - 1][1];
  };

  /* ---------- 1 · INTRO (kare = scroll) ---------- */
  const intro = $('#intro'), stage = $('.stage', intro), cv = $('#seq'), ctx = cv.getContext('2d'), openEl = $('.open'), beat = $('.beat');
  const N = S.frames.count; intro.style.height = S.introVH + 'vh';
  dual($('.b1', beat), (l, s) => s.textContent = pick(S.beat.title, l)); dual($('.b2', beat), (l, s) => lines(s, pick(S.beat.sub, l)));
  if (rm) { intro.after(beat); beat.classList.add('static'); }           // hareket azaltma: metin akışta durur
  let imgs = [], cur = 0, target = 0, lastKey = '', running = false;
  const src = i => S.frames.path + String(i).padStart(S.frames.pad, '0') + S.frames.ext;
  const frameAt = p => lerpKeys(S.map, p);

  // Yüklenmemiş karede boşluk/flaş olmasın: en yakın yüklü kareyi kullan
  function best(i) {
    for (let d = 0; d < N; d++) for (const j of [i - d, i + d]) { const im = imgs[j]; if (im && im.complete && im.naturalWidth) return im; }
    return null;
  }
  function rectFor(im, fit) {
    const cw = cv.width, ch = cv.height, iw = im.naturalWidth, ih = im.naturalHeight, port = portrait.matches;
    const pc = S.portraitCover, fo = port ? pc : S.focus, z = port ? pc.zoom : 1;
    const sc = Math.max(cw / iw, ch / ih) * z, wc = iw * sc, hc = ih * sc, xc = -(wc - cw) * fo.x, yc = -(hc - ch) * fo.y;
    if (!port || fit >= 1) return [xc, yc, wc, hc];                             // tam ekran (cover)
    let hi = ch * S.insetMaxHeight * S.insetZoom, si = Math.max(hi / ih, cw / iw);                  // altta yerleşik mod
    hi = ih * si; const wi = iw * si, xi = -(wi - cw) * S.insetFocusX, yi = ch - hi;
    return [xi + (xc - xi) * fit, yi + (yc - yi) * fit, wi + (wc - wi) * fit, hi + (hc - hi) * fit];
  }
  function paint(im, alpha, fit) {
    const [x, y, w, h] = rectFor(im, fit), iw = im.naturalWidth, ih = im.naturalHeight, E = 3;   // kaynak karelerin dış 3 pikselinde koyu bir kenar var: kırpılır
    const sx = w / iw, sy = h / ih, dx = x + E * sx, dy = y + E * sy, dw = w - 2 * E * sx, dh = h - 2 * E * sy;
    ctx.globalAlpha = alpha;
    if (dy > 1) {                                                              // karenin üst satırını yukarı uzat ve ekran tepesinde beyaza soldur: kare kenarında çizgi oluşmaz
      ctx.drawImage(im, E, E, iw - 2 * E, 2, dx, 0, dw, dy + 1);
      const g = ctx.createLinearGradient(0, 0, 0, dy); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, cv.width, dy + 1);
    }
    ctx.drawImage(im, E, E, iw - 2 * E, ih - 2 * E, dx, dy, dw, dh);
  }
  function draw(force) {
    const f = frameAt(cur), a = Math.floor(f), t = f - a, fit = lerpKeys(S.fit, cur), key = a + ':' + t.toFixed(2) + ':' + fit.toFixed(2);
    ctx.imageSmoothingQuality = 'high';
    const [o0, o1] = portrait.matches ? S.open.portrait : S.open.desktop;
    openEl.style.opacity = rm ? 1 : 1 - clamp((cur - o0) / (o1 - o0));
    if (!rm) {
      const b = clamp((cur - S.beat.range[0]) / (S.beat.range[1] - S.beat.range[0]));
      beat.style.opacity = b; beat.style.transform = `translateY(${(1 - b) * 5}vh)`; beat.style.filter = `blur(${(1 - b) * 14}px)`;
    }
    if (!force && key === lastKey) return; lastKey = key;
    stage.style.background = f > 86 ? '#000' : '#fff';
    const A = best(a); if (!A) return;
    ctx.fillStyle = f > 86 ? '#000' : '#fff'; ctx.fillRect(0, 0, cv.width, cv.height);
    paint(A, 1, fit);
    const bw = Math.max(S.blend, .001), w = clamp((t - (.5 - bw / 2)) / bw);   // çapraz geçiş yalnızca iki karenin ortasındaki dar bantta
    const B = w > 0 && a < N - 1 ? best(a + 1) : null;
    if (B && B !== A) paint(B, w, fit);
    ctx.globalAlpha = 1;
  }
  function tick() {
    const d = target - cur;
    if (Math.abs(d) > .0004) { cur += d * .16; draw(); requestAnimationFrame(tick); } else { cur = target; draw(); running = false; }
  }
  const kick = () => { if (!running) { running = true; requestAnimationFrame(tick); } };
  function sizeCanvas() {
    const r = stage.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
    cv.width = Math.round(r.width * d); cv.height = Math.round(r.height * d); draw(true);
  }
  function loadFrames() {
    const start = Math.round(frameAt(cur)), total = rm ? 1 : N;       // ilk görüntü önce, sonra yakından uzağa
    const order = [...Array(N).keys()].sort((a, b) => Math.abs(a - start) - Math.abs(b - start)).slice(0, total);
    let k = 0;
    const next = () => {
      if (k >= order.length) return;
      const i = order[k++], im = new Image(); im.decoding = 'async';
      im.onload = im.onerror = () => { if (Math.abs(i - frameAt(cur)) <= 2) draw(true); next(); };
      im.src = src(i); imgs[i] = im;
    };
    for (let c = 0; c < 6; c++) next();
  }

  /* ---------- 2 · DÖRT PROJE ---------- */
  const pSec = $('#projects'), pStage = $('.stage', pSec), P = S.projects;
  pSec.style.height = P.length * 100 + 'vh';
  P.forEach((p, i) => {
    const tr = p.tr || {}, art = el('article', 'proj ' + (p.layout === 'imgR' ? 'imgR' : 'imgL'));
    const media = el('div', 'ph');
    if (p.img) {
      const im = new Image(); im.src = p.img; im.dataset.altEn = p.alt || ''; im.dataset.altTr = tr.alt || p.alt || ''; im.alt = im.dataset['alt' + (curLang() === 'tr' ? 'Tr' : 'En')];
      im.decoding = 'async'; if (i > 0) im.loading = 'lazy'; media.append(im);
    } else media.textContent = 'Image ' + (p.short || p.title);
    const txt = el('div', 'txt'), h = el('h2'); dual(h, (l, s) => lines(s, (l === 'tr' && tr.title) || p.title));
    const tags = el('div', 'tags');
    p.tags.forEach((t, k) => { const tg = el('span', 'tag'); dual(tg, (l, s) => s.textContent = (l === 'tr' && tr.tags && tr.tags[k]) || t); tags.append(tg); });
    const para = el('p'); dual(para, (l, s) => s.textContent = (l === 'tr' && tr.text) || p.text);
    const a = el('a', 'pill'); dual(a, (l, s) => s.textContent = pick(S.ui.seeDetails, l)); a.href = p.href; a.dataset.case = '1';
    txt.append(h, tags, para, a);
    art.append(...(p.layout === 'imgR' ? [txt, media] : [media, txt]));
    pStage.append(art);
  });
  function updateProjects() {
    if (rm) return;
    const r = pSec.getBoundingClientRect(), vis = r.top < innerHeight * .55 && r.bottom > innerHeight * .45;
    const idx = Math.round(progress(pSec) * (P.length - 1));
    [...pStage.children].forEach((e, i) => { e.classList.toggle('is-active', vis && i === idx); e.classList.toggle('is-past', vis && i < idx); });
  }

  /* ---------- 3 · GALERİ (7 kart, 3:4, yelpaze) ---------- */
  const gSec = $('#gallery'), gStage = $('.stage', gSec), fan = $('#fan'), gt = $('.gtitle'), cards = [], GL = S.gallery;
  for (let n = 1; n <= GL.count; n++) {
    const c = el('div', 'card'), inn = el('div', 'card-in'), url = GL.images[n - 1];
    if (url) { const im = new Image(); im.src = url; im.dataset.altEn = GL.alts[n - 1] || 'Work ' + n; im.dataset.altTr = (GL.altsTr && GL.altsTr[n - 1]) || im.dataset.altEn; im.alt = curLang() === 'tr' ? im.dataset.altTr : im.dataset.altEn; im.decoding = 'async'; inn.append(im); } else inn.textContent = n;
    c.style.zIndex = 8 - n; c.append(inn); fan.append(c); cards.push(c);
  }
  let G = {};
  function geom() {
    const W = gStage.clientWidth, H = gStage.clientHeight; G = { W, H };
    if (rm) return layoutGallery();
    if (portrait.matches) {                           // 9:16'lık sanal kutu, ekrana ortalı
      const u = Math.min(W, H * 9 / 16), vh = u * 16 / 9, x0 = (W - u) / 2, y0 = (H - vh) / 2;
      Object.assign(G, { u, vh, x0, y0, cw: GL.portrait.cardW * u });
      gt.style.setProperty('--u', u + 'px'); gt.style.top = (y0 + GL.portrait.titleTop * vh) + 'px'; gt.style.bottom = 'auto';
    } else {
      G.cw = Math.min(W * .18, H * .325); gt.style.removeProperty('top'); gt.style.removeProperty('bottom'); gt.style.removeProperty('--u');
    }
    fan.style.setProperty('--cw', G.cw + 'px'); layoutGallery();
  }
  function layoutGallery() {
    if (rm) return;
    const p = progress(gSec), { W, H, cw } = G, ch = cw * 4 / 3, n = cards.length;
    cards.forEach((c, i) => {
      let x, y, th;
      if (portrait.matches) { const [fx, fy, r] = GL.portrait.cards[i]; x = G.x0 + fx * G.u; y = G.y0 + fy * G.vh; th = r; }
      else { th = ((n + 1) / 2 - (i + 1)) * GL.angle; const rad = th * Math.PI / 180; x = W / 2 + W * .34 * Math.sin(rad); y = H * .78 - H * .47 * Math.cos(rad); }
      const t = clamp((p * 1.1 + .05 - i * .11) / .11);                       // kartlar sırayla açılır
      c.style.opacity = t;
      c.style.transform = `translate(${x - cw / 2}px,${y - ch / 2 + (1 - t) * H * .55}px) rotate(${th}deg)`;
    });
  }

  /* ---------- 4 · LOGOFOLIO (video karelerinin scroll ile oynaması) ---------- */
  const lSec = $('#logofolio'), lStage = $('.stage', lSec), lcv = $('#lcv'), lctx = lcv.getContext('2d'), LF = S.logofolio;
  lSec.style.height = LF.vh + 'vh'; $('.lf-cta a', lSec).href = LF.href;
  let lImgs = [], lCur = 0, lTarget = 0, lRun = false, lKey = '';
  const lSrc = i => LF.path + String(i).padStart(LF.pad, '0') + LF.ext;
  const lBest = i => { for (let d = 0; d < LF.count; d++) for (const j of [i - d, i + d]) { const im = lImgs[j]; if (im && im.complete && im.naturalWidth) return im; } return null; };
  function lPaint(im, alpha) {
    const cw = lcv.width, ch = lcv.height, sc = Math.max(cw / im.naturalWidth, ch / im.naturalHeight), w = im.naturalWidth * sc, h = im.naturalHeight * sc;
    lctx.globalAlpha = alpha; lctx.drawImage(im, (cw - w) / 2, (ch - h) / 2, w, h);
  }
  function lDraw(force) {
    const f = lerpKeys(LF.map, lCur), a = Math.floor(f), t = f - a, bw = Math.max(S.blend, .001), w = clamp((t - (.5 - bw / 2)) / bw), key = a + ':' + w.toFixed(2);
    if (!force && key === lKey) return; lKey = key;
    const A = lBest(a); if (!A) return;
    lctx.fillStyle = '#000'; lctx.fillRect(0, 0, lcv.width, lcv.height); lPaint(A, 1);
    const B = w > 0 && a < LF.count - 1 ? lBest(a + 1) : null; if (B && B !== A) lPaint(B, w);
    lctx.globalAlpha = 1;
  }
  function lTick() {
    const d = lTarget - lCur;
    if (Math.abs(d) > .0004) { lCur += d * .16; lDraw(); requestAnimationFrame(lTick); } else { lCur = lTarget; lDraw(); lRun = false; }
  }
  function lSize() { const r = lStage.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2); lcv.width = Math.round(r.width * d); lcv.height = Math.round(r.height * d); lDraw(true); }
  function lLoad() {
    let k = 0; const next = () => { if (k >= LF.count) return; const i = k++, im = new Image(); im.decoding = 'async'; im.onload = im.onerror = () => { if (i < 3 || Math.abs(i - lerpKeys(LF.map, lCur)) <= 2) lDraw(true); next(); }; im.src = lSrc(i); lImgs[i] = im; };
    for (let c = 0; c < 4; c++) next();
  }
  function updateLogofolio() { lTarget = rm ? 1 : progress(lSec); if (!lRun) { lRun = true; requestAnimationFrame(lTick); } }

  /* ---------- Bulanıktan netleşme (footer ve başlıklar) ---------- */
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .15 });
  document.querySelectorAll('.rv').forEach(e => io.observe(e));
  const panelIO = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); panelIO.unobserve(e.target); } }), { root: $('#panel'), threshold: .08, rootMargin: '0px 0px -5% 0px' });
  if (rm) cards.forEach(c => { c.classList.add('rv'); io.observe(c); });

  /* ---------- Case study paneli: sağdan girer, geri tuşuyla sağa çıkar ---------- */
  const panel = $('#panel'); let opener = null, panelTitle = null, depth = 0;
  const setTitle = () => { const l = curLang(); document.title = (panelTitle && panelTitle[l]) || window.LANG.homeTitle(l); };
  async function openCase(href, push) {
    try {
      const r = await fetch(href); if (!r.ok) throw 0;
      const doc = new DOMParser().parseFromString(await r.text(), 'text/html'), m = doc.querySelector('main.case'); if (!m) throw 0;
      panel.replaceChildren(document.importNode(m, true)); panelTitle = { en: doc.title, tr: doc.documentElement.dataset.titleTr || doc.title }; setTitle();
    } catch (e) { location.href = href; return; }          // file:// gibi durumlarda normal sayfa geçişi
    panel.scrollTop = 0; panel.querySelectorAll('.rv').forEach(e => panelIO.observe(e)); window.LANG.refresh(); html.classList.add('locked'); panel.setAttribute('aria-hidden', 'false');
    requestAnimationFrame(() => { panel.classList.add('is-open'); const b = $('.case-back', panel); if (b) b.focus({ preventScroll: true }); });
    if (push) { history.pushState({ case: href }, '', href); depth++; }
  }
  function closeCase() {
    panel.classList.remove('is-open'); panel.setAttribute('aria-hidden', 'true'); html.classList.remove('locked'); panelTitle = null; setTitle();
    if (opener) { opener.focus({ preventScroll: true }); opener = null; }
  }
  document.addEventListener('click', e => {
    const a = e.target.closest('a[data-case]');
    if (a) { e.preventDefault(); opener = a; openCase(a.getAttribute('href'), true); return; }
    if (e.target.closest('#panel .case-back')) { e.preventDefault(); history.go(-Math.max(depth, 1)); }        // zincirleme geçişlerden sonra da doğrudan ana sayfaya döner
  });
  addEventListener('popstate', e => { if (e.state && e.state.case) openCase(e.state.case, false); else { depth = 0; closeCase(); } });
  addEventListener('keydown', e => { if (e.key === 'Escape' && panel.classList.contains('is-open')) history.go(-Math.max(depth, 1)); });

  /* ---------- Dil değişimi: metinler CSS ile değişir, alt metinleri ve sayfa başlığını burada güncelleriz ---------- */
  document.addEventListener('langchange', () => {
    const tr = curLang() === 'tr';
    document.querySelectorAll('img[data-alt-en]').forEach(im => im.alt = tr ? im.dataset.altTr : im.dataset.altEn);
    setTitle();
  });

  /* ---------- Başlat ---------- */
  function update() { target = rm ? 0 : progress(intro); kick(); updateProjects(); layoutGallery(); updateLogofolio(); }
  let ticking = false;
  addEventListener('scroll', () => { if (ticking) return; ticking = true; requestAnimationFrame(() => { ticking = false; update(); }); }, { passive: true });
  let rt, lw = innerWidth, lh = innerHeight; addEventListener('resize', () => {
    if (innerWidth === lw && Math.abs(innerHeight - lh) < 160) return;    // mobil adres çubuğu kayması: yeniden hesaplama yok
    clearTimeout(rt); rt = setTimeout(() => {
      lw = innerWidth; lh = innerHeight;
      sizeCanvas(); lSize(); geom(); update();
    }, 100);
  });
  cur = target = rm ? 0 : progress(intro);                              // yenilemede mevcut scroll konumuna eşle
  sizeCanvas(); loadFrames(); lSize(); geom(); update();
  setTimeout(lLoad, 1500);                                                // logofolio kareleri intro yüklendikten sonra
})();
