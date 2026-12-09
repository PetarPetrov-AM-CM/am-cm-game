/* =====================================================================
   drehen.js – Hinweis im Querformat (gemeinsam für alle Seiten)
   Karte und Spiele sind fürs Hochformat gemacht. Dreht jemand das Handy
   quer, erscheint ein ruhiger Hinweis über allem (Aussehen in farben.css).
   ===================================================================== */
(function () {
  'use strict';

  var TEXTS = {
    title: 'Bitte drehen Sie Ihr Handy',
    text: 'Die Weihnachtskarte und die Spiele sind fürs Hochformat gemacht.'
  };

  function add() {
    if (document.querySelector('.rotate-hint')) return;
    var box = document.createElement('div');
    box.className = 'rotate-hint';
    box.innerHTML =
      '<svg class="rotate-hint__icon" viewBox="0 0 64 64" aria-hidden="true">' +
        '<rect x="22" y="8" width="20" height="36" rx="4" fill="none" stroke="currentColor" stroke-width="2.4"/>' +
        '<circle cx="32" cy="39" r="1.6" fill="currentColor"/>' +
        '<path d="M12 46 a20 20 0 0 0 20 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>' +
        '<path d="M28 55 l4 3 -3.5 3.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>' +
      '</svg>';
    var t = document.createElement('p');
    t.className = 'rotate-hint__title';
    t.textContent = TEXTS.title;
    var p = document.createElement('p');
    p.className = 'rotate-hint__text';
    p.textContent = TEXTS.text;
    box.appendChild(t);
    box.appendChild(p);
    document.body.appendChild(box);
  }

  /* Liegt das GERÄT quer? Gefragt wird die Lage des Bildschirms, nicht die
     Fenstergrösse: Eine offene Tastatur (Android) macht das Fenster flach,
     das Handy ist aber hochkant. Nur auf Touch-Geräten (Handys/Tablets). */
  var touch = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
  function isQuer() {
    if (!touch) return false;
    var o = screen.orientation && screen.orientation.type;
    var quer;
    if (o) quer = o.indexOf('landscape') === 0;
    else if (typeof window.orientation === 'number') quer = Math.abs(window.orientation) === 90;
    else return false;
    // Nur kleine Bildschirme (Handys); Tablets quer sind ok
    var kurz = Math.min(screen.width, screen.height);
    // und das Fenster muss auch breiter als hoch sein (beide Angaben müssen passen)
    return quer && kurz <= 500 && window.innerWidth > window.innerHeight;
  }
  function check() {
    document.documentElement.classList.toggle('is-quer', isQuer());
  }
  check();
  if (screen.orientation && screen.orientation.addEventListener) screen.orientation.addEventListener('change', check);
  window.addEventListener('orientationchange', function () { setTimeout(check, 50); check(); });
  window.addEventListener('resize', check);

  if (document.body) add();
  else document.addEventListener('DOMContentLoaded', add);
})();
