/* DAWN Studio — refonte « verre » : défilement, navigation, animations (GSAP local). */
addEventListener('DOMContentLoaded', function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var root = document.documentElement;
  var imgs = $$('.fond img'), secs = $$('main [data-scene]');

  /* fond sans WebGL ou sans animation : simple fondu entre les images */
  function fondSimple(n) { imgs.forEach(function (im) { im.classList.toggle('on', +im.dataset.s === n); }); }
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting && !root.classList.contains('gl')) fondSimple(+e.target.dataset.scene); });
  }, { rootMargin: '-45% 0px -45% 0px' });
  secs.forEach(function (s) { io.observe(s); });

  /* navigation : section en cours + pastille de verre */
  var bars = $$('[data-nav]');
  function marquer(id) {
    bars.forEach(function (ul) {
      var pas = $('.pastille', ul), hit = null;
      $$('a', ul).forEach(function (a) { var on = a.getAttribute('href') === '#' + id; a.setAttribute('aria-current', on ? 'true' : 'false'); if (on) hit = a; });
      if (!pas) return;
      if (!hit) { pas.style.opacity = 0; return; }
      var li = hit.parentNode;
      if (window.gsap) gsap.to(pas, { x: li.offsetLeft, width: li.offsetWidth, opacity: 1, duration: .55, ease: 'expo.out' });
      else { pas.style.transform = 'translateX(' + li.offsetLeft + 'px)'; pas.style.width = li.offsetWidth + 'px'; pas.style.opacity = 1; }
    });
  }
  var io2 = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) marquer(e.target.id); });
  }, { rootMargin: '-40% 0px -55% 0px' });
  secs.forEach(function (s) { io2.observe(s); });

  /* reflet du verre sous le pointeur */
  $$('.verre').forEach(function (el) {
    el.addEventListener('pointermove', function (e) {
      var r = el.getBoundingClientRect();
      el.style.setProperty('--x', (e.clientX - r.left) + 'px'); el.style.setProperty('--y', (e.clientY - r.top) + 'px'); el.style.setProperty('--o', 1);
    });
    el.addEventListener('pointerleave', function () { el.style.setProperty('--o', 0); });
  });

  /* catalogue : au survol ou sous le doigt, les pages du site défilent l'une après l'autre (4,8 s au plus) */
  var calme = matchMedia('(prefers-reduced-motion: reduce)');
  $$('.ecran .pages').forEach(function (bande) {
    var box = bande.closest('.ecran'), vue = bande.parentNode, imgs = bande.querySelectorAll('img'), anim = null, barre = document.createElement('span');
    barre.className = 'duree'; vue.appendChild(barre);
    function charger() { imgs.forEach(function (i) { if (i.dataset.src) { if (i.dataset.srcset) { i.srcset = i.dataset.srcset; i.removeAttribute('data-srcset'); } i.src = i.dataset.src; i.removeAttribute('data-src'); } }); }
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (e) { if (e[0].isIntersecting) { charger(); io.disconnect(); } }, { rootMargin: '300px' });
      io.observe(box);
    } else charger();
    function arreter() {
      if (anim) { anim.cancel(); anim = null; }
      barre.getAnimations().forEach(function (a) { a.cancel(); });
    }
    function jouer() {
      if (calme.matches || anim) return;
      charger();
      var n = imgs.length, k = [], tenir = .45; /* part de chaque étape où la page reste immobile */
      for (var i = 0; i < n; i++) {
        var a = i / (n - 1), y = 'translateY(' + (-100 * i / n) + '%)';
        if (i === 0) k.push({ transform: y, offset: 0 });
        else { k.push({ transform: 'translateY(' + (-100 * (i - 1) / n) + '%)', offset: (i - 1 + tenir) / (n - 1) * .94, easing: 'cubic-bezier(.65,0,.35,1)' }); k.push({ transform: y, offset: a * .94 }); }
      }
      k.push({ transform: 'translateY(0)', offset: 1 });
      anim = bande.animate(k, { duration: 4800, easing: 'linear' });
      barre.animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: 4800 });
      anim.onfinish = function () { anim = null; };
    }
    var carte = box.closest('.carte');
    carte.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') jouer(); });
    carte.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') arreter(); });
    carte.addEventListener('touchstart', jouer, { passive: true });
    carte.addEventListener('focus', jouer);
  });

  if (window.gsap && window.ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);
    if (window.SplitText) gsap.registerPlugin(SplitText);
    var mm = gsap.matchMedia();

    mm.add('(prefers-reduced-motion: no-preference)', function () {
      /* le fond en métamorphose */
      root.classList.add('gl');
      var st = window.DawnScenes && window.DawnScenes($('#scene'), imgs);
      if (!st) { root.classList.remove('gl'); }
      else {
        st.onfail = function () { root.classList.remove('gl'); var c = secs.filter(function (s) { var r = s.getBoundingClientRect(); return r.top < innerHeight / 2 && r.bottom > innerHeight / 2; })[0]; fondSimple(c ? +c.dataset.scene : 0); };
        gsap.to(st, { intro: 1, duration: 2.4, ease: 'power2.out', delay: .1 });
        /* chaque changement de scène se joue pendant que la section suivante monte */
        var steps = [];
        secs.forEach(function (s, i) {
          if (!i) return;
          var from = +secs[i - 1].dataset.scene, to = +s.dataset.scene;
          if (from === to) return;
          steps.push({ from: from, to: to, t: ScrollTrigger.create({ trigger: s, start: 'top 95%', end: 'top 30%', onUpdate: calc, onRefresh: calc }) });
        });
        function calc() { var v = +secs[0].dataset.scene; steps.forEach(function (k) { v += (k.to - k.from) * k.t.progress; }); st.target = v; }
        calc();
      }

      /* titres : les lignes montent derrière un masque */
      var splits = [];
      if (window.SplitText) {
        $$('[data-split]').forEach(function (el) {
          var hero = !!el.closest('#accueil');
          splits.push(SplitText.create(el, { type: 'lines', mask: 'lines', autoSplit: true, onSplit: function (self) {
            return gsap.from(self.lines, { yPercent: 115, duration: hero ? 1.4 : 1.1, ease: 'expo.out', stagger: .09, delay: hero ? .4 : 0,
              scrollTrigger: hero ? null : { trigger: el, start: 'top 88%', once: true } });
          } }));
        });
      }
      gsap.from('#accueil .sur', { opacity: 0, y: 10, duration: 1, delay: .25, ease: 'expo.out' });
      gsap.from('#accueil [data-entre]', { opacity: 0, y: 22, duration: 1.2, delay: .95, stagger: .12, ease: 'expo.out' });
      gsap.from('header .barre, .onglets', { opacity: 0, y: -12, scale: .96, duration: 1.1, delay: 1.1, ease: 'expo.out' });
      $$('[data-entre]').forEach(function (el) {
        if (el.closest('#accueil')) return;
        gsap.from(el, { y: 46, opacity: 0, scale: .985, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 92%', once: true } });
      });
      /* l'indice de défilement s'efface */
      gsap.to('.indice', { opacity: 0, ease: 'none', scrollTrigger: { trigger: '#accueil', start: 'top top', end: '15% top', scrub: true } });

      return function () {
        splits.forEach(function (s) { s.revert(); });
        if (st) st.run = false;
        root.classList.remove('gl');
      };
    });
  }

  /* mesures en direct */
  addEventListener('load', function () {
    setTimeout(function () {
      var nav = performance.getEntriesByType('navigation')[0], kL = $('#kLoad'), kW = $('#kWeight');
      if (nav && kL) { var t = nav.domContentLoadedEventEnd / 1000; kL.innerHTML = (t < .1 ? '0,1' : t.toFixed(1).replace('.', ',')) + '<small>s</small>'; }
      if (kW) {
        var b = nav ? (nav.transferSize || nav.encodedBodySize || 0) : 0;
        performance.getEntriesByType('resource').forEach(function (r) { b += r.transferSize || r.encodedBodySize || 0; });
        kW.innerHTML = b < 1048576 ? Math.round(b / 1024) + '<small>Ko</small>' : (b / 1048576).toFixed(1).replace('.', ',') + '<small>Mo</small>';
      }
    }, 60);
  });

  /* formulaire : même envoi que le site actuel */
  var f = $('#f'), m = $('#fm');
  f.addEventListener('submit', async function (e) {
    e.preventDefault(); m.className = 'msg';
    if (!f.checkValidity()) { m.textContent = 'Merci de remplir votre nom, votre e-mail et votre projet.'; m.classList.add('ko'); f.reportValidity(); return; }
    var btn = f.querySelector('button[type=submit]'); btn.disabled = true; m.textContent = 'Envoi en cours…';
    var d = Object.fromEntries(new FormData(f)); d._subject = 'Nouveau projet · ' + (d.entreprise || d.nom) + ' · ' + d.activite + ' · ' + d.formule; d._template = 'table';
    try {
      var r = await fetch('https://formsubmit.co/ajax/contact.studiodawn@gmail.com', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(d) });
      if (!r.ok) throw 0; f.reset(); m.textContent = 'Merci. Votre demande est bien envoyée, réponse sous 24 h ouvrées.'; m.classList.add('ok');
    } catch (_) { m.innerHTML = 'L\'envoi n\'a pas fonctionné. Écrivez-nous à <a href="mailto:contact.studiodawn@gmail.com">contact.studiodawn@gmail.com</a>.'; m.classList.add('ko'); }
    btn.disabled = false;
  });
});
