(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ── Intro dell'hero ────────────────────────────── */
  window.addEventListener('load', function () {
    var w = document.getElementById('pw1'), s = document.getElementById('ps'),
        t = document.getElementById('pt'), f = document.getElementById('pf');
    if (w) w.classList.add('in');
    if (s) setTimeout(function () { s.classList.add('in'); }, 150);
    if (f) setTimeout(function () { f.classList.add('in'); }, 260);
    if (t) setTimeout(function () { t.classList.add('in'); }, 380);
  });

  /* ── Reveal allo scroll ─────────────────────────── */
  var obs = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.classList.add(e.target.hasAttribute('data-reveal') ? 'in' : 'vs');
      obs.unobserve(e.target);
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -6% 0px' });
  document.querySelectorAll('.rv, [data-reveal], .cs-sec').forEach(function (el) { obs.observe(el); });

  /* ── Barra di avanzamento ───────────────────────── */
  var bar = document.querySelector('.progress'), ticking = false;
  function onScroll() {
    if (bar) {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.setProperty('--p', max > 0 ? (window.scrollY / max).toFixed(4) : '0');
    }
    ticking = false;
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
  }, { passive: true });
  onScroll();

  /* ── Cursore ────────────────────────────────────── */
  var cur = document.querySelector('.cursor');
  if (cur && !reduce && window.matchMedia('(pointer: fine)').matches) {
    var cx = 0, cy = 0, tx = 0, ty = 0;
    document.addEventListener('mousemove', function (e) { tx = e.clientX; ty = e.clientY; cur.classList.add('on'); }, { passive: true });
    document.addEventListener('mouseleave', function () { cur.classList.remove('on'); });
    (function loop() {
      cx += (tx - cx) * 0.18; cy += (ty - cy) * 0.18;
      cur.style.transform = 'translate3d(' + (cx - 13) + 'px,' + (cy - 13) + 'px,0)';
      requestAnimationFrame(loop);
    })();
    document.querySelectorAll('a, button').forEach(function (el) {
      el.addEventListener('mouseenter', function () { cur.classList.add('hot'); });
      el.addEventListener('mouseleave', function () { cur.classList.remove('hot'); });
    });
  }

  /* ── Footer: anno e torna su ────────────────────── */
  var y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();
  var top = document.getElementById('toTop');
  if (top) top.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  });

  /* ── Lightbox: le immagini si aprono a schermo intero ── */
  var zoomSel = '.gi img, .fh-fig img, .fh-screens img, .fh-ba-pair img';
  var imgs = [].slice.call(document.querySelectorAll(zoomSel));
  if (imgs.length) {
    // ogni immagine diventa un pulsante: tastiera e lettori di schermo gratis
    imgs.forEach(function (img, i) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'zoomable'; b.dataset.i = i;
      b.setAttribute('aria-label', 'Ingrandisci: ' + (img.alt || 'immagine'));
      img.parentNode.insertBefore(b, img); b.appendChild(img);
    });

    var lb = document.createElement('div');
    lb.className = 'lightbox';
    lb.setAttribute('role', 'dialog');
    lb.setAttribute('aria-modal', 'true');
    lb.setAttribute('aria-label', 'Immagine ingrandita');
    lb.innerHTML =
      '<img alt="">' +
      '<p class="lb-cap"></p>' +
      '<button type="button" class="lb-btn lb-close" aria-label="Chiudi">\u2715</button>' +
      '<button type="button" class="lb-btn lb-prev" aria-label="Immagine precedente">\u2190</button>' +
      '<button type="button" class="lb-btn lb-next" aria-label="Immagine successiva">\u2192</button>' +
      '<p class="lb-count"></p>';
    document.body.appendChild(lb);

    var lbImg = lb.querySelector('img'), lbCap = lb.querySelector('.lb-cap'),
        lbNum = lb.querySelector('.lb-count'), chiudi = lb.querySelector('.lb-close'),
        prev = lb.querySelector('.lb-prev'), next = lb.querySelector('.lb-next');
    var attuale = 0, origine = null;
    var solaUna = imgs.length < 2;
    if (solaUna) { prev.style.display = 'none'; next.style.display = 'none'; lbNum.style.display = 'none'; }

    function mostra(i) {
      attuale = (i + imgs.length) % imgs.length;
      var img = imgs[attuale];
      lbImg.style.opacity = '0';
      var pieno = img.dataset.full || img.currentSrc || img.src;
      var pre = new Image();
      pre.onload = function () { lbImg.src = pieno; lbImg.style.opacity = '1'; };
      pre.src = pieno;
      lbImg.alt = img.alt || '';
      lbCap.textContent = img.alt || '';
      lbNum.textContent = (attuale + 1) + ' / ' + imgs.length;
    }
    function apri(i, trigger) {
      origine = trigger; mostra(i);
      lb.classList.add('open');
      document.body.style.overflow = 'hidden';
      setTimeout(function () { chiudi.focus(); }, 60);
    }
    function chiudiLb() {
      lb.classList.remove('open');
      document.body.style.overflow = '';
      if (origine) origine.focus();
    }

    document.querySelectorAll('.zoomable').forEach(function (b) {
      b.addEventListener('click', function () { apri(+b.dataset.i, b); });
    });
    chiudi.addEventListener('click', chiudiLb);
    prev.addEventListener('click', function () { mostra(attuale - 1); });
    next.addEventListener('click', function () { mostra(attuale + 1); });
    lb.addEventListener('click', function (e) { if (e.target === lb) chiudiLb(); });
    document.addEventListener('keydown', function (e) {
      if (!lb.classList.contains('open')) return;
      if (e.key === 'Escape') chiudiLb();
      else if (e.key === 'ArrowLeft' && !solaUna) mostra(attuale - 1);
      else if (e.key === 'ArrowRight' && !solaUna) mostra(attuale + 1);
      else if (e.key === 'Tab') {   // il fuoco resta dentro
        var f = [].slice.call(lb.querySelectorAll('button')).filter(function (b) { return b.offsetParent !== null; });
        var primo = f[0], ultimo = f[f.length - 1];
        if (e.shiftKey && document.activeElement === primo) { e.preventDefault(); ultimo.focus(); }
        else if (!e.shiftKey && document.activeElement === ultimo) { e.preventDefault(); primo.focus(); }
      }
    });
  }
})();

/* Su mobile la pill di navigazione è fissa in basso a destra e finisce
   sopra al testo che si sta leggendo. Scompare scorrendo verso il basso,
   torna scorrendo verso l'alto o arrivando in fondo alla pagina. */
(function () {
  var pager = document.querySelector('.pnav');
  if (!pager) return;
  var mq = window.matchMedia('(max-width: 700px)');
  var last = window.scrollY, ticking = false;

  function update() {
    ticking = false;
    if (!mq.matches) { pager.classList.remove('pn-hide'); return; }
    var y = window.scrollY;
    var fondo = y + window.innerHeight >= document.body.scrollHeight - 90;
    if (fondo || y < 130) pager.classList.remove('pn-hide');
    else if (y > last + 6) pager.classList.add('pn-hide');
    else if (y < last - 6) pager.classList.remove('pn-hide');
    last = y;
  }

  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; requestAnimationFrame(update); }
  }, { passive: true });
  if (mq.addEventListener) mq.addEventListener('change', update);
})();
