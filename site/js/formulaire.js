/*
 * Kit DAWN — envoi du formulaire de contact vers la fonction d'envoi (Cloudflare + Brevo).
 * À copier dans js/ du site et charger avec <script src="js/formulaire.js" defer></script>.
 *
 * <form data-dawn-envoi="/api/contact" data-turnstile="CLÉ DU SITE TURNSTILE"
 *       data-secours="contact@exemple.fr" data-merci="Merci, votre message est bien envoyé." novalidate>
 *   … champs nom, email, message (+ ceux qu'on veut) …
 *   <input class="hp" name="_honey" tabindex="-1" autocomplete="off" aria-hidden="true">  (champ piège, caché en CSS)
 *   <div data-turnstile-zone></div>
 *   <button type="submit">Envoyer</button>
 *   <p data-dawn-message role="status"></p>
 * </form>
 *
 * La vérification anti-robot (Turnstile) ne se charge qu'au moment où le visiteur commence à
 * remplir le formulaire : aucun service extérieur n'est contacté avant.
 * Sans data-dawn-envoi (fonction pas encore en ligne), le formulaire propose l'e-mail de secours.
 */
(function () {
  'use strict';
  var forms = document.querySelectorAll('form[data-dawn-envoi]');
  if (!forms.length) return;
  var SCRIPT = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=dawnTurnstilePret';
  var pret = null;

  function chargerTurnstile() {
    if (pret) return pret;
    pret = new Promise(function (ok, ko) {
      window.dawnTurnstilePret = function () { ok(window.turnstile); };
      var s = document.createElement('script');
      s.src = SCRIPT;
      s.async = true;
      s.onerror = function () { pret = null; ko(new Error('turnstile')); };
      document.head.appendChild(s);
    });
    return pret;
  }

  Array.prototype.forEach.call(forms, function (f) {
    var cle = f.getAttribute('data-turnstile');
    var zone = f.querySelector('[data-turnstile-zone]');
    var msg = f.querySelector('[data-dawn-message]');
    var btn = f.querySelector('[type=submit]');
    var secours = f.getAttribute('data-secours') || '';
    var merci = f.getAttribute('data-merci') || 'Merci, votre message est bien envoyé.';
    var incomplet = f.getAttribute('data-incomplet') || 'Merci de remplir les champs obligatoires.';
    var widget = null;
    var jeton = '';
    var attente = [];

    function dire(texte, etat, lien) {
      if (!msg) return;
      msg.classList.remove('ok', 'ko');
      if (etat) msg.classList.add(etat);
      msg.textContent = texte;
      if (lien) {
        var a = document.createElement('a');
        a.href = 'mailto:' + lien;
        a.textContent = lien;
        msg.appendChild(document.createTextNode(' Écrivez-nous à '));
        msg.appendChild(a);
        msg.appendChild(document.createTextNode('.'));
      }
    }

    function preparer() {
      if (!cle || !zone || widget !== null) return;
      chargerTurnstile().then(function (ts) {
        if (widget !== null) return;
        widget = ts.render(zone, {
          sitekey: cle,
          language: 'fr',
          appearance: 'interaction-only',
          callback: function (t) { jeton = t; attente.splice(0).forEach(function (r) { r(t); }); },
          'expired-callback': function () { jeton = ''; },
          'error-callback': function () { jeton = ''; },
        });
      }).catch(function (err) { if (window.console) console.warn('Turnstile :', err); /* signalé à l'envoi */ });
    }

    function obtenirJeton() {
      if (!cle) return Promise.resolve('');
      if (jeton) return Promise.resolve(jeton);
      preparer();
      return new Promise(function (ok, ko) {
        attente.push(ok);
        setTimeout(function () { ko(new Error('La vérification anti-robot n\'a pas abouti.')); }, 20000);
      });
    }

    function remettreAZero() {
      jeton = '';
      if (widget !== null && window.turnstile) window.turnstile.reset(widget);
    }

    f.addEventListener('focusin', preparer);
    f.addEventListener('pointerdown', preparer);

    f.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!f.checkValidity()) { dire(incomplet, 'ko'); f.reportValidity(); return; }
      var adresse = f.getAttribute('data-dawn-envoi');
      if (!adresse) { dire('L\'envoi en ligne n\'est pas encore disponible.', 'ko', secours); return; }
      if (btn) btn.disabled = true;
      dire('Envoi en cours…', '');
      obtenirJeton()
        .then(function (t) {
          var d = {};
          new FormData(f).forEach(function (v, k) { if (typeof v === 'string') d[k] = v; });
          d['cf-turnstile-response'] = t;
          return fetch(adresse, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(d) });
        })
        .then(function (r) {
          return r.json().catch(function () { return {}; }).then(function (j) {
            if (!r.ok || !j.ok) throw new Error(j.erreur || 'L\'envoi n\'a pas fonctionné.');
          });
        })
        .then(function () { f.reset(); dire(merci, 'ok'); })
        .catch(function (err) { dire((err && err.message) || 'L\'envoi n\'a pas fonctionné.', 'ko', secours); })
        .then(function () { remettreAZero(); if (btn) btn.disabled = false; });
    });
  });
})();
