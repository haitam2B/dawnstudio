/* studiodawn.fr — comportements de la page.
   Sans ce fichier, tout le contenu reste lisible : les démos s'ouvrent par leur lien, les prix sont affichés. */
(function () {
  'use strict';
  var doc = document.documentElement;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var calme = doc.classList.contains('calme');
  var G = window.gsap, ST = window.ScrollTrigger;
  var anime = !calme && !!G && !!ST;
  var fin = matchMedia('(hover: hover) and (pointer: fine)');
  var etroit = matchMedia('(max-width: 760px)');
  var econome = !!(navigator.connection && navigator.connection.saveData);

  if (!anime) doc.classList.remove('entree');   // pas d'animations : rien ne doit rester caché
  doc.classList.add('pret');
  if (anime) G.registerPlugin(ST, window.SplitText);

  // ---------------------------------------------------------------- navigation
  var nav = $('[data-nav]'), menu = $('[data-menu]');
  function fermerMenu() { nav.classList.remove('ouvert'); menu.setAttribute('aria-expanded', 'false'); }
  menu.addEventListener('click', function () {
    var o = nav.classList.toggle('ouvert'); menu.setAttribute('aria-expanded', o ? 'true' : 'false');
  });
  nav.addEventListener('click', function (e) { if (e.target.closest('.nav-liens a, .pilule, .marque')) fermerMenu(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && nav.classList.contains('ouvert')) { fermerMenu(); menu.focus(); } });
  var liens = {};
  $$('.nav-liens a').forEach(function (a) { liens[a.getAttribute('href').slice(1)] = a; });
  if ('IntersectionObserver' in window) {
    var actif = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        Object.keys(liens).forEach(function (k) { if (k === e.target.id) liens[k].setAttribute('aria-current', 'true'); else liens[k].removeAttribute('aria-current'); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    $$('main > section').forEach(function (s) { actif.observe(s); });
  }

  // ---------------------------------------------------------------- apparitions au défilement
  var vus = $$('[data-entre], .widget');
  if (anime && 'IntersectionObserver' in window) {
    var voir = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('est-vu'); voir.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    vus.forEach(function (el) { voir.observe(el); });
  } else vus.forEach(function (el) { el.classList.add('est-vu'); });

  // ---------------------------------------------------------------- une démo qui défile dans son cadre
  // La longue capture n'est téléchargée qu'au moment où on en a besoin.
  function Defileur(hote) {
    var img = $('[data-defile]', hote), vue = img.parentNode, id = hote.getAttribute('data-demo'), pret = null, veut = false;
    function charger() {
      if (pret) return pret;
      pret = new Promise(function (ok) {
        img.onload = img.onerror = function () { ok(); };
        img.src = 'img/defile-' + id + '-' + (etroit.matches ? 'tel' : 'pc') + '.webp';
        if (img.decode) img.decode().then(ok, ok);
      });
      return pret;
    }
    return {
      hote: hote, charger: charger,
      joue: function () { return hote.classList.contains('joue'); },
      jouer: function () {
        if (calme || veut) return; veut = true;
        charger().then(function () {
          if (!veut || !img.naturalHeight) return;
          vue.style.setProperty('--h', vue.clientHeight + 'px');
          hote.classList.add('joue');
        });
      },
      arreter: function () { veut = false; hote.classList.remove('joue'); }
    };
  }

  var widgets = $$('[data-widget]').map(function (w) {
    var d = Defileur(w), cadre = $('[data-cadre]', w), geste = $('[data-geste-texte]', w), toucheA = 0, jouaitAvant = false;
    d.dire = function () { if (geste) geste.dataset.t = d.joue() || w.classList.contains('demande') ? 'Touchez pour ouvrir' : 'Touchez pour faire défiler'; };
    function lancer() { widgets.forEach(function (x) { if (x !== d) x.stop(); }); w.classList.add('demande'); d.jouer(); d.dire(); }
    d.lancer = lancer;
    d.stop = function () { w.classList.remove('demande'); d.arreter(); d.dire(); };
    // souris et clavier : survol ou focus = défilement
    cadre.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') lancer(); });
    cadre.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') d.stop(); });
    cadre.addEventListener('focus', function () { if (cadre.matches(':focus-visible')) lancer(); });
    cadre.addEventListener('blur', function () { if (fin.matches) d.stop(); });
    // doigt : le premier contact fait défiler, un second appui ouvre la démo
    cadre.addEventListener('touchstart', function () { toucheA = Date.now(); jouaitAvant = w.classList.contains('demande'); lancer(); }, { passive: true });
    cadre.addEventListener('click', function (e) { if (Date.now() - toucheA < 800 && !jouaitAvant && !calme) e.preventDefault(); });
    return d;
  });

  // une démo sortie de l'écran s'arrête (utile au doigt, où rien ne signale qu'on est parti)
  if ('IntersectionObserver' in window) {
    var hors = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) return;
        widgets.forEach(function (d) { if (d.hote === e.target && d.hote.classList.contains('demande')) d.stop(); });
      });
    });
    widgets.forEach(function (d) { hors.observe(d.hote); });
  }

  // téléphone : la démo au centre du carrousel défile toute seule ; des points indiquent où l'on est
  var galerie = $('[data-galerie]'), points = $('[data-points]');
  if (galerie && points) {
    var boite = document.createElement('div');
    widgets.forEach(function () { boite.appendChild(document.createElement('i')); });
    points.appendChild(boite);
    var pts = $$('i', boite), enVue = false, centre = -1;
    function auCentre() {
      if (!etroit.matches) return;
      var m = galerie.scrollLeft + galerie.clientWidth / 2, mieux = 0, dist = 1e9;
      widgets.forEach(function (d, i) { var c = d.hote.offsetLeft + d.hote.offsetWidth / 2, e = Math.abs(c - m); if (e < dist) { dist = e; mieux = i; } });
      pts.forEach(function (p, i) { p.classList.toggle('actif', i === mieux); });
      if (mieux !== centre || !widgets[mieux].hote.classList.contains('demande')) {
        centre = mieux;
        if (enVue && !econome && !calme) widgets[mieux].lancer();
      }
    }
    var tic = 0;
    galerie.addEventListener('scroll', function () { clearTimeout(tic); tic = setTimeout(auCentre, 90); }, { passive: true });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) {
      enVue = es[0].isIntersecting;
      if (!etroit.matches) return;
      if (enVue) auCentre(); else widgets.forEach(function (d) { d.stop(); });
    }, { threshold: 0.35 }).observe(galerie);
    auCentre();
  }

  // un lien « Voir un site Essentiel » amène à la démo et la fait défiler
  $$('a[href^="#demo-"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var w = document.getElementById(a.getAttribute('href').slice(1)); if (!w) return;
      e.preventDefault();
      w.scrollIntoView({ behavior: calme ? 'auto' : 'smooth', block: 'center', inline: 'center' });
      var d = widgets.filter(function (x) { return x.hote === w; })[0];
      setTimeout(function () { if (d) d.lancer(); $('[data-cadre]', w).focus({ preventScroll: true }); }, calme ? 0 : 700);
    });
  });

  // l'ouverture ne s'anime que tant qu'elle est à l'écran (batterie des téléphones)
  var scene = document.querySelector('.hero');
  if (scene && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (e) { scene.classList.toggle('est-loin', !e[0].isIntersecting); }).observe(scene);
  }

  // ---------------------------------------------------------------- la souris éclaire les tuiles
  if (fin.matches) {
    var cible = null, mx = 0, my = 0, attente = false;
    document.addEventListener('pointermove', function (e) {
      cible = e.target.closest ? e.target.closest('.lumiere') : null; if (!cible) return;
      mx = e.clientX; my = e.clientY;
      if (attente) return; attente = true;
      requestAnimationFrame(function () {
        attente = false; if (!cible) return;
        var r = cible.getBoundingClientRect();
        cible.style.setProperty('--mx', (mx - r.left) + 'px'); cible.style.setProperty('--my', (my - r.top) + 'px');
      });
    }, { passive: true });
  }

  // ---------------------------------------------------------------- maintenance : au mois / à l'année
  var bascule = $('[data-bascule]');
  if (bascule) {
    var boutons = $$('button', bascule);
    var poser = function () {
      var b = boutons.filter(function (x) { return x.getAttribute('aria-pressed') === 'true'; })[0];
      bascule.style.setProperty('--x', b.offsetLeft + 'px'); bascule.style.setProperty('--l', b.offsetWidth + 'px');
    };
    boutons.forEach(function (b) {
      b.addEventListener('click', function () {
        if (b.getAttribute('aria-pressed') === 'true') return;
        var an = b.getAttribute('data-periode') === 'an';
        boutons.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        poser();
        $$('[data-prix]').forEach(function (p, i) {
          var unite = p.parentNode.querySelector('[data-unite]');
          var changer = function () { p.textContent = p.getAttribute(an ? 'data-an' : 'data-mois').replace(' ', ' '); unite.textContent = an ? '/an' : '/mois'; };
          if (!anime) { changer(); return; }
          G.timeline({ delay: i * 0.06 })
            .to(p, { yPercent: an ? -60 : 60, opacity: 0, duration: 0.18, ease: 'power2.in', onComplete: changer })
            .fromTo(p, { yPercent: an ? 60 : -60 }, { yPercent: 0, opacity: 1, duration: 0.45, ease: 'expo.out' });
        });
      });
    });
    poser(); addEventListener('resize', poser);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(poser);
  }

  // « Choisir Vitrine » prépare le formulaire
  var choix = $('[data-choix-formule]');
  $$('[data-formule]').forEach(function (a) {
    a.addEventListener('click', function () {
      var f = a.getAttribute('data-formule');
      $$('option', choix).forEach(function (o) { if (o.textContent === f) choix.value = o.value; });
    });
  });

  // ---------------------------------------------------------------- mesures en direct
  function mesurer() {
    var kL = $('#kLoad'), kW = $('#kWeight'); if (!kL || !window.performance || !performance.getEntriesByType) return;
    var n = performance.getEntriesByType('navigation')[0];
    var t = n ? (n.loadEventEnd || n.domContentLoadedEventEnd) : 0;
    kL.innerHTML = t ? (t / 1000).toFixed(1).replace('.', ',') + '<small> s</small>' : '<small>instantané</small>';
    var b = n ? (n.transferSize || n.encodedBodySize || 0) : 0;
    performance.getEntriesByType('resource').forEach(function (r) { b += r.transferSize || r.encodedBodySize || 0; });
    kW.innerHTML = b ? (b > 1048576 ? (b / 1048576).toFixed(1).replace('.', ',') + '<small> Mo</small>' : Math.round(b / 1024) + '<small> Ko</small>') : '<small>léger</small>';
  }
  if (document.readyState === 'complete') setTimeout(mesurer, 1200); else addEventListener('load', function () { setTimeout(mesurer, 1200); });

  // ---------------------------------------------------------------- un commerce, trois formules
  // Un carrousel natif (défilement horizontal aimanté) : flèches, onglets, clavier et doigt le font glisser.
  // Le texte dessous suit la formule au centre.
  function formules() {
    var bloc = $('[data-formules]'); if (!bloc) return;
    var piste = $('[data-piste]', bloc), vues = $$('.formule-vue', bloc), onglets = $$('[data-aller]', bloc);
    var textes = $$('.formule-texte', bloc), glisse = $('[data-glisse]', bloc), prec = $('[data-prec]', bloc), suiv = $('[data-suiv]', bloc);
    var cur = -1, cible = -1, attente = 0, rafD = 0;
    function centre(i) { var v = vues[i]; return v.offsetLeft + v.offsetWidth / 2 - piste.clientWidth / 2; }
    function placerGlisse() { var b = onglets[cur]; if (!b) return; glisse.style.width = b.offsetWidth + 'px'; glisse.style.transform = 'translateX(' + (b.offsetLeft - 5) + 'px)'; }
    function marquer(i) {
      if (i === cur) return; cur = i;
      onglets.forEach(function (b, k) { b.setAttribute('aria-pressed', k === i ? 'true' : 'false'); });
      vues.forEach(function (v, k) { v.classList.toggle('actif', k === i); });
      textes.forEach(function (t, k) { var on = k === i; t.classList.toggle('actif', on); t.inert = !on; if (on) t.removeAttribute('aria-hidden'); else t.setAttribute('aria-hidden', 'true'); });
      prec.disabled = i === 0; suiv.disabled = i === vues.length - 1;
      placerGlisse();
    }
    function aller(i, doux) {
      i = Math.max(0, Math.min(vues.length - 1, i)); cible = i; marquer(i);
      piste.scrollTo({ left: centre(i), behavior: doux && !calme ? 'smooth' : 'auto' });
    }
    // pendant le glissement : les écrans voisins s'éloignent ; à l'arrêt, la formule au centre devient la formule courante
    function distances() {
      rafD = 0; var m = piste.scrollLeft + piste.clientWidth / 2, best = 0, dmin = 1e9;
      vues.forEach(function (v, k) {
        var d = Math.abs(v.offsetLeft + v.offsetWidth / 2 - m) / v.offsetWidth;
        v.style.setProperty('--d', Math.min(1, d).toFixed(3)); if (d < dmin) { dmin = d; best = k; }
      });
      return best;
    }
    piste.addEventListener('scroll', function () {
      if (!rafD) rafD = requestAnimationFrame(distances);
      clearTimeout(attente);
      attente = setTimeout(function () { var b = distances(); if (cible < 0 || b === cible) { cible = -1; marquer(b); } }, 110);
    }, { passive: true });
    // un geste de l'utilisateur annule la destination demandée par un bouton
    ['wheel', 'touchstart'].forEach(function (t) { piste.addEventListener(t, function () { cible = -1; }, { passive: true }); });
    onglets.forEach(function (b, k) { b.addEventListener('click', function () { aller(k, true); }); });
    prec.addEventListener('click', function () { aller(cur - 1, true); });
    suiv.addEventListener('click', function () { aller(cur + 1, true); });
    vues.forEach(function (v, k) { v.addEventListener('click', function () { if (k !== cur) aller(k, true); }); });
    piste.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); aller(cur + (e.key === 'ArrowRight' ? 1 : -1), true); }
      else if (e.key === 'Home' || e.key === 'End') { e.preventDefault(); aller(e.key === 'Home' ? 0 : vues.length - 1, true); }
    });
    var large = innerWidth;
    addEventListener('resize', function () { if (innerWidth === large) return; large = innerWidth; aller(cur, false); distances(); placerGlisse(); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(placerGlisse);
    aller(0, false); distances();
    vues.forEach(function (v) { if (v.classList.contains('revelable')) revelation(v); });
  }

  // La Vitrine se révèle en Premium sous la souris (ou le doigt) : des taches aux bords vivants s'ouvrent
  // sur le trajet du pointeur puis se referment. Un champ basse définition est seuillé, agrandi, puis sert
  // de masque à la capture Premium. Tout s'arrête quand plus rien n'est révélé.
  function revelation(vue) {
    var ecran = $('[data-ecran]', vue), cv = $('[data-revele]', vue), astuce = $('[data-astuce]', vue);
    if (!ecran || !cv || !cv.getContext) return;
    var ctx = cv.getContext('2d'), petit = document.createElement('canvas'), pctx = petit.getContext('2d');
    var img = null, charge = '', W = 0, H = 0, FW = 0, FH = 0, champ = null, donnees = null;
    var px = null, py = 0, vit = 0, boucle = 0, avant = 0, t = 0, deja = false;
    function source() { return etroit.matches ? 'img/formule-premium-tel.webp' : 'img/formule-premium-pc.webp'; }
    function charger() { var s = source(); if (s === charge) return; charge = s; var i = new Image(); i.decoding = 'async'; i.onload = function () { img = i; }; i.src = s; }
    function taille() {
      var r = ecran.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      if (!r.width) return false;
      W = Math.round(r.width * dpr); H = Math.round(r.height * dpr);
      if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
      var fw = Math.max(80, Math.round(r.width / 4)), fh = Math.max(40, Math.round(fw * r.height / r.width));
      if (fw !== FW || fh !== FH) {
        FW = fw; FH = fh; champ = new Float32Array(FW * FH); petit.width = FW; petit.height = FH;
        donnees = pctx.createImageData(FW, FH);
        for (var k = 0; k < FW * FH; k++) { donnees.data[k * 4] = donnees.data[k * 4 + 1] = donnees.data[k * 4 + 2] = 255; }
      }
      return true;
    }
    // une tache : un disque dont le rayon ondule selon l'angle, pour des bords organiques
    function tache(x, y, r, f) {
      var x0 = Math.max(0, Math.floor(x - r * 1.4)), x1 = Math.min(FW - 1, Math.ceil(x + r * 1.4));
      var y0 = Math.max(0, Math.floor(y - r * 1.4)), y1 = Math.min(FH - 1, Math.ceil(y + r * 1.4));
      var p1 = t * 0.0017 + x * 0.07, p2 = t * 0.0023 - y * 0.05;
      for (var j = y0; j <= y1; j++) for (var i = x0; i <= x1; i++) {
        var dx = i - x, dy = j - y, a = Math.atan2(dy, dx);
        var re = r * (1 + 0.24 * Math.sin(3 * a + p1) + 0.12 * Math.sin(5 * a - p2));
        var d2 = (dx * dx + dy * dy) / (re * re);
        if (d2 < 1) { var v = 1 - d2, k = j * FW + i; champ[k] = Math.min(1.7, champ[k] + v * v * f); }
      }
    }
    function trace(e) {
      var r = ecran.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * FW, y = (e.clientY - r.top) / r.height * FH;
      if (px === null) { px = x; py = y; }
      var dx = x - px, dy = y - py, dist = Math.sqrt(dx * dx + dy * dy);
      vit += (dist - vit) * 0.3;
      var rr = FW * 0.075 + Math.min(FW * 0.07, vit * 0.9), n = Math.max(1, Math.ceil(dist / (rr * 0.35)));
      for (var s = 1; s <= n; s++) tache(px + dx * s / n, py + dy * s / n, rr, 0.55);
      px = x; py = y;
    }
    function demarrer() { if (!boucle) { avant = performance.now(); boucle = requestAnimationFrame(image); } }
    function image(now) {
      boucle = 0; var dt = Math.min(64, now - avant); avant = now; t = now;
      var amorti = Math.pow(calme ? 0.9 : 0.976, dt / 16.7), vide = true, d = donnees.data;
      for (var k = 0, n = champ.length; k < n; k++) {
        var v = champ[k]; if (v <= 0) { d[k * 4 + 3] = 0; continue; }
        v = v * amorti - 0.003; if (v < 0) v = 0; champ[k] = v; if (v >= 0.42) vide = false;
        var a = (v - 0.42) * 7; d[k * 4 + 3] = a <= 0 ? 0 : a >= 1 ? 255 : a * 255;
      }
      ctx.clearRect(0, 0, W, H);
      if (img) {
        pctx.putImageData(donnees, 0, 0);
        ctx.globalCompositeOperation = 'source-over'; ctx.imageSmoothingEnabled = true; ctx.drawImage(petit, 0, 0, W, H);
        ctx.globalCompositeOperation = 'source-in'; ctx.drawImage(img, 0, 0, W, H);
        ctx.globalCompositeOperation = 'source-over';
      }
      if (!vide || px !== null) boucle = requestAnimationFrame(image);
      else champ.fill(0);
    }
    // dans le carrousel, seule la formule au centre réagit ; ailleurs (avant / après), toujours
    function actif() { return !vue.hasAttribute('data-vue') || vue.classList.contains('actif'); }
    function vu() { if (!deja) { deja = true; if (astuce) astuce.classList.add('cache'); } }
    ecran.addEventListener('pointerenter', function () { charger(); taille(); });
    ecran.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      if (!actif() || !taille()) return; charger(); trace(e); vu(); demarrer();
    });
    ecran.addEventListener('pointerleave', function () { px = null; });
    // au doigt : une touche ouvre une grande tache qui se referme doucement
    ecran.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' || !actif() || !taille()) return; charger();
      var r = ecran.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * FW, y = (e.clientY - r.top) / r.height * FH;
      tache(x, y, FW * 0.34, 1.6);
      for (var k = 0; k < 5; k++) { var an = Math.random() * 6.283, l = FW * (0.2 + Math.random() * 0.16); tache(x + Math.cos(an) * l, y + Math.sin(an) * l, FW * (0.14 + Math.random() * 0.1), 1.4); }
      vu(); demarrer();
    });
    // l'image Premium se charge quand la section approche
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { charger(); io.disconnect(); } }, { rootMargin: '400px 0px' });
      io.observe(vue);
    } else charger();
    if (etroit.addEventListener) etroit.addEventListener('change', function () { charge = ''; img = null; charger(); });
  }

  formules();
  $$('[data-revelable]').forEach(revelation);   // l'« après » de « Pourquoi un site »

  if (!anime) return;

  // ================================================================ animations (GSAP)
  var ST_ = ST;

  // titres : chaque ligne monte derrière un masque
  function lever(el, opts) {
    var s = new window.SplitText(el, { type: 'lines', mask: 'lines', linesClass: 'ligne' });
    G.set(el, { opacity: 1 });
    return G.from(s.lines, Object.assign({ yPercent: 108, duration: 1.15, ease: 'expo.out', stagger: 0.09 }, opts || {}));
  }
  function titres() {
    $$('[data-titre]').forEach(function (el) {
      if (el.closest('.hero')) return;
      ST_.create({ trigger: el, start: 'top 88%', once: true, onEnter: function () { lever(el); } });
    });
  }

  // l'ouverture : le verre sort de l'ombre, s'allume, et sa lumière révèle les univers ; le titre monte derrière lui
  function ouverture() {
    G.timeline({ defaults: { ease: 'expo.out' } })
      .fromTo('[data-verre-pose]', { y: 46, scale: 0.84 }, { y: 0, scale: 1, duration: 1.9 }, 0)
      .fromTo('.verre-corps, .verre-trait', { opacity: 0 }, { opacity: 1, duration: 1.1, ease: 'power2.out' }, 0)
      .fromTo('[data-halo]', { opacity: 0, scale: 0.3 }, { opacity: 1, scale: 1, duration: 2.3, ease: 'power3.out' }, 0.45)
      .fromTo('[data-faisceaux-pose]', { opacity: 0, rotation: -46, scale: 0.7 }, { opacity: 1, rotation: 0, scale: 1, duration: 2.8, ease: 'power3.out' }, 0.5)
      .fromTo('[data-mur-vue]', { opacity: 0, scale: 1.12 }, { opacity: 1, scale: 1, duration: 2.6, ease: 'power2.out' }, 0.55)
      .fromTo('.tl > span', { yPercent: 112, y: 0 }, { yPercent: 0, y: 0, duration: 1.35, stagger: 0.1 }, 0.75)
      .fromTo('.hero [data-lever]', { opacity: 0, y: 22 }, { opacity: 1, y: 0, duration: 1.1, stagger: 0.1 }, 1.05);

    // au défilement : on avance dans le mur, les rayons tournent, le verre monte plus vite que le titre
    G.timeline({ scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 0.5 }, defaults: { ease: 'none' } })
      .fromTo('[data-univers-pose]', { scale: 1, yPercent: 0 }, { scale: 1.16, yPercent: -5 }, 0)
      .fromTo('[data-faisceaux]', { rotation: 0 }, { rotation: 34 }, 0)
      .fromTo('[data-verre]', { yPercent: 0, scale: 1 }, { yPercent: -22, scale: 1.1 }, 0)
      .fromTo('[data-hero-titre]', { yPercent: 0 }, { yPercent: 10 }, 0)
      .fromTo('[data-hero-texte]', { opacity: 1, y: 0 }, { opacity: 0, y: -50, duration: 0.55 }, 0);

    // la souris déplace le reflet sur le verre, l'incline un peu, et décale le mur en sens inverse (profondeur)
    if (fin.matches) {
      var hero = $('.hero'), verre = $('.verre-devant'), pose = '[data-verre-pose]', vue = $('[data-mur-vue]');
      var o = { duration: 0.9, ease: 'power3.out' };
      var rx = G.quickTo(pose, 'rotationX', o), ry = G.quickTo(pose, 'rotationY', o), mx = G.quickTo(vue, 'x', o), my = G.quickTo(vue, 'y', o);
      hero.addEventListener('pointermove', function (e) {
        var px = e.clientX / innerWidth - 0.5, py = e.clientY / innerHeight - 0.5;
        rx(-py * 7); ry(px * 9); mx(-px * 28); my(-py * 18);
        verre.style.setProperty('--lx', (50 + px * 90) + '%'); verre.style.setProperty('--ly', (30 + py * 70) + '%');
      }, { passive: true });
      hero.addEventListener('pointerleave', function () { rx(0); ry(0); mx(0); my(0); });
    }
  }

  // la méthode : un, deux, trois s'allument tour à tour
  function methode() {
    var et = $$('.etape'); if (!et.length) return;
    ST_.create({
      trigger: '.etapes', start: 'top 78%', end: 'bottom 55%',
      onUpdate: function (s) { var n = Math.ceil(s.progress * et.length + 0.001); et.forEach(function (e, i) { e.classList.toggle('est-allumee', i < n); }); },
      onLeave: function () { et.forEach(function (e) { e.classList.add('est-allumee'); }); }
    });
  }

  // chiffres qui comptent
  function comptes() {
    $$('[data-compte]').forEach(function (el) {
      var fin_ = +el.getAttribute('data-compte'), o = { v: 0 };
      el.textContent = '0';
      var compter = function (duree) { G.fromTo(o, { v: 0 }, { v: fin_, duration: duree, ease: 'power3.out', overwrite: true, onUpdate: function () { el.textContent = Math.round(o.v); } }); };
      ST_.create({ trigger: el, start: 'top 90%', once: true, onEnter: function () { compter(1.6); } });
      // au survol de sa tuile, le chiffre se recompte vite
      var tuile = el.closest('.chiffre');
      if (tuile && fin.matches) tuile.addEventListener('pointerenter', function () { compter(0.9); });
    });
  }

  // la fin : le jour se lève sur le contact, le nom s'éclaire
  function final() {
    G.fromTo('[data-aube-contact]', { opacity: 0.15, scaleY: 0.5 }, { opacity: 0.9, scaleY: 1.15, ease: 'none', scrollTrigger: { trigger: '#contact', start: 'top 70%', end: 'bottom bottom', scrub: 0.6 } });
    G.fromTo('.pied-geant', { color: '#1d1d1f', yPercent: 18 }, { color: '#f5f5f7', yPercent: 0, ease: 'none', scrollTrigger: { trigger: '.pied', start: 'top bottom', end: 'bottom bottom', scrub: 0.5 } });
  }

  function demarrer() { ouverture(); titres(); methode(); comptes(); final(); ST_.refresh(); }
  // Les lignes des titres se découpent une fois la police chargée, sinon les coupures seraient fausses.
  var lance = false, go = function () { if (!lance) { lance = true; demarrer(); } };
  if (document.fonts && document.fonts.ready) { document.fonts.ready.then(go); setTimeout(go, 1500); } else go();
})();
