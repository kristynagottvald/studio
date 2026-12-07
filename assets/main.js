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
      var data = img.data, aspect = W / H, i = 0;
      for (var y = 0; y < H; y++) {
        var ny = y / H;
        for (var x = 0; x < W; x++, i += 4) {
          var nx = x / W * aspect;
          var v = 0.5 + 0.22 * Math.sin(nx * 5.2 + t * 0.35) + 0.18 * Math.sin(ny * 6.1 - t * 0.28 + nx * 2.2)
                + 0.14 * Math.sin((nx + ny) * 9 + t * 0.5);
          var g1 = 1 - Math.min(1, Math.hypot(nx - 0.08 * aspect, ny - 0.95) * 1.5);
          var g2 = 1 - Math.min(1, Math.hypot(nx - 0.95 * aspect, ny - 0.1) * 1.6);
          v = v * 0.55 + Math.max(g1, g2) * 0.75 - 0.32;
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
  // hero: thumbnails swap to random projects
  (function () {
    var hero = d.querySelector('.hero[data-pool]');
    if (!hero || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var pool; try { pool = JSON.parse(hero.getAttribute('data-pool')); } catch (e) { return; }
    var fl = [].slice.call(hero.querySelectorAll('.float')), base = d.querySelector('.float img').getAttribute('src').replace(/assets\/img\/work\/.*$/, '');
    var vis = true, busy = false;
    function shown() { return fl.map(function (f) { return f.getAttribute('data-s'); }); }
    fl.forEach(function (f) { f.setAttribute('data-s', (f.getAttribute('href').match(/work\/([^\/]+)/) || [])[1]); });
    function swap() {
      if (!vis || busy) return;
      var cur = shown(), opts = pool.filter(function (p) { return cur.indexOf(p.s) < 0; });
      if (!opts.length) return;
      var f = fl[Math.floor(Math.random() * fl.length)], p = opts[Math.floor(Math.random() * opts.length)];
      var old = f.querySelector('img'), im = new Image();
      im.className = 'sw'; im.alt = p.n + ': ' + p.t; im.src = base + 'assets/img/work/' + p.i + '.webp';
      busy = true;
      im.onload = function () {
        f.appendChild(im);
        requestAnimationFrame(function () { requestAnimationFrame(function () { im.classList.add('in'); }); });
        setTimeout(function () {
          old.src = im.src; old.alt = im.alt; im.remove();
          f.setAttribute('data-s', p.s); f.setAttribute('href', base + 'work/' + p.s + '/');
          f.setAttribute('aria-label', p.n + ' case study'); f.style.setProperty('--c', p.c);
          var sp = f.querySelector('span'); if (sp) sp.textContent = p.n;
          busy = false;
        }, 950);
      };
      im.onerror = function () { busy = false; };
    }
    setInterval(swap, 2600);
    if ('IntersectionObserver' in window) new IntersectionObserver(function (en) { vis = en[0].isIntersecting; }).observe(hero);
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

  var hc = d.querySelector('.hero-dither'); if (hc && hc.getContext) initDither(hc, [46, 46, 50]);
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

  function endpoint() { // assembled at runtime
    return ['https://formsubmit.co/ajax/', ['kgottvald', 'gmail.com'].join('@')].join('');
  }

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
      _subject: 'New Vald Studio inquiry: ' + intent.value,
      _replyto: form.elements.email.value.trim(),
      _template: 'table',
      _captcha: 'false'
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
      if (!r.ok || j.success === 'false' || j.success === false) throw new Error('fail');
      thanks.hidden = false; form.reset(); syncPick();
    }); }).catch(function () {
      err.textContent = 'Something went wrong. Please try again in a moment.'; err.hidden = false;
    }).then(function () { send.disabled = false; send.style.opacity = ''; });
  });
  form.addEventListener('input', function (e) { var w = e.target.closest('.field'); if (w) w.classList.remove('invalid'); });
})();
