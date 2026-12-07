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

  // animated previews: swap still for the looping clip on hover / focus
  [].slice.call(d.querySelectorAll('img[data-loop]')).forEach(function (img) {
    var still = img.getAttribute('src'), loop = img.getAttribute('data-loop');
    var host = img.closest('a') || img;
    function play() { if (img.getAttribute('src') !== loop) img.setAttribute('src', loop); }
    function stop() { img.setAttribute('src', still); }
    if (img.closest('.case-hero')) { play(); return; }
    host.addEventListener('mouseenter', play);
    host.addEventListener('mouseleave', stop);
    host.addEventListener('focus', play);
    host.addEventListener('blur', stop);
  });

  // hero: charcoal ordered-dither field
  function initDither(cv, dot) {
    var ctx = cv.getContext('2d'), CELL = 4, W = 0, H = 0, img, raf = 0, vis = true;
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
        var ny = y / H;
        for (var x = 0; x < W; x++, i += 4) {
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
      if (!vis || ts - last < 55) return;
      last = ts; draw(ts / 1000);
    }
    size(); draw(2);
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) raf = requestAnimationFrame(loop);
    window.addEventListener('resize', function () { size(); draw(last / 1000 || 2); });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (en) { vis = en[0].isIntersecting; }).observe(cv);
  }
  // hero: one project at a time grows out of a single dither pixel into a square thumbnail, then shrinks back; cycles through all
  (function () {
    var hero = d.querySelector('.hero[data-pool]'), pop = hero && hero.querySelector('.hero-pop');
    if (!pop) return;
    var pool; try { pool = JSON.parse(hero.getAttribute('data-pool')); } catch (e) { return; }
    var img = pop.querySelector('img'), lab = pop.querySelector('.hero-pop-label'), CELL = 4, idx = 0, slot = 0, vis = true, hover = false;
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var SLOTS = [[0.86, 0.3], [0.86, 0.72], [0.72, 0.5], [0.92, 0.5], [0.74, 0.22], [0.74, 0.8]];
    function size() { var w = hero.clientWidth; return snap(Math.max(112, Math.min(300, Math.round(w * 0.2)))); }
    function snap(v) { return Math.round(v / CELL) * CELL; }
    function place(cx, cy, s) { window.__pop = { x: snap(cx - s / 2) + s / 2, y: snap(cy - s / 2) + s / 2, s: s, S: pop.__S || s }; pop.style.width = pop.style.height = s + 'px'; pop.style.left = snap(cx - s / 2) + 'px'; pop.style.top = snap(cy - s / 2) + 'px'; }
    var pc = pop.querySelector('.hero-pop-img'), pctx = pc.getContext('2d'), mk = d.createElement('canvas'), mctx = mk.getContext('2d');
    var PB = [0,32,8,40,2,34,10,42,48,16,56,24,50,18,58,26,12,44,4,36,14,46,6,38,60,28,52,20,62,30,54,22,3,35,11,43,1,33,9,41,51,19,59,27,49,17,57,25,15,47,7,39,13,45,5,37,63,31,55,23,61,29,53,21];
    function ph(x, y) { var h = (x * 374761393 + y * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
    // the thumbnail keeps one fixed size; its image is revealed (and removed) cell by cell in a dither pattern, never scaled
    function paint(k, S) {
      var n = S / CELL; if (pc.width !== S) { pc.width = pc.height = S; mk.width = mk.height = n; }
      pctx.globalCompositeOperation = 'source-over'; pctx.clearRect(0, 0, S, S);
      if (k <= 0) return;
      if (img.complete && img.naturalWidth) {
        var iw = img.naturalWidth, ih = img.naturalHeight, c = Math.min(iw, ih);
        pctx.drawImage(img, (iw - c) / 2, (ih - c) / 2, c, c, 0, 0, S, S);
      }
      var m = mctx.createImageData(n, n), e = 0.22, pk = [226, 66, 254];
      var pm = pctx.getImageData(0, 0, S, S), pd = pm.data;
      for (var y = 0; y < n; y++) for (var x = 0; x < n; x++) {
        var th = PB[(y & 7) * 8 + (x & 7)] / 64 * 0.7 + ph(x, y) * 0.3, kk = k * (1 + e) - e * 0;
        var st = kk > th + e ? 2 : kk > th ? 1 : 0;
        for (var yy = 0; yy < CELL; yy++) for (var xx = 0; xx < CELL; xx++) {
          var o = (((y * CELL + yy) * S) + x * CELL + xx) * 4;
          if (st === 0) pd[o + 3] = 0; else if (st === 1) { var pinkc = ph(y + 91, x + 17) < 0.5; pd[o] = pinkc ? pk[0] : 20; pd[o + 1] = pinkc ? pk[1] : 20; pd[o + 2] = pinkc ? pk[2] : 21; pd[o + 3] = 255; }
        }
      }
      pctx.putImageData(pm, 0, 0);
    }
    function run(dir, ms, cx, cy, S, done) {
      var t0 = performance.now();
      (function f(now) {
        var u = Math.min(1, (now - t0) / ms), k = dir > 0 ? u : 1 - u;
        paint(k, S); window.__pop = { x: snap(cx - S / 2) + S / 2, y: snap(cy - S / 2) + S / 2, s: Math.max(CELL, S * k), S: S };
        if (u < 1) requestAnimationFrame(f); else done();
      })(t0);
    }
    function next() {
      if (!vis) { setTimeout(next, 600); return; }
      var p = pool[idx % pool.length], sl = SLOTS[slot % SLOTS.length], S = size();
      var W = hero.clientWidth, H = hero.clientHeight;
      if (W < 700) sl = [[0.74, 0.26], [0.22, 0.72]][slot % 2];
      var cx = Math.max(S / 2 + 8, Math.min(W - S / 2 - 8, W * sl[0])), cy = Math.max(S / 2 + 80, Math.min(H - S / 2 - 8, H * sl[1]));
      idx++; slot++; pop.__S = S; pop.classList.remove('full'); lab.textContent = p.l || p.n;
      img.src = (hero.getAttribute('data-base') || '') + 'assets/img/work/' + p.i + '.webp'; img.alt = p.n + ': ' + p.t;
      pop.setAttribute('href', (hero.getAttribute('data-base') || '') + 'work/' + p.s + '/'); pop.setAttribute('aria-label', p.n + ' case study'); pop.removeAttribute('aria-hidden'); pop.removeAttribute('tabindex');
      pop.style.opacity = '1'; place(cx, cy, S); paint(0, S);
      run(1, 1100, cx, cy, S, function () {
        pop.classList.add('full');
        (function hold(t) { if (hover || !vis) return setTimeout(function () { hold(0); }, 250); if (t < 3200) return setTimeout(function () { hold(t + 100); }, 100);
          pop.classList.remove('full'); run(-1, 800, cx, cy, S, function () { window.__pop = null; pop.style.opacity = '0'; pop.setAttribute('aria-hidden', 'true'); pop.tabIndex = -1; setTimeout(next, 700); }); })(0);
      });
    }
    // top-right and bottom-left corners of the thumbnail dissolve into animated pink dither cells
    (function () {
      var cv = pop.querySelector('.hero-pop-dith'); if (!cv || reduce) return;
      var cx = cv.getContext('2d'), B = [0,32,8,40,2,34,10,42,48,16,56,24,50,18,58,26,12,44,4,36,14,46,6,38,60,28,52,20,62,30,54,22,3,35,11,43,1,33,9,41,51,19,59,27,49,17,57,25,15,47,7,39,13,45,5,37,63,31,55,23,61,29,53,21], last = 0, tick = 0;
      function hash(x, y, t) { var h = (x * 374761393 + y * 668265263 + t * 2147483647) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
      (function f(now) {
        requestAnimationFrame(f);
        if (!vis || now - last < 90) return; last = now; tick++;
        var n = Math.round(pop.clientWidth / CELL); if (n < 6) { if (cv.width) cv.width = 0; return; }
        if (cv.width !== n) { cv.width = n; cv.height = n; }
        cx.clearRect(0, 0, n, n);
        for (var y = 0; y < n; y++) for (var x = 0; x < n; x++) {
          var u = x / (n - 1), v = y / (n - 1);
          var dd = Math.min(Math.hypot(1 - u, v), Math.hypot(u, 1 - v)) / 0.62;
          var pr = Math.min(0.6, Math.pow(Math.max(0, 1 - dd), 1.1) * 1.25);
          var th = B[(y & 7) * 8 + (x & 7)] / 64 * 0.6 + hash(x, y, tick >> 1) * 0.4;
          if (pr > th) { cx.fillStyle = 'rgb(226,66,254)'; cx.fillRect(x, y, 1, 1); } else if (pr * 2.3 > th) { cx.fillStyle = 'rgb(20,20,21)'; cx.fillRect(x, y, 1, 1); }
        }
      })(0);
    })();
    pop.addEventListener('mouseenter', function () { hover = true; }); pop.addEventListener('mouseleave', function () { hover = false; });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (en) { vis = en[0].isIntersecting; }).observe(hero);
    if (reduce) { pop.classList.add('full'); var p0 = pool[0], S0 = size(); img.src = (hero.getAttribute('data-base') || '') + 'assets/img/work/' + p0.i + '.webp'; pop.setAttribute('href', (hero.getAttribute('data-base') || '') + 'work/' + p0.s + '/'); pop.style.opacity = '1'; place(hero.clientWidth * 0.8, hero.clientHeight * 0.32, S0); img.onload = function () { paint(1, S0); }; if (img.complete) paint(1, S0); return; }
    pop.style.opacity = '0'; setTimeout(next, 900);
  })();

  // case study hero: the real build runs in a fixed-size frame scaled to fit the page width
  (function () {
    var fr = d.querySelector('iframe.demo'); if (!fr) return;
    var box = fr.parentNode, w = +fr.dataset.w, h = +fr.dataset.h;
    var sk = +fr.dataset.skip || 0; fr.style.width = w + 'px'; fr.style.height = (h + sk) + 'px'; fr.style.top = (-sk * 1) + 'px';
    function fit() { var k = box.clientWidth / w; fr.style.transform = 'scale(' + k + ')'; fr.style.top = (-sk * k) + 'px'; }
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

  var hc = d.querySelector('.hero-dither'); if (hc && hc.getContext) initDither(hc, [226, 66, 254]);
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
