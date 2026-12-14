/* =====================================================================
   karte.js – Digitale Weihnachtskarte AM Consulting & Management
   ===================================================================== */

/* =====================================================================
   TEXTE – alle sichtbaren Texte an einer Stelle (ss statt ß)
   Alle Texte in Sie-Form.
   ===================================================================== */
var TEXTS = {
  /* Marke (wird per CSS in Grossbuchstaben dargestellt) */
  brand:        'AM Consulting & Management',

  /* Intro */
  intro1:       'Pssst … der Samichlaus war da.',
  intro2:       'Er hat Post für Sie dagelassen.',

  /* Umschlag */
  envelopeTo:   'Für Sie',
  hintOpen:     'Tippen Sie auf den Umschlag, um die Karte zu öffnen.',
  hintOpenSub:  'oder wischen Sie nach oben',

  /* Kartenvorderseite */
  frontTitle:   'Frohe Festtage',

  /* Obere Innenseite */
  topTitle:     'Ein ereignisreiches Jahr geht zu Ende',
  topText1:     'Herzlichen Dank für Ihr Vertrauen und die wertvolle Zusammenarbeit.',
  topText2:     'Gemeinsam mit Ihnen durften wir Neues anstossen, Bewährtes weiterentwickeln und Lösungen schaffen, die über den Tag hinaus Bestand haben.',

  /* Sprechblase der Teufelsmütze */

  /* Untere Innenseite */
  quoteIntro:   'Seneca schrieb einst:',
  quote:        '„Es ist nicht wenig Zeit, die wir haben, sondern viel Zeit, die wir nicht nutzen.“',
  bottomText:   'In diesem Sinne freuen wir uns darauf, die Zeit im neuen Jahr gemeinsam mit Ihnen gut zu nutzen, mit Klarheit und frischen Ideen.',
  wishes:       'Wir wünschen Ihnen erholsame Feiertage und ein gesundes, erfolgreiches 2027.',
  signGreeting: 'Herzliche Grüsse',
  signName:     'AM Consulting & Management Team',

  /* Daumenzone unter der offenen Karte */
  playTitle:    'Zum Abschluss des Jahres noch zwei Spiele',
  playSub:      'Ein Denkspiel über gute KI-Prompts und ein Lauf durch die Weihnachtsnacht.',
  playButton:   'Jetzt spielen',
  hintClose:    'Tippen Sie auf die Karte, um sie wieder zu schliessen.',

  /* Footer */
  footerNote:   'Kein Tracking',
  footerSep:    ' · ',
  footerLink:   'am-cm.ch',
  footerImpressum:  'Impressum',
  footerDatenschutz: 'Datenschutz',

  /* Screenreader */
  ariaOpen:     'Weihnachtskarte öffnen',
  ariaClose:    'Weihnachtskarte schliessen'
};

/* =====================================================================
   BILDER DES DESIGNERS
   Dateiname eintragen (Datei in denselben Ordner legen), z. B.
     front: 'karte-vorderseite.png'
   Leer = CSS/SVG-Platzhalter. Fehlt die Datei, bleibt der Platzhalter.
   Logos und Siegel werden direkt in index.html eingesetzt
   (logo-kopf.png, logo-karte.png, logo-baum.png).
   ===================================================================== */
var IMAGES = {
  front:        '',   /* Kartenvorderseite          */
  insideTop:    '',   /* Obere Innenseite           */
  insideBottom: '',   /* Untere Innenseite          */
  sleigh:       ''    /* Samichlaus-Silhouette      */
};

(function () {
  'use strict';

  /* ---------------------------------------------------------------
     Referenzen und Hilfsfunktionen
     --------------------------------------------------------------- */
  var app      = document.getElementById('app');
  var screen   = document.getElementById('screen');
  var stage    = document.getElementById('stage');
  var scene    = document.getElementById('scene');
  var sky      = document.getElementById('sky');
  var playLink = document.getElementById('play-link');

  var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  function cssVar(name) {
    return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  }
  /** CSS-Zeit (s oder ms) in Millisekunden */
  function ms(name) {
    var v = cssVar(name), n = parseFloat(v);
    if (isNaN(n)) return 0;
    return v.indexOf('ms') > -1 ? n : n * 1000;
  }
  function fitCanvas(canvas, ctx) {
    var w = app.clientWidth, h = app.clientHeight;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);      /* DPR max. 2 */
    canvas.width  = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { w: w, h: h };
  }

  /* ---------------------------------------------------------------
     Texte, Bilder, Sterne
     --------------------------------------------------------------- */
  function applyTexts() {
    var nodes = document.querySelectorAll('[data-t]');
    for (var i = 0; i < nodes.length; i++) {
      var key = nodes[i].getAttribute('data-t');
      if (Object.prototype.hasOwnProperty.call(TEXTS, key)) nodes[i].textContent = TEXTS[key];
    }
    scene.setAttribute('aria-label', TEXTS.ariaOpen);
  }

  function applyImages() {
    Object.keys(IMAGES).forEach(function (key) {
      var src = IMAGES[key];
      var slot = document.querySelector('[data-art="' + key + '"]');
      if (!src || !slot) return;
      var img = new Image();
      img.className = 'art__img';
      img.alt = '';
      img.decoding = 'async';
      img.onload = function () {
        slot.appendChild(img);
        slot.classList.add('has-image');
      };
      img.src = src;   /* bei Fehler bleibt einfach der Platzhalter */
    });
  }

  /** Wenige goldene Sterne, leicht funkelnd */
  function makeStars() {
    var count = 16;
    for (var i = 0; i < count; i++) {
      var s = document.createElement('span');
      var size = 1.2 + Math.random() * 1.8;
      s.className = 'star';
      s.style.width = s.style.height = size.toFixed(1) + 'px';
      s.style.left = (4 + Math.random() * 92).toFixed(1) + '%';
      s.style.top = (6 + Math.random() * 50).toFixed(1) + '%';
      s.style.animationDelay = (-Math.random() * 3.6).toFixed(2) + 's';
      s.style.animationDuration = (2.8 + Math.random() * 2.4).toFixed(2) + 's';
      sky.appendChild(s);
    }
  }

  /* ---------------------------------------------------------------
     SCHNEE: gemeinsam mit dem Spiel, siehe schnee.js
     --------------------------------------------------------------- */
  var snow = window.AMSchnee(document.getElementById('snow'), function () {
    return { w: app.clientWidth, h: app.clientHeight };
  });

  /* ---------------------------------------------------------------
     KONFETTI: max. 50 Teilchen, danach Canvas leeren
     --------------------------------------------------------------- */
  var confetti = (function () {
    var canvas = document.getElementById('confetti');
    var ctx = canvas.getContext('2d');
    var size = { w: 0, h: 0 }, parts = [], raf = null;

    function burst() {
      if (reducedMotion.matches || document.hidden) return;
      size = fitCanvas(canvas, ctx);
      var a = app.getBoundingClientRect(), s = scene.getBoundingClientRect();
      var ox = s.left + s.width / 2 - a.left;
      var oy = s.top + s.height * 0.4 - a.top;
      var colors = [cssVar('--gold'), cssVar('--gold-soft'), '#e8dcc6', '#8a6d47'];
      parts = [];
      for (var i = 0; i < 50; i++) {
        var ang = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.3;
        var sp = 3 + Math.random() * 6;
        parts.push({
          x: ox + (Math.random() - 0.5) * 40, y: oy + (Math.random() - 0.5) * 30,
          vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp - 1.5,
          size: 3 + Math.random() * 4, rot: Math.random() * Math.PI,
          vr: (Math.random() - 0.5) * 0.3, life: 1,
          decay: 0.009 + Math.random() * 0.008,
          color: colors[(Math.random() * colors.length) | 0],
          spark: Math.random() < 0.4
        });
      }
      if (!raf) raf = requestAnimationFrame(step);
    }

    function step() {
      ctx.clearRect(0, 0, size.w, size.h);
      for (var i = parts.length - 1; i >= 0; i--) {
        var p = parts[i];
        p.vx *= 0.985;
        p.vy = p.vy * 0.985 + 0.16;
        p.x += p.vx; p.y += p.vy; p.rot += p.vr; p.life -= p.decay;
        if (p.life <= 0) { parts.splice(i, 1); continue; }
        ctx.save();
        ctx.globalAlpha = Math.min(1, p.life * 1.4);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        if (p.spark) {
          var r = p.size * 0.9;
          ctx.beginPath();
          ctx.moveTo(0, -r); ctx.lineTo(r * 0.35, 0); ctx.lineTo(0, r); ctx.lineTo(-r * 0.35, 0);
          ctx.closePath(); ctx.fill();
        } else {
          ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
        }
        ctx.restore();
      }
      if (parts.length) raf = requestAnimationFrame(step);
      else stop();
    }

    function stop() {
      if (raf) cancelAnimationFrame(raf);
      raf = null;
      parts = [];
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
    return { burst: burst, stop: stop };
  })();

  /* ---------------------------------------------------------------
     ZUSTANDSMASCHINE
     intro -> closed -> opening -> open -> closing -> closed
     --------------------------------------------------------------- */
  var state = 'closed';
  var cardTimers = [];
  var introTimers = [];

  function setState(s) {
    state = s;
    screen.setAttribute('data-state', s);
  }
  function clear(list) {
    while (list.length) clearTimeout(list.pop());
  }

  /** Gleiche Rechnung wie die calc()-Verzögerungen in karte.css */
  function timing() {
    var flap = ms('--t-flap'), slide = ms('--t-slide'), move = ms('--t-move'),
        open = ms('--t-open'), pop = ms('--t-pop');
    var d2 = flap * 0.9 + slide + move * 0.8;
    return {
      d2: d2,
      open: open,
      openTotal: Math.max(d2 + open, d2 + open * 0.45 + pop * 1.6) + 50,
      closeTotal: open * 0.6 + move + slide * 0.8 + flap + 50
    };
  }

  function openCard() {
    if (state !== 'closed') return;
    fitOpenScale();   /* Grösse immer frisch messen: Browserleisten können sich seit dem Laden verändert haben */
    var t = timing();
    clear(cardTimers);
    endIntroText();
    setState('opening');
    screen.classList.add('is-open');
    scene.setAttribute('aria-expanded', 'true');
    scene.setAttribute('aria-label', TEXTS.ariaClose);
    cardTimers.push(setTimeout(confetti.burst, t.d2 + t.open * 0.35));
    cardTimers.push(setTimeout(function () {
      setState('open');
      screen.classList.add('is-ready');     /* Spiel-Einladung + Link sichtbar und aktiv */
    }, t.openTotal));
  }

  function closeCard() {
    if (state !== 'open') return;
    clear(cardTimers);
    setState('closing');
    screen.classList.remove('is-ready');
    screen.classList.remove('is-open');
    scene.setAttribute('aria-expanded', 'false');
    scene.setAttribute('aria-label', TEXTS.ariaOpen);
    cardTimers.push(setTimeout(function () { setState('closed'); }, timing().closeTotal));
  }

  function toggleCard() {
    if (state === 'closed') openCard();
    else if (state === 'open') closeCard();
    /* intro / opening / closing: ignorieren */
  }

  /** Sofort geschlossen, ohne Animation (z. B. nach Zurück aus dem Spiel) */
  function resetCard() {
    clear(cardTimers);
    confetti.stop();
    screen.classList.add('no-anim');
    screen.classList.remove('is-open', 'is-ready');
    void screen.offsetWidth;
    screen.classList.remove('no-anim');
    scene.setAttribute('aria-expanded', 'false');
    scene.setAttribute('aria-label', TEXTS.ariaOpen);
    setState('closed');
  }

  /* ---------------------------------------------------------------
     INTRO
     --------------------------------------------------------------- */
  /** Intro bei jedem direkten Aufruf. Ausnahmen: ?intro=0 (Rückweg aus dem Spiel),
      Zurück-Taste des Browsers und "Bewegung reduzieren". */
  function shouldPlayIntro() {
    if (reducedMotion.matches) return false;
    try {
      if (new URLSearchParams(window.location.search).get('intro') === '0') return false;
    } catch (e) { /* alte Browser: weiter */ }
    try {
      var nav = performance.getEntriesByType('navigation')[0];
      if (nav && nav.type === 'back_forward') return false;
    } catch (e) { /* nicht verfügbar: Intro läuft */ }
    return true;
  }

  /** Abstand vom Schlitten (bei 40 % der Flugstrecke) zur Ruheposition des Umschlags */
  function setDropOffset() {
    var a = app.getBoundingClientRect();
    var s = scene.getBoundingClientRect();
    var track = app.querySelector('.sleigh-x').getBoundingClientRect();
    var sleigh = app.querySelector('.sleigh');
    var sw = sleigh.offsetWidth, sh = sleigh.offsetHeight;
    var startX = a.width * (-0.4 + 1.8 * 0.4) - sw * 0.12;   /* Position bei 40 % */
    var startY = (track.top - a.top) + 3 + sh * 0.6;
    var cx = s.left - a.left + s.width / 2;
    var cy = s.top - a.top + s.height / 2;
    scene.style.setProperty('--drop-x', (startX - cx).toFixed(1) + 'px');
    scene.style.setProperty('--drop-y', (startY - cy).toFixed(1) + 'px');
  }

  function startIntro() {
    setDropOffset();
    setState('intro');
    app.classList.add('is-intro');
    screen.classList.add('intro-text-on');

    var tIntro = ms('--t-intro'), tDrop = ms('--t-drop');
    var land = tIntro * 0.4 + tDrop;

    /* Umschlag ist gelandet: jetzt bedienbar */
    introTimers.push(setTimeout(function () { setState('closed'); }, land + 80));
    /* Flug beendet: Intro-Ebene ausblenden */
    introTimers.push(setTimeout(endIntroFlight, Math.max(tIntro, land) + 100));
    /* Zweite Textzeile ist ausgeblendet: Hinweis erscheint */
    introTimers.push(setTimeout(endIntroText, 200 + ms('--t-line1') + ms('--t-line2') + 100));   /* = --d-line2 + --t-line2 */
  }

  function endIntroFlight() {
    app.classList.remove('is-intro');
  }
  function endIntroText() {
    screen.classList.remove('intro-text-on');
  }

  /** Intro sofort beenden (z. B. Rückkehr aus dem Browser-Cache) */
  function skipIntro() {
    if (!app.classList.contains('is-intro') && state !== 'intro') return;
    clear(introTimers);
    if (state !== 'intro') {        /* Umschlag ist schon gelandet: nur Reste ausblenden */
      endIntroFlight();
      endIntroText();
      return;
    }
    app.classList.add('no-anim');
    endIntroFlight();
    endIntroText();
    void app.offsetWidth;
    app.classList.remove('no-anim');
    setState('closed');
  }

  /* ---------------------------------------------------------------
     GESTEN (Pointer Events): Tippen < 10 px, Wischen > 40 px
     --------------------------------------------------------------- */
  var pointer = null;

  stage.addEventListener('pointerdown', function (e) {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    pointer = { id: e.pointerId, x: e.clientX, y: e.clientY, onScene: scene.contains(e.target) };
  });
  stage.addEventListener('pointerup', function (e) {
    if (!pointer || pointer.id !== e.pointerId) return;
    var dx = e.clientX - pointer.x, dy = e.clientY - pointer.y;
    var dist = Math.sqrt(dx * dx + dy * dy);
    var onScene = pointer.onScene;
    pointer = null;
    if (dist < 10) {
      if (onScene) toggleCard();
    } else if (Math.abs(dy) > 40 && Math.abs(dy) > Math.abs(dx)) {
      if (dy < 0) openCard(); else closeCard();
    }
  });
  stage.addEventListener('pointercancel', function () { pointer = null; });

  /* Tastatur: Enter / Leertaste */
  scene.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') {
      e.preventDefault();
      toggleCard();
    }
  });

  /* Gegen Wackeln und Pull-to-Refresh: Wischen sperren, aber NUR wenn die Seite
     ganz auf den Bildschirm passt. Ist sie auf einem sehr kleinen Handy höher als
     der Bildschirm, darf normal gescrollt werden. */
  document.addEventListener('touchmove', function (e) {
    var root = document.scrollingElement || document.documentElement;
    if (root.scrollHeight <= window.innerHeight + 1) e.preventDefault();
  }, { passive: false });

  /* Link zum Spiel nur aktiv, wenn die Karte ganz offen ist */
  playLink.addEventListener('click', function (e) {
    if (state !== 'open') e.preventDefault();
  });

  /* ---------------------------------------------------------------
     GRÖSSE: offene Karte samt Daumenzone immer vollständig sichtbar
     --------------------------------------------------------------- */
  /* ---------------------------------------------------------------
     OFFENE KARTE: so breit wie der Button, so hoch wie Platz ist,
     Schrift so gross wie möglich, ohne dass etwas überläuft.
     --------------------------------------------------------------- */
  var cardSlide = scene.querySelector('.card-slide');
  var cardCenter = scene.querySelector('.card-center');
  var letterTop = scene.querySelector('.letter--top');
  var letterBottom = scene.querySelector('.letter--bottom');

  function padY(el) { var cs = getComputedStyle(el); return parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom); }
  function span(el) {
    var kids = el.children; if (!kids.length) return 0;
    var first = kids[0], last = kids[kids.length - 1];
    var mt = parseFloat(getComputedStyle(first).marginTop) || 0;
    return last.offsetTop + last.offsetHeight - first.offsetTop + mt;
  }
  function textFits() {
    if (letterTop.scrollWidth > letterTop.clientWidth + 1 || letterBottom.scrollWidth > letterBottom.clientWidth + 1) return false;
    // beide Seiten: ganzer Inhalt (oben inkl. Mütze und Sprechblase) innerhalb der Seite
    return span(letterTop) <= letterTop.clientHeight - padY(letterTop) + 0.5 &&
           span(letterBottom) <= letterBottom.clientHeight - padY(letterBottom) + 0.5;
  }

  function fitOpenScale() {
    var w = Math.round(stage.clientWidth);                 /* = Breite des Buttons */
    var gap = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--card-gap')) || 18;
    var hAvail = (stage.clientHeight - 2 * gap) / 2;       /* je Kartenhälfte; oben und unten gleicher Abstand */
    var h = Math.round(Math.min(hAvail, w * 0.74));        /* nie höher als das Kartenformat */
    if (w < 50 || h < 50) return;
    var k = (scene.offsetWidth * 0.9) / w;                 /* Verkleinerung im Umschlag */

    var instant = state !== 'opening' && state !== 'closing';
    if (instant) cardCenter.style.transition = 'none';
    var root = document.documentElement.style;
    root.setProperty('--open-w', w + 'px');
    root.setProperty('--open-h', h + 'px');
    root.setProperty('--open-k', k.toFixed(4));

    /* grösste Schrift, die passt (Halbierungssuche) */
    var lo = 8, hi = 22;
    for (var i = 0; i < 9; i++) {
      var mid = (lo + hi) / 2;
      root.setProperty('--open-fs', mid.toFixed(2) + 'px');
      if (textFits()) lo = mid; else hi = mid;
    }
    root.setProperty('--open-fs', (Math.floor(lo * 4) / 4).toFixed(2) + 'px');

    if (instant) { void cardCenter.offsetWidth; cardCenter.style.transition = ''; }
  }

  var lastW = 0, lastH = 0, resizeTimer = null;
  function onResize() {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () {
      var w = app.clientWidth, h = app.clientHeight;
      if (w === lastW && h === lastH) return;   /* nichts geändert: kein Neuaufbau */
      lastW = w; lastH = h;
      fitOpenScale();
      snow.init();
      if (!document.hidden) snow.start();
    }, 150);
  }
  window.addEventListener('resize', onResize);
  window.addEventListener('orientationchange', onResize);
  /* iPhone: Ein- und Ausfahren der Browserleisten meldet nicht jeder Browser als "resize".
     Darum zusätzlich das sichtbare Fenster und die Bühne selbst beobachten. */
  if (window.visualViewport) window.visualViewport.addEventListener('resize', onResize);
  if (window.ResizeObserver) new ResizeObserver(function () { fitOpenScale(); }).observe(stage);

  document.addEventListener('visibilitychange', function () {
    if (document.hidden) { snow.stop(); confetti.stop(); }
    else snow.start();
  });

  /* Zurück aus dem Spiel (Seite aus dem Browser-Cache): sauberer Zustand */
  window.addEventListener('pageshow', function (e) {
    if (!e.persisted) return;
    if (app.classList.contains('is-intro') || state === 'intro') skipIntro();
    if (state === 'opening' || state === 'closing') resetCard();
    snow.start();
  });

  var onMotionChange = function () { snow.stop(); snow.init(); snow.start(); };
  if (reducedMotion.addEventListener) reducedMotion.addEventListener('change', onMotionChange);
  else if (reducedMotion.addListener) reducedMotion.addListener(onMotionChange);

  /* ---------------------------------------------------------------
     START
     --------------------------------------------------------------- */
  applyTexts();
  applyImages();
  makeStars();
  lastW = app.clientWidth; lastH = app.clientHeight;
  fitOpenScale();
  snow.init();
  snow.start();
  if (shouldPlayIntro()) startIntro();
  else setState('closed');
  /* Ab jetzt darf der Umschlag sichtbar sein (siehe .vor-start in karte.css) */
  app.classList.remove('vor-start');
})();
