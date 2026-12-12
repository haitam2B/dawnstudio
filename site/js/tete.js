/* Chargé dans <head> : signale que JavaScript tourne et prépare les animations d'entrée avant le premier affichage. */
(function (h) {
  var calme = false;
  try { calme = matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
  h.classList.add('js');
  h.classList.add(calme ? 'calme' : 'entree');
  /* Filet de sécurité : si les animations ne se chargent pas, rien ne doit rester caché. */
  setTimeout(function () { if (!h.classList.contains('pret')) h.classList.remove('entree'); }, 4000);
})(document.documentElement);
