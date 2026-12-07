(function () {
  var d = document, root = d.documentElement;

  // header state + mobile menu
  var header = d.querySelector('.site-header');
  function onScroll() { header && header.classList.toggle('scrolled', window.scrollY > 8); }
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

  // formats: capability list drives the image card
  var caps = [].slice.call(d.querySelectorAll('.cap')), slides = [].slice.call(d.querySelectorAll('.cap-slide'));
  if (caps.length) {
    var cur = 0, timer = null, still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var show = function (i) {
      cur = i;
      caps.forEach(function (c, k) { c.classList.toggle('on', k === i); c.setAttribute('aria-selected', k === i ? 'true' : 'false'); });
      slides.forEach(function (s, k) { s.classList.toggle('on', k === i); s.tabIndex = k === i ? 0 : -1; });
    };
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
