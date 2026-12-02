/* =====================================================================
   schnee.js – gemeinsamer Schnee für Karte UND Spiel
   Sechsarmige Kristalle in 3 Formen, vorab gezeichnet, langsame Drehung,
   Tiefenwirkung (nahe Flocken grösser, heller, schneller).
   Max. 40 Flocken, weniger auf kleinen Bildschirmen und schwachen Geräten.
   Verwendung:
     var snow = AMSchnee(canvas, function () { return { w: 390, h: 844 }; });
     snow.init(); snow.start();   // snow.stop() pausiert
   ===================================================================== */
(function () {
  'use strict';

  var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  function makeSprite(variant, color) {
    var S = 64, R = 27;
    var c = document.createElement('canvas');
    c.width = c.height = S;
    var g = c.getContext('2d');
    g.translate(S / 2, S / 2);
    g.strokeStyle = color;
    g.lineCap = 'round';
    g.shadowColor = color;
    g.shadowBlur = 3;
    var branches = [
      [[0.42, 0.30, 0.95], [0.70, 0.20, 0.95]],
      [[0.35, 0.22, 0.80], [0.58, 0.26, 0.80], [0.80, 0.14, 0.80]],
      [[0.55, 0.36, 1.05]]
    ][variant];
    for (var a = 0; a < 6; a++) {
      g.save();
      g.rotate((Math.PI / 3) * a);
      g.lineWidth = 3;
      g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -R); g.stroke();
      g.lineWidth = 2.2;
      for (var b = 0; b < branches.length; b++) {
        var pos = -R * branches[b][0], len = R * branches[b][1], ang = branches[b][2];
        g.beginPath();
        g.moveTo(-Math.sin(ang) * len, pos - Math.cos(ang) * len);
        g.lineTo(0, pos);
        g.lineTo(Math.sin(ang) * len, pos - Math.cos(ang) * len);
        g.stroke();
      }
      g.restore();
    }
    g.lineWidth = 2;
    g.beginPath();
    for (var k = 0; k < 6; k++) {
      var t = (Math.PI / 3) * k + Math.PI / 6;
      g[k ? 'lineTo' : 'moveTo'](Math.cos(t) * 5, Math.sin(t) * 5);
    }
    g.closePath();
    g.stroke();
    return c;
  }

  /**
   * @param {HTMLCanvasElement} canvas  Zeichenfläche
   * @param {Function} getSize          liefert { w, h } in CSS-Pixeln
   */
  window.AMSchnee = function (canvas, getSize) {
    var ctx = canvas.getContext('2d');
    var size = { w: 0, h: 0 }, flakes = [], sprites = [], raf = null;

    function fit() {
      var s = getSize();
      var dpr = Math.min(window.devicePixelRatio || 1, 2);      /* DPR max. 2 */
      canvas.width  = Math.round(s.w * dpr);
      canvas.height = Math.round(s.h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      size = s;
    }

    function makeFlake(anywhere) {
      var depth = Math.random();                 /* 0 = fern, 1 = nah */
      var s = 5 + depth * 12;
      return {
        x: Math.random() * size.w,
        y: anywhere ? Math.random() * size.h : -s,
        size: s,
        speed: 0.25 + depth * 0.75,
        phase: Math.random() * Math.PI * 2,
        sway: 0.2 + Math.random() * 0.35,
        rot: Math.random() * Math.PI,
        vr: (Math.random() - 0.5) * 0.02,
        alpha: 0.18 + depth * 0.37,              /* dezent: stört den Text nie */
        sprite: sprites[(Math.random() * 3) | 0]
      };
    }

    function flakeCount() {
      var n = Math.round((size.w * size.h) / 10000);
      var weak = (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4) ||
                 (navigator.deviceMemory && navigator.deviceMemory <= 2);
      if (weak) n = Math.round(n * 0.6);
      return Math.max(10, Math.min(40, n));
    }

    function init() {
      fit();
      var color = getComputedStyle(document.documentElement).getPropertyValue('--text').trim() || '#F7F7F7';
      sprites = [makeSprite(0, color), makeSprite(1, color), makeSprite(2, color)];
      flakes = [];
      for (var i = 0, n = flakeCount(); i < n; i++) flakes.push(makeFlake(true));
      draw();
    }

    function draw() {
      ctx.clearRect(0, 0, size.w, size.h);
      for (var i = 0; i < flakes.length; i++) {
        var f = flakes[i];
        ctx.save();
        ctx.globalAlpha = f.alpha;
        ctx.translate(f.x, f.y);
        ctx.rotate(f.rot);
        ctx.drawImage(f.sprite, -f.size / 2, -f.size / 2, f.size, f.size);
        ctx.restore();
      }
    }

    function step() {
      for (var i = 0; i < flakes.length; i++) {
        var f = flakes[i];
        f.y += f.speed;
        f.phase += 0.012;
        f.x += Math.sin(f.phase) * f.sway;
        f.rot += f.vr;
        if (f.y > size.h + f.size) flakes[i] = makeFlake(false);
        if (f.x < -f.size) f.x = size.w + f.size;
        if (f.x > size.w + f.size) f.x = -f.size;
      }
      draw();
      raf = requestAnimationFrame(step);
    }

    function start() {
      if (raf) return;
      if (reducedMotion.matches) { draw(); return; }   /* statischer Schnee */
      raf = requestAnimationFrame(step);
    }
    function stop() {
      if (raf) cancelAnimationFrame(raf);
      raf = null;
    }

    return { init: init, start: start, stop: stop };
  };
})();
