(function () {
  var d = document, root = d.documentElement;

  // header state + mobile menu
  var header = d.querySelector('.site-header');
  var heroEl = d.querySelector('.hero');
  function onScroll() { if (!header) return; var lim = heroEl ? heroEl.offsetHeight - 90 : 8; header.classList.toggle('scrolled', window.scrollY > lim); }
  onScroll(); window.addEventListener('scroll', onScroll, { passive: true });
  var toggle = d.querySelector('.nav-toggle');
  if (toggle) toggle.addEventListener('click', function () {
    var open = header.classList.toggle('nav-open');
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
  });

  // scroll reveal
  var items = [].slice.call(d.querySelectorAll('.reveal'));
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    items.forEach(function (el, i) { el.style.setProperty('--d', (i % 3) * 0.08 + 's'); io.observe(el); });
  } else items.forEach(function (el) { el.classList.add('in'); });
  // safety net: never leave content hidden if the observer is slow or unsupported
  setTimeout(function () { items.forEach(function (el) { el.classList.add('in'); }); }, 2500);

  // animated previews: swap still for the looping clip on hover / focus
  [].slice.call(d.querySelectorAll('img[data-loop]')).forEach(function (img) {
    var still = img.getAttribute('src'), loop = img.getAttribute('data-loop');
    var host = img.closest('a') || img;
    function play() { if (img.getAttribute('src') !== loop) img.setAttribute('src', loop); }
    function stop() { img.setAttribute('src', still); }
    if (img.closest('.case-hero, .case-media, .gallery, .ad')) { play(); return; }
    host.addEventListener('mouseenter', play);
    host.addEventListener('mouseleave', stop);
    host.addEventListener('focus', play);
    host.addEventListener('blur', stop);
  });

  // hero: charcoal ordered-dither field
  function initDither(cv, dot, cell) {
    var ctx = cv.getContext('2d'), CELL = cell || 4, W = 0, H = 0, img, raf = 0, vis = true;
    var B = [[0,32,8,40,2,34,10,42],[48,16,56,24,50,18,58,26],[12,44,4,36,14,46,6,38],[60,28,52,20,62,30,54,22],
             [3,35,11,43,1,33,9,41],[51,19,59,27,49,17,57,25],[15,47,7,39,13,45,5,37],[63,31,55,23,61,29,53,21]];
    function size() {
      var r = cv.getBoundingClientRect();
      W = Math.max(1, Math.ceil(r.width / CELL)); H = Math.max(1, Math.ceil(r.height / CELL));
      cv.width = W; cv.height = H; img = ctx.createImageData(W, H);
    }
    function draw(t) {
      var data = img.data, aspect = W / H, i = 0, po = window.__pop;
      for (var y = 0; y < H; y++) {
        var ny = y / H, isHero = cv.className.indexOf('hero-dither') > -1;
        for (var x = 0; x < W; x++, i += 4) {
          if (isHero && x < W * 0.3) { data[i + 3] = 0; continue; }
          var nx = x / W * aspect;
          var v = 0.5 + 0.22 * Math.sin(nx * 5.2 + t * 0.35) + 0.18 * Math.sin(ny * 6.1 - t * 0.28 + nx * 2.2)
                + 0.14 * Math.sin((nx + ny) * 9 + t * 0.5);
          var g1 = 1 - Math.min(1, Math.hypot(nx - 0.08 * aspect, ny - 0.95) * 1.5);
          var g2 = 1 - Math.min(1, Math.hypot(nx - 0.95 * aspect, ny - 0.1) * 1.6);
          v = v * 0.55 + Math.max(g1, g2) * 0.75 - 0.32;
          if (cv.className.indexOf('hero-dither') > -1) { var rx = x / W; v *= Math.max(0, Math.min(1, (rx - 0.5) / 0.3)); }
          if (po) { var dx = x * CELL + CELL / 2 - po.x, dy = y * CELL + CELL / 2 - po.y, R = po.S * 1.15, e = 1 - Math.hypot(dx, dy) / R; if (e > 0) v += 1.1 * (po.s / po.S) * e * e; }
          var th = (B[y & 7][x & 7] + 0.5) / 64;
          if (v > th) {
            data[i] = dot[0]; data[i + 1] = dot[1]; data[i + 2] = dot[2]; data[i + 3] = 255;
          } else { data[i + 3] = 0; }
        }
      }
      ctx.putImageData(img, 0, 0);
    }
    var last = 0;
    function loop(ts) {
      raf = requestAnimationFrame(loop);
      if (!vis || ts - last < 80) return;
      last = ts; draw(ts / 1000);
    }
    size(); draw(2);
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) raf = requestAnimationFrame(loop);
    window.addEventListener('resize', function () { size(); draw(last / 1000 || 2); });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (en) { vis = en[0].isIntersecting; }).observe(cv);
  }
  // hero: a diagonal cascade of project tiles, all dithered except the one in the spotlight; the cascade glides one step at a time and each tile resolves into full colour as it reaches the centre
  (function () {
    var hero = d.querySelector('.hero[data-pool]'), pop = hero && hero.querySelector('.hero-pop');
    if (!pop) return;
    var pool; try { pool = JSON.parse(hero.getAttribute('data-pool')); } catch (e) { return; }
    var base = hero.getAttribute('data-base') || '', CELL = 6, DOT = [226, 66, 254], BG = [20, 20, 21];
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var B = [[0,32,8,40,2,34,10,42],[48,16,56,24,50,18,58,26],[12,44,4,36,14,46,6,38],[60,28,52,20,62,30,54,22],
             [3,35,11,43,1,33,9,41],[51,19,59,27,49,17,57,25],[15,47,7,39,13,45,5,37],[63,31,55,23,61,29,53,21]];
    var img = pop.querySelector('img'), lab = pop.querySelector('.hero-pop-label');
    var stage = d.createElement('div'); stage.className = 'hero-stage'; stage.setAttribute('aria-hidden', 'true'); hero.insertBefore(stage, pop);
    var off = d.createElement('canvas'), octx = off.getContext('2d', { willReadFrequently: true });
    var N = pool.length;
    var tiles = pool.map(function (p) {
      var cv = d.createElement('canvas'); cv.className = 'hero-tile'; stage.appendChild(cv);
      var im = new Image(); im.crossOrigin = 'anonymous';
      var t = { p: p, cv: cv, ctx: cv.getContext('2d'), im: im, ready: false, phase: pool.indexOf(p) * 1.1 };
      im.onload = function () { t.ready = true; draw(); };
      im.src = base + 'assets/img/work/' + p.i + '.webp';
      if (p.sp) { t.spi = new Image(); t.spi.crossOrigin = 'anonymous'; t.spi.onload = function () { t.spOk = true; }; t.spi.src = base + 'assets/img/work/' + p.sp + '.webp'; }
      return t;
    });
    var L = { W: 0, H: 0, cx: 0, cy: 0, S: 0, vx: 0, vy: 0 };
    function snap(v) { return Math.round(v / CELL) * CELL; }
    function layout() {
      var W = hero.clientWidth, H = hero.clientHeight; L.W = W; L.H = H;
      if (W < 760) { L.S = snap(Math.min(W * 0.5, 230)); L.cx = W * 0.5; L.cy = 92 + L.S / 2; L.vx = 0.5; L.vy = -0.33; }
      else { L.S = snap(Math.max(220, Math.min(W * 0.3, H * 0.58, 440))); L.cx = W * 0.76; L.cy = H * 0.5; L.vx = 0.5; L.vy = -0.33; }
      L.cx = snap(L.cx); L.cy = snap(L.cy);
    }
    function sm(u) { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); }
    // draw tile at centre (x, y), size s px; mix 0 = pure dither, 1 = full colour (dissolves in Bayer order)
    var off2 = d.createElement('canvas'), octx2 = off2.getContext('2d', { willReadFrequently: true });
    // dither cells stay CELL px; colour pixels are four times as fine, so the reveal reads as photo showing through the dither
    // an animated tile plays a strip of frames inside the dither (t.fi = current frame) instead of its still
    function drawSrc(ctx, t, n) {
      if (t.spOk && t.fi != null) { var F = t.spi.naturalHeight, fr = Math.max(0, Math.min(t.fi, Math.floor(t.spi.naturalWidth / F) - 1)); ctx.drawImage(t.spi, fr * F, 0, F, F, 0, 0, n, n); return; }  // clamp: a strip with fewer frames than asked for must never be sampled off its edge (that drew transparent black)
      var iw = t.im.naturalWidth, ih = t.im.naturalHeight, m = Math.min(iw, ih);
      ctx.drawImage(t.im, (iw - m) / 2, (ih - m) / 2, m, m, 0, 0, n, n);
    }
    function build(t, n, lvl) {
      var mix = lvl / 8, n2 = n * 4, c = d.createElement('canvas'); c.width = c.height = n2;
      off.width = off.height = n; off2.width = off2.height = n2;
      octx.imageSmoothingQuality = 'high'; drawSrc(octx, t, n);
      octx2.imageSmoothingQuality = 'high'; drawSrc(octx2, t, n2);
      var lo = octx.getImageData(0, 0, n, n).data, hi = octx2.getImageData(0, 0, n2, n2).data, cx = c.getContext('2d'), dst = cx.createImageData(n2, n2), dd = dst.data, i = 0;
      for (var y2 = 0; y2 < n2; y2++) for (var x2 = 0; x2 < n2; x2++, i += 4) {
        var xx = x2 >> 2, yy = y2 >> 2, j = (yy * n + xx) * 4;
        var th = (B[yy & 7][xx & 7] + 0.5) / 64, lum = (0.299 * lo[j] + 0.587 * lo[j + 1] + 0.114 * lo[j + 2]) / 255;
        if (mix > 0 && ((B[(yy + 3) & 7][(xx + 5) & 7] + 0.5) / 64) < mix) { dd[i] = hi[i]; dd[i + 1] = hi[i + 1]; dd[i + 2] = hi[i + 2]; }
        else if (lum > th) { dd[i] = DOT[0]; dd[i + 1] = DOT[1]; dd[i + 2] = DOT[2]; }
        else { dd[i] = BG[0]; dd[i + 1] = BG[1]; dd[i + 2] = BG[2]; }
        dd[i + 3] = 255;
      }
      cx.putImageData(dst, 0, 0); return c;
    }
    // background tiles are not photos: they are morphing shapes (rounded square, X, plus, square) drawn only with the dither
    var NOW = 0, sc = d.createElement('canvas'), sctx = sc.getContext('2d'), SQ = Math.SQRT1_2;
    function sdBox(x, y, hx, hy, r) { var qx = Math.abs(x) - hx + r, qy = Math.abs(y) - hy + r; return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r; }
    function sdf(kind, x, y) {
      if (kind === 0) return sdBox(x, y, 0.64, 0.64, 0.32);                                   // rounded square
      if (kind === 3) return sdBox(x, y, 0.64, 0.64, 0);                                      // square
      var rx = (x - y) * SQ, ry = (x + y) * SQ;                                               // X is the plus turned 45 degrees
      var dx = Math.min(sdBox(rx, ry, 0.82, 0.2, 0.06), sdBox(rx, ry, 0.2, 0.82, 0.06));
      if (kind === 1) return dx;
      return Math.min(dx, sdBox(x, y, 0.74, 0.16, 0.05), sdBox(x, y, 0.16, 0.74, 0.05));      // plus with the X built in (eight arms)
    }
    // dither density variants: top-heavy, left-to-right, radial, flat
    function pat(k, x, y) {
      if (k === 0) return 0.22 + 0.72 * (0.5 - y * 0.5);
      if (k === 1) return 0.22 + 0.72 * (0.5 + x * 0.5);
      if (k === 2) return 0.18 + 0.72 * (1 - Math.min(1, Math.hypot(x, y) / 0.9));
      return 0.5;
    }
    function shapes(t, n, w) {
      if (sc.width !== n) { sc.width = sc.height = n; t.sd = null; }
      if (!t.sd) t.sd = sctx.createImageData(n, n);
      if (w > 0 && (!t.lum || t.lum.length !== n * n || t.lumFi !== t.fi)) {
        t.lumFi = t.fi;
        off.width = off.height = n; drawSrc(octx, t, n);
        var sd0 = octx.getImageData(0, 0, n, n).data; t.lum = new Float32Array(n * n);
        for (var q = 0; q < n * n; q++) t.lum[q] = (0.299 * sd0[q * 4] + 0.587 * sd0[q * 4 + 1] + 0.114 * sd0[q * 4 + 2]) / 255;
      }
      var u = (NOW / 1000 + t.phase) / 2.2, idx = Math.floor(u), f = u - idx, e = sm((f - 0.3) / 0.7), A = ((idx % 4) + 4) % 4, Bk = (A + 1) % 4;
      var dd = t.sd.data, i = 0;
      for (var yy = 0; yy < n; yy++) for (var xx = 0; xx < n; xx++, i += 4) {
        var nx = (xx + 0.5) / n * 2 - 1, ny = (yy + 0.5) / n * 2 - 1;
        var dist = sdBox(nx, ny, 0.64, 0.64, 0.04);                                              // always a square
        var pa = pat(A, nx, ny), pb = pat(Bk, nx, ny);
        var lum = Math.min(1, Math.max(0, -dist / 0.16)) * (pa * (1 - e) + pb * e);                // only the dither density changes
        if (w > 0 && t.lum && ((B[(yy + 3) & 7][(xx + 5) & 7] + 0.5) / 64) < w) lum = t.lum[yy * n + xx];
        if (lum > (B[yy & 7][xx & 7] + 0.5) / 64) { dd[i] = DOT[0]; dd[i + 1] = DOT[1]; dd[i + 2] = DOT[2]; } else { dd[i] = BG[0]; dd[i + 1] = BG[1]; dd[i + 2] = BG[2]; }
        dd[i + 3] = 255;
      }
      sctx.putImageData(t.sd, 0, 0);
      t.ctx.imageSmoothingEnabled = false; t.ctx.drawImage(sc, 0, 0, n * 4, n * 4);
    }
    // the tile nearest the spotlight is the photo dithered once per mix level and cached; motion is a GPU transform only
    function paint(t, x, y, s, mix, op, z, a, k0) {
      var n = Math.max(8, Math.round(L.S / CELL)), cv = t.cv, st = cv.style;
      if (t.n !== n) { t.n = n; t.cache = {}; t.lvl = -1; cv.width = cv.height = n * 4; st.width = st.height = (n * CELL) + 'px'; st.left = st.top = '0px'; st.transformOrigin = '0 0'; }
      var w = t.ready ? 1 - sm((a - 0.6) / 0.6) : 0, lvl = Math.round(mix * 8);
      if (t.spOk) t.fi = t.p.fs != null ? t.p.fs : k0 > 0 ? Math.min(9, Math.floor((1 - Math.min(1, a / 1.2)) * 10)) : 10;   // arriving: play the first frames as it resolves; leaving: rest on the last shot
      var ck = lvl + '_' + t.fi;
      if (t.ready && (mix > 0 || w >= 0.999)) { if (t.lvl !== ck) { t.lvl = ck; t.ctx.drawImage(t.cache[ck] || (t.cache[ck] = build(t, n, lvl)), 0, 0); } }
      else if (op > 0.01) { t.lvl = -2; shapes(t, n, w); }
      var k = s / L.S;
      var tx = x - s / 2, ty = y - s / 2;
      if (Math.abs(x - L.cx) < 0.5 && Math.abs(y - L.cy) < 0.5) { tx = snap(tx); ty = snap(ty); }   // at rest sit on the exact pixel grid the crisp layer uses, so nothing shifts when it takes over
      st.transform = 'translate3d(' + tx + 'px,' + ty + 'px,0) scale(' + k + ')';
      st.opacity = op; st.zIndex = z; st.display = op > 0.01 ? 'block' : 'none';
    }
    var popTok = 0, popReady = false;
    var prog = 0, resting = true;      // prog: which tile is in the spotlight (fractional while gliding)
    function draw() {
      for (var i = 0; i < N; i++) {
        var k = i - prog; k -= N * Math.round(k / N);                    // wrap into [-N/2, N/2]
        var a = Math.abs(k), lead = sm(a);                                // 0 at the spotlight, 1 one step away
        var s = snap(L.S * (1 - 0.58 * lead));
        var kk = a > 1 ? (k < 0 ? -1 : 1) * (1 + (a - 1) * 0.78) : k;          // the outer tiles tuck in closer so they overlap each other
        var x = L.cx + kk * L.vx * L.S, y = L.cy + kk * L.vy * L.S;
        var mix = 1 - sm(a / 0.6);                                        // full colour only at the centre
        var op = a < 1 ? 1 - 0.45 * lead : 0.55 * (1 - 0.8 * sm((a - 1.3) / 1.9));
        var hidden = resting && popReady && a < 0.01;                                 // the crisp spotlight layer takes over while at rest
        paint(tiles[i], x, y, s, mix, hidden ? 0 : op, 10 - Math.round(a * 2), a, k);
      }
    }
    function showPop(t) {
      var S = L.S, x = L.cx, y = L.cy;
      img.src = base + 'assets/img/work/' + t.p.i + '.webp' + (t.p.d ? '?r=' + Date.now() : ''); img.alt = t.p.n + ': ' + t.p.t; lab.textContent = t.p.l || t.p.n;
      pop.style.width = pop.style.height = S + 'px'; pop.style.left = snap(x - S / 2) + 'px'; pop.style.top = snap(y - S / 2) + 'px';
      pop.setAttribute('href', base + 'work/' + t.p.s + '/'); pop.setAttribute('aria-label', t.p.n + ' case study'); pop.removeAttribute('aria-hidden'); pop.removeAttribute('tabindex');
      live(t, S);
      // swap tile -> crisp image only once the image is decoded; until then the dithered tile stays on screen (no blank frame / pop-in flicker)
      var tok = ++popTok; popReady = false; pop.classList.add('full'); window.__pop = { x: x, y: y, s: S, S: S };
      var done = function () { if (tok !== popTok) return; popReady = true; pop.style.opacity = '1'; if (resting) draw(); };
      if (img.decode) img.decode().then(done, done); else done();
    }
    // the spotlight runs the project's real build (HTML/CSS/canvas) in a frame scaled to cover the square; the still sits underneath until it loads
    var fr = null, clip = d.createElement('span'); clip.className = 'hero-pop-clip'; pop.insertBefore(clip, pop.querySelector('.hero-pop-sel'));
    function unlive() { if (fr) { fr.remove(); fr = null; } }
    function live(t, S) {
      unlive(); if (!t.p.f) return;
      var w = t.p.w || S, h = t.p.h || S, k = Math.max(S / w, S / h);
      fr = d.createElement('iframe'); fr.className = 'hero-pop-live'; fr.setAttribute('tabindex', '-1'); fr.setAttribute('aria-hidden', 'true'); fr.setAttribute('scrolling', 'no'); fr.title = '';
      fr.style.width = w + 'px'; fr.style.height = h + 'px';
      fr.style.transform = 'scale(' + k + ')'; fr.style.left = -((w * k - S) * (t.p.x || 50) / 100) + 'px'; fr.style.top = -((h * k - S) * (t.p.y || 50) / 100) + 'px';
      fr.onload = function () { fr && (fr.style.opacity = '1'); };
      fr.src = base + t.p.f; clip.appendChild(fr);
    }
    function hidePop() { popTok++; popReady = false; unlive(); pop.style.opacity = '0'; pop.classList.remove('full'); pop.setAttribute('aria-hidden', 'true'); pop.tabIndex = -1; window.__pop = null; }
    layout(); draw();
    window.addEventListener('resize', function () { layout(); draw(); if (resting) showPop(tiles[Math.round(prog) % N]); });
    var vis = true, hover = false;
    if ('IntersectionObserver' in window) new IntersectionObserver(function (en) { vis = en[0].isIntersecting; }).observe(hero);
    pop.addEventListener('mouseenter', function () { hover = true; }); pop.addEventListener('mouseleave', function () { hover = false; });
    function ready() { return tiles.every(function (t) { return t.ready; }); }
    if (reduce) { (function w() { if (!ready()) return setTimeout(w, 100); draw(); showPop(tiles[0]); })(); return; }
    var HOLD = 3400, MOVE = 1200, t0 = 0, last = 0, from = 0, state = 'wait';
    function frame(now) {
      requestAnimationFrame(frame);
      if (!vis || !ready()) return;
      if (state === 'wait') { state = 'hold'; t0 = now; draw(); showPop(tiles[0]); return; }
      var dt = now - last; last = now;
      NOW = now;
      if (state === 'hold') {
        if (now - (frame.h || 0) > 50) { frame.h = now; draw(); }
        if (hover) { t0 += dt; return; }
        if (now - t0 >= Math.max(HOLD, tiles[Math.round(prog) % N].p.d || 0)) { state = 'move'; t0 = now; from = Math.round(prog); resting = false; hidePop(); }
        return;
      }
      
      var u = Math.min(1, (now - t0) / MOVE);
      prog = from + (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
      if (u >= 1) { prog = (from + 1) % N; resting = true; draw(); showPop(tiles[Math.round(prog) % N]); state = 'hold'; t0 = now; return; }
      draw();
    }
    requestAnimationFrame(frame);
  })();

  // case study hero: the real build runs in a fixed-size frame scaled to fit the page width
  (function () {
    var fr = d.querySelector('iframe.demo'); if (!fr) return;
    var box = fr.parentNode, w = +fr.dataset.w, h = +fr.dataset.h;
    // a deferred demo (data-src) only loads on larger screens: the live WebGL build is too heavy for phones, which get a pre-rendered loop of it instead
    if (fr.dataset.src) {
      if (window.matchMedia('(max-width:820px)').matches && fr.dataset.poster) {
        var im = d.createElement('img'); im.src = fr.dataset.loop || fr.dataset.poster; im.alt = fr.title || ''; im.width = 960; im.height = 540;
        box.replaceChild(im, fr); return;
      }
      fr.src = fr.dataset.src;
    }
    var sk = +fr.dataset.skip || 0; box.style.aspectRatio = w + ' / ' + h; fr.style.width = w + 'px'; fr.style.height = (h + sk) + 'px'; fr.style.top = (-sk * 1) + 'px';
    function fit() { var k = box.clientWidth / w; fr.style.transform = 'scale(' + k + ')'; fr.style.top = (-sk * k) + 'px'; }
    fit(); window.addEventListener('resize', fit);
  })();

  // case study deliverables: desktop-layout sketches render at 1440x810 and scale to fit their frame
  (function () {
    var fs = [].slice.call(d.querySelectorAll('.dv-frame iframe[data-desktop]')); if (!fs.length) return;
    function fit() { fs.forEach(function (f) { f.style.transform = 'scale(' + f.parentNode.clientWidth / 1440 + ')'; }); }
    fit(); window.addEventListener('resize', fit); window.addEventListener('load', fit);
  })();

  // home Wave story: the live WebGL embed only loads on larger screens; phones get a pre-rendered loop of the same frame
  (function () {
    var fr = d.querySelector('iframe.story-embed[data-src]'); if (!fr) return;
    if (window.matchMedia('(max-width:820px)').matches && fr.dataset.loop) {
      var im = d.createElement('img'); im.className = fr.className; im.src = fr.dataset.loop; im.alt = ''; im.decoding = 'async';
      fr.parentNode.replaceChild(im, fr); return;
    }
    fr.src = fr.dataset.src;
  })();

  // home Brickanta story: animated visuals in a fixed-size frame scaled to the card
  (function () {
    var fr = d.querySelector('iframe.story-bk'); if (!fr) return;
    var box = fr.parentNode, mq = window.matchMedia('(max-width:720px)');
    // phones: a 600x600 frame so the visuals show as a 2x2 grid
    function fit() {
      var w = mq.matches ? 600 : +fr.dataset.w, h = mq.matches ? 600 : +fr.dataset.h;
      box.style.aspectRatio = w + ' / ' + h; fr.style.width = w + 'px'; fr.style.height = h + 'px';
      fr.style.transform = 'scale(' + (box.clientWidth / w) + ')';
    }
    fit(); window.addEventListener('resize', fit);
  })();

  // CTA headline: the last word backspaces and types the next one
  (function () {
    var el = d.querySelector('.cta-word'); if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var words = el.getAttribute('data-words').split('|'), wi = 0, txt = words[0], going = false, vis = false;
    function step() {
      if (!vis) { going = false; return; }
      var target = words[(wi + 1) % words.length];
      if (txt.length > 0 && !target.startsWith(txt)) { txt = txt.slice(0, -1); el.textContent = txt || '\u200b'; return setTimeout(step, 55); }
      if (txt.length < target.length) { txt = target.slice(0, txt.length + 1); el.textContent = txt; return setTimeout(step, 95); }
      wi = (wi + 1) % words.length; setTimeout(step, 1900);
    }
    new IntersectionObserver(function (en) {
      vis = en[0].isIntersecting; if (vis && !going) { going = true; setTimeout(step, 1400); }
    }).observe(el);
  })();

  // hero background dither removed
  var cc = d.querySelector('.cta-dither'); if (cc && cc.getContext) initDither(cc, [190, 38, 212]);

  // formats: capability list drives the image card
  var caps = [].slice.call(d.querySelectorAll('.cap')), slides = [].slice.call(d.querySelectorAll('.cap-slide'));
  if (caps.length) {
    var cur = 0, timer = null, still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var dc = d.querySelector('.cap-dither');
    var B = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
    var paint = function () { // a new random ordered-dither field each time the slide changes
      if (!dc) return;
      var w = dc.clientWidth, h = dc.clientHeight; if (!w) return;
      var dpr = Math.min(window.devicePixelRatio || 1, 2), cell = 4;
      dc.width = Math.round(w * dpr); dc.height = Math.round(h * dpr);
      var g = dc.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.fillStyle = '#141415'; g.fillRect(0, 0, w, h);
      var n = 4 + Math.floor(Math.random() * 3), bl = [];
      for (var q = 0; q < n; q++) bl.push([Math.random() * w, Math.random() * h, (0.25 + Math.random() * 0.5) * Math.max(w, h), 0.5 + Math.random() * 0.5]);
      var f1 = 0.004 + Math.random() * 0.01, f2 = 0.004 + Math.random() * 0.01, p1 = Math.random() * 6.3, p2 = Math.random() * 6.3;
      g.fillStyle = 'rgb(46,46,50)';
      for (var y = 0; y < h; y += cell) for (var x = 0; x < w; x += cell) {
        var v = 0.08 + 0.2 * Math.sin(x * f1 + p1) * Math.cos(y * f2 + p2);
        for (q = 0; q < n; q++) { var dx = x - bl[q][0], dy = y - bl[q][1]; v += bl[q][3] * Math.exp(-(dx * dx + dy * dy) / (2 * bl[q][2] * bl[q][2] * 0.25)) * 0.9; }
        v += (Math.random() - 0.5) * 0.12;
        if (v > (B[(y / cell) & 3][(x / cell) & 3] + 0.5) / 16) g.fillRect(x, y, cell - 1, cell - 1);
      }
    };
    var show = function (i) {
      if (i !== cur || !dc.width) paint();
      cur = i;
      caps.forEach(function (c, k) { c.classList.toggle('on', k === i); c.setAttribute('aria-selected', k === i ? 'true' : 'false'); });
      slides.forEach(function (s, k) { s.classList.toggle('on', k === i); s.tabIndex = k === i ? 0 : -1; });
    };
    paint(); window.addEventListener('resize', paint);
    var stop = function () { if (timer) { clearInterval(timer); timer = null; } };
    caps.forEach(function (c, k) {
      ['mouseenter', 'focus', 'click'].forEach(function (ev) { c.addEventListener(ev, function () { stop(); show(k); }); });
    });
    var host = d.querySelector('.formats');
    if (!still && 'IntersectionObserver' in window) new IntersectionObserver(function (en) {
      if (en[0].isIntersecting) { if (!timer) timer = setInterval(function () { show((cur + 1) % caps.length); }, 3600); } else stop();
    }).observe(host);
  }

  // contact form
  var form = d.getElementById('contact-form');
  if (!form) return;
  var intent = d.getElementById('intent'), pick = d.getElementById('pick');
  var err = d.getElementById('form-error'), send = d.getElementById('send'), thanks = d.getElementById('thanks');
  function syncPick() { pick.hidden = intent.value !== 'schedule a call'; }
  intent.addEventListener('change', syncPick); syncPick();

  var W3F_KEY = '5b95d91c-0230-4ea2-ab2e-0695781c7dfd'; // public key from web3forms.com; it only lets people send mail to the studio inbox
  function endpoint() { return 'https://api.web3forms.com/submit'; }

  form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    err.hidden = true;
    var ok = true;
    ['name', 'email'].forEach(function (n) {
      var f = form.elements[n], wrap = f.closest('.field');
      var bad = !f.value.trim() || (n === 'email' && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(f.value.trim()));
      wrap.classList.toggle('invalid', bad); if (bad) ok = false;
    });
    if (!ok) { err.textContent = 'Please add your name and a valid email.'; err.hidden = false; return; }
    if (form.elements._honey.value) { thanks.hidden = false; return; }

    var data = {
      name: form.elements.name.value.trim(),
      email: form.elements.email.value.trim(),
      'I want to': intent.value,
      company: form.elements.company.value.trim(),
      message: form.elements.message.value.trim(),
      access_key: W3F_KEY,
      subject: 'New Vald Studio inquiry: ' + intent.value,
      from_name: 'Vald Studio website',
      replyto: form.elements.email.value.trim()
    };
    if (!pick.hidden && form.elements.preferred_time.value) {
      data['preferred time'] = form.elements.preferred_time.value;
      try { data['time zone'] = Intl.DateTimeFormat().resolvedOptions().timeZone; } catch (e) {}
    }
    send.disabled = true; send.style.opacity = .6;
    fetch(endpoint(), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify(data)
    }).then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) {
      if (!r.ok || String(j.success) !== 'true') { if (window.console) console.warn('Form service:', j.message || r.status); throw new Error('fail'); }
      thanks.hidden = false; form.reset(); syncPick();
    }); }).catch(function () {
      err.textContent = 'Something went wrong. Please try again in a moment, or email us directly at '; err.hidden = false;
      var a = d.createElement('a'), m = ['kgottvald', 'gmail.com'].join('@'); a.href = 'mailto:' + m; a.textContent = m; err.appendChild(a); err.appendChild(d.createTextNode('.'));
    }).then(function () { send.disabled = false; send.style.opacity = ''; });
  });
  form.addEventListener('input', function (e) { var w = e.target.closest('.field'); if (w) w.classList.remove('invalid'); });
})();
