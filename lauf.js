/* =====================================================================
   lauf.js – Ideen-Sprint: 3D-Runner für das Handy (wie Subway Surfers)
   Der Samichlaus läuft in den Bildschirm hinein, wechselt zwischen
   drei Spuren, springt über Bürokratie und Deadlines und sammelt Ideen,
   Prozesse, Wachstum und Nachhaltigkeit.
   Oben: Texte und Einstellungen (nur hier editieren). Unten: Spiellogik.
   ===================================================================== */

/* ---------- TEXTE (Sie-Form, ss statt ß) ---------- */
const TEXTS = {
  eyebrow: "Bereit für 2027?",
  titleA: "Ideen-",
  titleB: "Sprint",
  intro: "Der Samichlaus hat noch einen Auftrag: Sammeln Sie unterwegs alles, was ein gutes neues Jahr braucht.",
  howto: "Wischen Sie nach links oder rechts, um die Spur zu wechseln. Tippen oder wischen Sie nach oben, um zu springen.",
  start: "Los geht's",
  points: "Punkte",
  lives: "Leben",
  hintSwipe: "← wischen →   ·   tippen = springen",
  pauseTitle: "Pause",
  resume: "Weiter",
  overEyebrow: "Feierabend",
  newBest: "Neuer Bestwert!",
  bestLabel: "Ihr Bestwert",
  again: "Nochmal spielen",
  back: "Zur Spielauswahl",
  jumpOver: "überspringen",
  dodge: "ausweichen",
  groupGood: "Einsammeln",
  groupBad: "Nicht berühren",
  canvasLabel: "Spielfeld: Der Samichlaus läuft auf drei Spuren in die Tiefe."
};

/* ---------- SAMMELOBJEKTE (weight = wie oft sie vorkommen) ---------- */
const ITEMS = {
  idee:     { label: "Idee",           plural: "Ideen",      points: 10, weight: 40 },
  prozess:  { label: "Prozess",        plural: "Prozesse",   points: 10, weight: 30 },
  wachstum: { label: "Wachstum",       plural: "Wachstum",   points: 20, weight: 22 },
  baum:     { label: "Nachhaltigkeit", plural: "Nachhaltig", points: 50, weight: 8 }
};

/* ---------- HINDERNISSE (h = Höhe in Metern; tall = nur ausweichen) ---------- */
const OBSTACLES = {
  akten:    { label: "Bürokratie",   hit: "Bürokratie!",  h: 0.9, w: 1.3, tall: false },
  deadline: { label: "Deadline",     hit: "Deadline!",    h: 0.95, w: 1.0, tall: false },
  schrank:  { label: "Aktenschrank", hit: "Aktenschrank!", h: 2.4, w: 1.5, tall: true }
};

/* ---------- TITEL NACH PUNKTEN ---------- */
const RANKS = [
  { min: 1500, title: "Ideen-Meister", comment: "Mit so viel Schwung startet 2027 garantiert gut." },
  { min: 600,  title: "Ideen-Profi",   comment: "Starke Runde. Der Samichlaus ist beeindruckt." },
  { min: 0,    title: "Ideen-Sammler", comment: "Jede gute Idee zählt. Noch eine Runde?" }
];

/* ---------- EINSTELLUNGEN (Spielgefühl) ---------- */
const SET = {
  horizon: 0.30,        // Horizont (Anteil der Spielfeldhöhe)
  base: 0.80,           // Füsse des Samichlaus (Anteil der Höhe)
  laneWidth: 0.27,      // Spurabstand vorne (Anteil der Breite)
  depth: 8,             // Perspektive: kleiner = stärker
  spawnZ: 46,           // Entfernung, in der neue Dinge erscheinen (Meter)
  speedStart: 14,       // Meter pro Sekunde
  speedGain: 0.22,      // Tempo-Zuwachs pro Sekunde
  speedMax: 32,
  gravity: 28,
  jumpV: 9.5,           // Sprung: ca. 1,6 m hoch, ca. 0,7 s
  laneTime: 0.14,       // Sekunden für einen Spurwechsel
  lives: 3,
  invuln: 1.4,
  metersPerPoint: 4     // so viele Meter = 1 Punkt
};

const BEST_KEY = "amcm-ideen-sprint-best";

/* =====================================================================
   SPIELLOGIK
   ===================================================================== */
(() => {
  "use strict";
  const $ = s => document.querySelector(s);
  const app = $("#app"), stage = $("#stage"), canvas = $("#game"), ctx = canvas.getContext("2d");
  const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  const C = {
    gold: css("--gold") || "#B08F64", goldSoft: css("--gold-soft") || "#d9c3a0",
    text: css("--text") || "#F7F7F7", muted: css("--muted") || "#a9b2c6", bad: css("--bad") || "#d0505e",
    card: css("--card") || "#18264a", cardHi: css("--card-hi") || "#1e2e57", bg: css("--bg") || "#131F39",
    navyHi: css("--navy-hi") || "#7f92bd", paper: css("--paper") || "#f4eee2",
    goldDark: "#8a6d47", serif: css("--serif") || "Georgia, serif", sans: css("--sans") || "sans-serif"
  };

  const treeImg = new Image();
  treeImg.src = "logo-baum.png";

  document.querySelectorAll("[data-t]").forEach(el => { el.textContent = TEXTS[el.dataset.t] || ""; });
  canvas.setAttribute("aria-label", TEXTS.canvasLabel);

  /* ---------- Bestwert (nur auf diesem Gerät) ---------- */
  let memBest = 0;
  const readBest = () => { try { return +localStorage.getItem(BEST_KEY) || 0; } catch (e) { return memBest; } };
  const writeBest = v => { memBest = v; try { localStorage.setItem(BEST_KEY, String(v)); } catch (e) {} };

  /* ---------- Zeichenfläche und Perspektive ---------- */
  let W = 0, H = 0, dpr = 1, horizonY = 0, baseY = 0, laneW = 0, U = 50;
  function fit() {
    W = stage.clientWidth; H = stage.clientHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    horizonY = H * SET.horizon; baseY = H * SET.base;
    laneW = W * SET.laneWidth;
    U = laneW / 2;                       // Pixel pro Meter vorne (eine Spur = 2 m)
  }
  const S = z => SET.depth / (SET.depth + Math.max(z, -SET.depth * 0.8));   // Massstab in Tiefe z
  const sy = z => horizonY + (baseY - horizonY) * S(z);                     // Bodenhöhe auf dem Bildschirm
  const sx = (lane, z) => W / 2 + lane * laneW * S(z);                      // Spur auf dem Bildschirm

  /* ---------- Zustand ---------- */
  let state = "ready";            // ready | playing | paused | dying | over
  let speed = SET.speedStart, dist = 0, score = 0, scoreAcc = 0, lives = SET.lives;
  let time = 0, invuln = 0, shake = 0, dieTimer = 0, hintTimer = 0, nextRow = 0;
  const counts = { idee: 0, prozess: 0, wachstum: 0, baum: 0 };
  const santa = { lane: 0, x: 0, h: 0, vh: 0, phase: 0, tilt: 0 };
  let objects = [], particles = [], popups = [];

  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = arr => arr[Math.floor(Math.random() * arr.length)];
  function pickItem() {
    const total = Object.values(ITEMS).reduce((s, i) => s + i.weight, 0);
    let r = Math.random() * total;
    for (const [k, v] of Object.entries(ITEMS)) { r -= v.weight; if (r <= 0) return k; }
    return "idee";
  }
  function roundRect(g, x, y, w, h, r) {
    g.beginPath();
    g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
  }

  /* =====================================================================
     ZEICHNEN: Sammelobjekte (Mitte 0,0; ca. 30 Einheiten gross)
     ===================================================================== */
  function drawItemShape(g, type) {
    g.save();
    // Dunkle Münze mit Goldrand: hebt jedes Symbol klar vom hellen Schnee ab
    g.fillStyle = "rgba(176,143,100,.30)"; g.beginPath(); g.arc(0, 0, 20, 0, Math.PI * 2); g.fill();
    g.fillStyle = C.bg; g.beginPath(); g.arc(0, 0, 17, 0, Math.PI * 2); g.fill();
    g.strokeStyle = C.gold; g.lineWidth = 2; g.stroke();
    if (type === "idee") {
      g.strokeStyle = C.goldSoft; g.lineWidth = 1.6; g.lineCap = "round";
      for (let i = 0; i < 7; i++) {
        const a = -Math.PI / 2 + (i - 3) * 0.42;
        g.beginPath(); g.moveTo(Math.cos(a) * 10.5, -2 + Math.sin(a) * 10.5); g.lineTo(Math.cos(a) * 13.5, -2 + Math.sin(a) * 13.5); g.stroke();
      }
      g.fillStyle = "#f3e3c3"; g.beginPath(); g.arc(0, -3, 8.5, 0, Math.PI * 2); g.fill();
      g.fillStyle = "rgba(255,255,255,.85)"; g.beginPath(); g.arc(-3, -6, 2.4, 0, Math.PI * 2); g.fill();
      g.fillStyle = C.gold; roundRect(g, -4.5, 4, 9, 7, 2); g.fill();
      g.strokeStyle = C.goldDark; g.lineWidth = 1; g.beginPath(); g.moveTo(-4, 7); g.lineTo(4, 7); g.stroke();
    } else if (type === "prozess") {
      g.fillStyle = C.gold; g.beginPath();
      const teeth = 8;
      for (let i = 0; i < teeth * 2; i++) {
        const a = (i / (teeth * 2)) * Math.PI * 2, r = i % 2 ? 9.5 : 12.5, a2 = a + Math.PI / (teeth * 2);
        g.lineTo(Math.cos(a) * r, Math.sin(a) * r); g.lineTo(Math.cos(a2) * r, Math.sin(a2) * r);
      }
      g.closePath(); g.fill();
      g.fillStyle = C.bg; g.beginPath(); g.arc(0, 0, 4, 0, Math.PI * 2); g.fill();
    } else if (type === "wachstum") {
      g.fillStyle = C.goldSoft;
      roundRect(g, -11, 2, 5, 9, 1.5); g.fill(); roundRect(g, -3.5, -3, 5, 14, 1.5); g.fill(); roundRect(g, 4, -8, 5, 19, 1.5); g.fill();
      g.strokeStyle = C.gold; g.lineWidth = 2.2; g.lineCap = "round"; g.lineJoin = "round";
      g.beginPath(); g.moveTo(-12, -1); g.lineTo(-3, -8); g.lineTo(2, -5); g.lineTo(11, -13); g.stroke();
      g.beginPath(); g.moveTo(5, -13.5); g.lineTo(11.5, -13.5); g.lineTo(11.5, -7); g.stroke();
    } else if (type === "baum") {
      g.fillStyle = C.paper; g.beginPath(); g.arc(0, 0, 13.5, 0, Math.PI * 2); g.fill();
      g.strokeStyle = C.gold; g.lineWidth = 1.6; g.stroke();
      if (treeImg.complete && treeImg.naturalWidth) g.drawImage(treeImg, -9.5, -10, 19, 19.8);
      else { g.fillStyle = C.goldDark; g.beginPath(); g.arc(0, -3, 7, 0, Math.PI * 2); g.fill(); g.fillRect(-1.5, 0, 3, 9); }
    }
    g.restore();
  }

  /* Hindernisse von vorne; Ursprung = Mitte unten; Breite bw, Höhe bh in Pixeln */
  function drawObstacleShape(g, type, bw, bh) {
    g.save();
    if (type === "akten") {                        // Aktenstapel
      const layers = 7, lh = bh / layers;
      for (let l = 0; l < layers; l++) {
        const off = ((l * 7) % 5 - 2) * bw * 0.02;
        g.fillStyle = l % 2 ? "#d9d2c3" : C.paper;
        roundRect(g, -bw / 2 + off, -(l + 1) * lh, bw, lh * 0.88, Math.min(3, lh * 0.3)); g.fill();
        g.fillStyle = "rgba(19,31,57,.22)"; g.fillRect(-bw / 2 + off + bw * 0.12, -(l + 1) * lh + lh * 0.4, bw * 0.5, Math.max(1, lh * 0.12));
      }
      g.fillStyle = C.bad; roundRect(g, -bw * 0.2, -bh - lh * 0.6, bw * 0.4, lh * 0.6, 2); g.fill();
    } else if (type === "deadline") {              // Wecker
      const r = Math.min(bw, bh) * 0.42;
      g.translate(0, -bh * 0.52);
      g.fillStyle = C.bad;
      g.beginPath(); g.arc(-r * 0.62, -r * 0.88, r * 0.34, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.arc(r * 0.62, -r * 0.88, r * 0.34, 0, Math.PI * 2); g.fill();
      g.strokeStyle = C.bad; g.lineWidth = Math.max(2, r * 0.18); g.lineCap = "round";
      g.beginPath(); g.moveTo(-r * 0.6, r * 0.8); g.lineTo(-r * 0.8, bh * 0.5); g.moveTo(r * 0.6, r * 0.8); g.lineTo(r * 0.8, bh * 0.5); g.stroke();
      g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.fill();
      g.fillStyle = C.paper; g.beginPath(); g.arc(0, 0, r * 0.74, 0, Math.PI * 2); g.fill();
      g.strokeStyle = C.bg; g.lineWidth = Math.max(1.5, r * 0.12);
      g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -r * 0.55); g.moveTo(0, 0); g.lineTo(r * 0.38, r * 0.2); g.stroke();
    } else if (type === "schrank") {               // Aktenschrank
      g.fillStyle = C.navyHi;
      roundRect(g, -bw / 2, -bh, bw, bh, Math.max(2, bw * 0.05)); g.fill();
      g.fillStyle = "rgba(19,31,57,.35)"; g.fillRect(-bw / 2, -bh, bw * 0.08, bh);
      const drawers = 4, dh = bh / drawers;
      for (let d = 0; d < drawers; d++) {
        const y = -bh + d * dh;
        g.fillStyle = "#93a3c7"; roundRect(g, -bw * 0.4, y + dh * 0.12, bw * 0.8, dh * 0.76, Math.max(1.5, bw * 0.03)); g.fill();
        g.fillStyle = C.bg; roundRect(g, -bw * 0.14, y + dh * 0.42, bw * 0.28, dh * 0.12, 2); g.fill();
        g.fillStyle = C.paper; g.fillRect(-bw * 0.3, y + dh * 0.22, bw * 0.22, dh * 0.14);
      }
      g.fillStyle = C.bad; roundRect(g, -bw * 0.32, -bh * 0.72, bw * 0.64, bh * 0.1, 3); g.fill();
    }
    g.restore();
  }

  /* Samichlaus von hinten; Ursprung = Füsse; k = Massstab (Pixel pro Meter / 50) */
  function drawSanta(x, y, k, t, inAir, tilt) {
    ctx.save();
    ctx.translate(x, y); ctx.rotate(tilt); ctx.scale(k, k);
    const sw = inAir ? 0 : Math.sin(t);
    const bob = inAir ? 0 : -Math.abs(sw) * 3;
    // Beine
    const leg = (side, lift) => {
      ctx.fillStyle = C.goldDark;
      roundRect(ctx, side * 9 - 6, -30 + bob - lift, 12, 28, 5); ctx.fill();
      ctx.fillStyle = C.bg;
      roundRect(ctx, side * 9 - 8, -6 + bob - lift, 16, 8, 3); ctx.fill();
    };
    leg(-1, inAir ? 10 : Math.max(0, sw) * 10);
    leg(1, inAir ? 4 : Math.max(0, -sw) * 10);
    // Körper (Mantel)
    ctx.fillStyle = C.gold;
    ctx.beginPath();
    ctx.moveTo(-22, -28 + bob); ctx.quadraticCurveTo(-26, -70 + bob, -6, -78 + bob);
    ctx.lineTo(6, -78 + bob); ctx.quadraticCurveTo(26, -70 + bob, 22, -28 + bob); ctx.closePath(); ctx.fill();
    ctx.fillStyle = C.text; roundRect(ctx, -23, -33 + bob, 46, 7, 3.5); ctx.fill();       // Pelzsaum
    // Arme schwingen
    ctx.strokeStyle = C.gold; ctx.lineWidth = 10; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(-20, -66 + bob); ctx.lineTo(-30, -46 + bob + sw * 6 - (inAir ? 16 : 0)); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(20, -66 + bob); ctx.lineTo(30, -46 + bob - sw * 6 - (inAir ? 16 : 0)); ctx.stroke();
    ctx.fillStyle = C.text;
    ctx.beginPath(); ctx.arc(-30, -46 + bob + sw * 6 - (inAir ? 16 : 0), 5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(30, -46 + bob - sw * 6 - (inAir ? 16 : 0), 5, 0, Math.PI * 2); ctx.fill();
    // Geschenkesack auf dem Rücken
    ctx.fillStyle = C.goldDark;
    ctx.beginPath(); ctx.ellipse(0, -64 + bob, 17, 19, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = C.gold; roundRect(ctx, -5, -86 + bob, 10, 7, 3); ctx.fill();
    ctx.strokeStyle = "rgba(19,31,57,.25)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-8, -76 + bob); ctx.quadraticCurveTo(0, -60 + bob, -6, -50 + bob); ctx.stroke();
    // Kopf von hinten mit Mütze
    ctx.fillStyle = C.goldSoft; ctx.beginPath(); ctx.arc(0, -90 + bob, 10, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = C.gold;
    ctx.beginPath(); ctx.moveTo(-11, -94 + bob); ctx.quadraticCurveTo(0, -122 + bob, 16, -110 + bob); ctx.lineTo(11, -94 + bob); ctx.closePath(); ctx.fill();
    ctx.fillStyle = C.text;
    roundRect(ctx, -12, -97 + bob, 24, 6, 3); ctx.fill();
    ctx.beginPath(); ctx.arc(17, -110 + bob, 4, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  /* ---------- Szenerie ---------- */
  function drawScene() {
    // Mondsichel
    ctx.save();
    ctx.fillStyle = C.goldSoft; ctx.globalAlpha = .8;
    ctx.beginPath(); ctx.arc(W * 0.8, horizonY * 0.38, 20, 0, Math.PI * 2); ctx.fill();
    ctx.globalCompositeOperation = "destination-out";
    ctx.beginPath(); ctx.arc(W * 0.8 + 9, horizonY * 0.38 - 6, 18, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    // Hügel am Horizont
    ctx.fillStyle = C.card;
    ctx.beginPath(); ctx.moveTo(0, horizonY + 2);
    for (let x = 0; x <= W + 8; x += 8) ctx.lineTo(x, horizonY - 18 - 12 * Math.sin(x / 70 + 1) - 7 * Math.sin(x / 23));
    ctx.lineTo(W, horizonY + 2); ctx.closePath(); ctx.fill();

    // Schneefeld
    const grd = ctx.createLinearGradient(0, horizonY, 0, H);
    grd.addColorStop(0, "#9e9a93"); grd.addColorStop(0.25, "#d6d0c4"); grd.addColorStop(1, "#ece7dd");
    ctx.fillStyle = grd; ctx.fillRect(0, horizonY, W, H - horizonY);

    // Strasse mit drei Spuren
    const zNear = -2.5, zFar = 200;
    const edge = 1.6;
    ctx.fillStyle = "rgba(19,31,57,.10)";
    ctx.beginPath();
    ctx.moveTo(sx(-edge, zFar), sy(zFar)); ctx.lineTo(sx(edge, zFar), sy(zFar));
    ctx.lineTo(sx(edge, zNear), sy(zNear)); ctx.lineTo(sx(-edge, zNear), sy(zNear)); ctx.closePath(); ctx.fill();
    // Randlinien
    ctx.strokeStyle = "rgba(176,143,100,.55)"; ctx.lineWidth = 2;
    [-edge, edge].forEach(l => { ctx.beginPath(); ctx.moveTo(sx(l, zFar), sy(zFar)); ctx.lineTo(sx(l, zNear), sy(zNear)); ctx.stroke(); });
    // Gestrichelte Spurlinien, die sich bewegen
    const dash = 3, gap = 3, period = dash + gap, off = dist % period;
    ctx.fillStyle = "rgba(176,143,100,.55)";
    [-0.5, 0.5].forEach(l => {
      for (let z = -off + SET.spawnZ; z > zNear; z -= period) {
        const z2 = Math.max(zNear, z - dash);
        const w1 = 2.2 * S(z), w2 = 2.2 * S(z2);
        ctx.beginPath();
        ctx.moveTo(sx(l, z) - w1, sy(z)); ctx.lineTo(sx(l, z) + w1, sy(z));
        ctx.lineTo(sx(l, z2) + w2, sy(z2)); ctx.lineTo(sx(l, z2) - w2, sy(z2)); ctx.closePath(); ctx.fill();
      }
    });

    // Häuser und Tannen am Strassenrand (von hinten nach vorne)
    const step = 7, so = dist % step;
    for (let z = SET.spawnZ + step - so; z > -3; z -= step) {
      const idx = Math.round((dist + z) / step);
      [-1, 1].forEach(side => {
        const tree = (idx + (side > 0 ? 1 : 0)) % 3 === 0;
        const lane = side * (tree ? 2.25 : 2.7);
        const k = S(z), x = sx(lane, z), y = sy(z);
        const fade = Math.min(1, (SET.spawnZ + 5 - z) / 10);
        ctx.globalAlpha = Math.max(0, fade);
        if (tree) {
          const th = 2.6 * U * k, tw = 1.4 * U * k;
          ctx.fillStyle = "#2c4270";
          ctx.beginPath(); ctx.moveTo(x, y - th); ctx.lineTo(x + tw * 0.4, y - th * 0.55); ctx.lineTo(x - tw * 0.4, y - th * 0.55); ctx.closePath(); ctx.fill();
          ctx.beginPath(); ctx.moveTo(x, y - th * 0.75); ctx.lineTo(x + tw / 2, y - th * 0.15); ctx.lineTo(x - tw / 2, y - th * 0.15); ctx.closePath(); ctx.fill();
          ctx.fillStyle = "rgba(244,238,226,.8)";
          ctx.beginPath(); ctx.moveTo(x, y - th); ctx.lineTo(x + tw * 0.18, y - th * 0.82); ctx.lineTo(x - tw * 0.18, y - th * 0.82); ctx.closePath(); ctx.fill();
          ctx.fillStyle = C.goldDark; ctx.fillRect(x - tw * 0.06, y - th * 0.15, tw * 0.12, th * 0.15);
        } else {
          const hw = 2.4 * U * k, hh = 2.0 * U * k, roof = 0.9 * U * k;
          const left = x - hw / 2;
          ctx.fillStyle = C.cardHi; ctx.fillRect(left, y - hh, hw, hh);
          ctx.beginPath(); ctx.moveTo(left - hw * 0.08, y - hh); ctx.lineTo(x, y - hh - roof); ctx.lineTo(left + hw * 1.08, y - hh); ctx.closePath(); ctx.fill();
          ctx.fillStyle = "rgba(244,238,226,.8)";
          ctx.beginPath(); ctx.moveTo(left - hw * 0.08, y - hh); ctx.lineTo(x, y - hh - roof); ctx.lineTo(left + hw * 1.08, y - hh); ctx.lineTo(x, y - hh - roof * 0.7); ctx.closePath(); ctx.fill();
          ctx.fillStyle = "rgba(217,195,160,.8)";
          const ww = hw * 0.18, wh = hh * 0.22;
          if (idx % 2) ctx.fillRect(left + hw * 0.18, y - hh * 0.72, ww, wh);
          ctx.fillRect(left + hw * 0.64, y - hh * 0.72, ww, wh);
          ctx.fillStyle = C.goldDark; ctx.fillRect(x - hw * 0.08, y - hh * 0.42, hw * 0.16, hh * 0.42);
        }
        ctx.globalAlpha = 1;
      });
    }
  }

  /* ---------- Spielablauf ---------- */
  function resetGame() {
    speed = SET.speedStart; dist = 0; score = 0; scoreAcc = 0; lives = SET.lives;
    time = 0; invuln = 0; shake = 0; hintTimer = 3.5; nextRow = 14;
    Object.keys(counts).forEach(k => counts[k] = 0);
    objects = []; particles = []; popups = [];
    santa.lane = 0; santa.x = 0; santa.h = 0; santa.vh = 0; santa.tilt = 0;
    renderLives(); setScore(0);
  }

  function move(dir) {
    if (state !== "playing") return;
    const target = Math.max(-1, Math.min(1, santa.lane + dir));
    if (target !== santa.lane) { santa.lane = target; santa.tilt = dir * 0.14; }
  }
  function jump() {
    if (state !== "playing" || santa.h > 0.02) return;
    santa.vh = SET.jumpV;
    puff(sx(santa.x, 0), baseY, 6);
  }
  function drop() {                         // nach unten wischen: schneller landen
    if (state === "playing" && santa.h > 0.05) santa.vh = Math.min(santa.vh, -SET.jumpV * 1.2);
  }
  function puff(x, y, n) {
    for (let i = 0; i < n; i++)
      particles.push({ x: x + rand(-14, 14), y: y - 2, vx: rand(-60, 60), vy: rand(-90, -30), life: .45, max: .45, c: C.text, r: rand(2, 3.5) });
  }

  /* Eine neue Reihe weit vorne: Hindernisse und Sammelobjekte, immer mit freiem Weg */
  function spawnRow() {
    const z = SET.spawnZ;
    const lanes = [-1, 0, 1].sort(() => Math.random() - .5);
    const r = Math.random();
    const addOb = (type, lane, zz = z) => objects.push({ kind: "ob", type, lane, z: zz, hit: false });
    const addItem = (type, lane, zz, h) => objects.push({ kind: "item", type, lane, z: zz, h, phase: Math.random() * 6 });

    if (r < 0.28) {                                       // ein niedriges Hindernis, Belohnung darüber
      const t = Math.random() < .55 ? "akten" : "deadline";
      addOb(t, lanes[0]);
      if (Math.random() < .7) { addItem("idee", lanes[0], z - 2.2, 1.7); addItem(pickItem(), lanes[0], z, 2.0); addItem("idee", lanes[0], z + 2.2, 1.7); }
      if (Math.random() < .5) for (let i = 0; i < 4; i++) addItem(i === 3 ? pickItem() : "prozess", lanes[1], z + i * 2.4, 0.8);
    } else if (r < 0.48) {                                // Schrank + niedriges Hindernis, eine Spur frei
      addOb("schrank", lanes[0]); addOb(Math.random() < .5 ? "akten" : "deadline", lanes[1]);
      addItem(pickItem(), lanes[2], z, 0.8);
    } else if (r < 0.64) {                                // zwei Schränke: genau eine Spur frei
      addOb("schrank", lanes[0]); addOb("schrank", lanes[1]);
      for (let i = 0; i < 3; i++) addItem(i === 1 ? pickItem() : "idee", lanes[2], z + i * 2.4, 0.8);
    } else if (r < 0.84) {                                // Spur voller Ideen
      for (let i = 0; i < 5; i++) addItem(i === 2 ? pickItem() : "idee", lanes[0], z + i * 2.2, 0.8);
      if (Math.random() < .5) addOb("deadline", lanes[1], z + 4);
    } else {                                              // drei niedrige Hindernisse: springen!
      lanes.forEach(l => addOb(Math.random() < .5 ? "akten" : "deadline", l));
      addItem(pickItem(), lanes[1], z, 2.0);
    }
  }

  function update(dt) {
    time += dt;
    santa.phase += dt * (6 + speed * 0.35);

    if (state === "ready") { dist += 5 * dt; return; }
    if (state === "dying") {
      dieTimer -= dt; shake = Math.max(0, shake - dt);
      updateParticles(dt);
      if (dieTimer <= 0) gameOver();
      return;
    }
    if (state !== "playing") return;

    speed = Math.min(SET.speedMax, speed + SET.speedGain * dt);
    const dz = speed * dt;
    dist += dz;
    scoreAcc += dz / SET.metersPerPoint;
    if (scoreAcc >= 1) { const whole = Math.floor(scoreAcc); scoreAcc -= whole; setScore(score + whole); }
    invuln = Math.max(0, invuln - dt); shake = Math.max(0, shake - dt); hintTimer = Math.max(0, hintTimer - dt);

    // Spurwechsel weich, Sprung
    const dx = santa.lane - santa.x;
    santa.x += Math.sign(dx) * Math.min(Math.abs(dx), dt / SET.laneTime);
    santa.tilt *= Math.pow(0.002, dt);
    if (santa.h > 0 || santa.vh > 0) {
      santa.vh -= SET.gravity * dt; santa.h += santa.vh * dt;
      if (santa.h <= 0) { santa.h = 0; santa.vh = 0; puff(sx(santa.x, 0), baseY, 3); }
    }

    // neue Reihen nach Strecke; Abstand wird mit dem Tempo kürzer
    nextRow -= dz;
    if (nextRow <= 0) { spawnRow(); nextRow = rand(13, 19) * Math.pow(SET.speedStart / speed, 0.25); }

    // bewegen, einsammeln, Treffer
    const myLane = Math.round(santa.x);
    for (let i = objects.length - 1; i >= 0; i--) {
      const o = objects[i];
      o.z -= dz;
      if (o.kind === "item") o.phase += dt * 4;
      if (o.z < -3) { objects.splice(i, 1); continue; }
      if (Math.abs(o.z) > 0.7 || o.lane !== myLane) continue;
      if (o.kind === "item") {
        if (o.h > santa.h - 0.4 && o.h < santa.h + 2.0) {
          const def = ITEMS[o.type];
          counts[o.type]++;
          setScore(score + def.points);
          const px = sx(o.lane, 0), py = baseY - o.h * U;
          popups.push({ x: px, y: py - 24, text: `+${def.points} ${def.label}`, c: C.goldSoft, life: .9 });
          for (let k = 0; k < 9; k++)
            particles.push({ x: px, y: py, vx: rand(-150, 150), vy: rand(-180, 30), life: .5, max: .5, c: k % 2 ? C.gold : C.goldSoft, r: rand(2, 3.5) });
          objects.splice(i, 1);
        }
      } else if (!o.hit && invuln <= 0) {
        const def = OBSTACLES[o.type];
        if (def.tall || santa.h < def.h * 0.85) {
          o.hit = true;
          lives--; renderLives();
          invuln = SET.invuln; shake = .35;
          popups.push({ x: sx(o.lane, 0), y: baseY - def.h * U - 26, text: def.hit, c: C.bad, life: 1 });
          if (navigator.vibrate) { try { navigator.vibrate(40); } catch (e) {} }
          if (lives <= 0) { state = "dying"; dieTimer = .9; }
        }
      }
    }
    updateParticles(dt);
  }

  function updateParticles(dt) {
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 320 * dt; p.life -= dt;
      if (p.life <= 0) particles.splice(i, 1);
    }
    for (let i = popups.length - 1; i >= 0; i--) {
      const p = popups[i]; p.y -= 40 * dt; p.life -= dt;
      if (p.life <= 0) popups.splice(i, 1);
    }
  }

  function drawObject(o) {
    const k = S(o.z), x = sx(o.lane, o.z), y = sy(o.z);
    const fade = Math.min(1, (SET.spawnZ + 2 - o.z) / 8);
    ctx.globalAlpha = Math.max(0, fade) * (o.hit ? .35 : 1);
    if (o.kind === "item") {
      const s = (U * 0.9 * k) / 30, iy = y - (o.h + Math.sin(o.phase) * 0.08) * U * k;
      ctx.fillStyle = "rgba(19,31,57,.12)";
      ctx.beginPath(); ctx.ellipse(x, y, 10 * s, 3 * s, 0, 0, Math.PI * 2); ctx.fill();
      ctx.save(); ctx.translate(x, iy); ctx.scale(s, s); drawItemShape(ctx, o.type); ctx.restore();
    } else {
      const def = OBSTACLES[o.type], bw = def.w * U * k, bh = def.h * U * k;
      ctx.fillStyle = "rgba(19,31,57,.18)";
      ctx.beginPath(); ctx.ellipse(x, y, bw * 0.6, bw * 0.14, 0, 0, Math.PI * 2); ctx.fill();
      ctx.save(); ctx.translate(x, y); drawObstacleShape(ctx, o.type, bw, bh); ctx.restore();
    }
    ctx.globalAlpha = 1;
  }

  function draw() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    if (shake > 0) ctx.translate(rand(-4, 4) * shake * 2.5, rand(-3, 3) * shake * 2.5);

    drawScene();

    // Objekte hinter dem Samichlaus (weiter weg), von hinten nach vorne
    const sorted = objects.slice().sort((a, b) => b.z - a.z);
    sorted.forEach(o => { if (o.z >= 0) drawObject(o); });

    // Samichlaus mit Schatten
    const px = sx(santa.x, 0);
    const shadowK = Math.max(0.4, 1 - santa.h / 3);
    ctx.fillStyle = "rgba(19,31,57,.22)";
    ctx.beginPath(); ctx.ellipse(px, baseY, 26 * shadowK * U / 50, 7 * shadowK * U / 50, 0, 0, Math.PI * 2); ctx.fill();
    const blink = invuln > 0 && Math.floor(invuln * 12) % 2 === 0;
    if (!blink) {
      ctx.save();
      if (state === "dying") ctx.globalAlpha = Math.max(0, dieTimer / .9);
      drawSanta(px, baseY - santa.h * U, U / 50, santa.phase, santa.h > 0.02, santa.tilt);
      ctx.restore();
    }

    // Objekte vor dem Samichlaus (schon vorbei)
    sorted.forEach(o => { if (o.z < 0) drawObject(o); });

    // Hinweis in den ersten Sekunden
    if (state === "playing" && hintTimer > 0) {
      ctx.globalAlpha = Math.min(1, hintTimer);
      ctx.font = `italic 600 15px ${C.serif}`; ctx.textAlign = "center";
      ctx.fillStyle = "rgba(19,31,57,.65)";
      ctx.fillText(TEXTS.hintSwipe, W / 2, Math.min(H - 16, baseY + (H - baseY) * 0.6));
      ctx.globalAlpha = 1;
    }

    particles.forEach(p => {
      ctx.globalAlpha = Math.max(0, p.life / p.max);
      ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
    });
    ctx.globalAlpha = 1;
    ctx.textAlign = "center";
    popups.forEach(p => {
      ctx.globalAlpha = Math.min(1, p.life * 2);
      ctx.font = `600 15px ${C.sans}`;
      ctx.lineWidth = 3.5; ctx.strokeStyle = "rgba(19,31,57,.8)"; ctx.strokeText(p.text, p.x, p.y);
      ctx.fillStyle = p.c; ctx.fillText(p.text, p.x, p.y);
    });
    ctx.globalAlpha = 1;
  }

  /* ---------- Hauptschleife ---------- */
  let last = performance.now(), raf = null;
  function frame(now) {
    const dt = Math.min(0.033, (now - last) / 1000);
    last = now;
    update(dt); draw();
    raf = requestAnimationFrame(frame);
  }
  function startLoop() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } }
  function stopLoop() { if (raf) cancelAnimationFrame(raf); raf = null; }

  /* ---------- Anzeige ---------- */
  const hudScore = $("#hud-score"), hudLives = $("#hud-lives");
  function setScore(v) { score = v; hudScore.textContent = v; }
  const HAT = '<svg viewBox="0 0 26 18" aria-hidden="true"><path d="M3 15 C5 6 11 2 17 2 C21 2 23 4 23 6 C21 5 19 6 18 7 C19 10 19 12 19 15 Z" fill="#B08F64"/><circle cx="23" cy="6" r="2.4" fill="#F7F7F7"/><rect x="1" y="13" width="20" height="4" rx="2" fill="#F7F7F7"/></svg>';
  function renderLives() {
    hudLives.innerHTML = "";
    for (let i = 0; i < SET.lives; i++) {
      hudLives.insertAdjacentHTML("beforeend", HAT);
      if (i >= lives) hudLives.lastElementChild.classList.add("lost");
    }
    hudLives.setAttribute("aria-label", `${lives} ${TEXTS.lives}`);
  }
  function show(id) {
    ["#screen-start", "#screen-pause", "#screen-over"].forEach(s => $(s).classList.toggle("is-active", s === id));
  }

  function iconCanvas(drawFn, size) {
    const c = document.createElement("canvas");
    const d = Math.min(window.devicePixelRatio || 1, 2);
    c.width = c.height = Math.round(size * d);
    const g = c.getContext("2d");
    g.setTransform(d * size / 40, 0, 0, d * size / 40, 0, 0);
    g.translate(20, 20);
    drawFn(g);
    return c;
  }
  function buildLegend() {
    const ul = $("#legend"); ul.innerHTML = "";
    // Zwei klar getrennte Gruppen: grün = einsammeln, rot = nicht berühren
    const head = (text, bad) => {
      const li = document.createElement("li");
      li.className = "legend__head" + (bad ? " bad" : " good");
      const mark = document.createElement("span"); mark.className = "legend__mark"; mark.textContent = bad ? "✕" : "✓";
      li.append(mark, document.createTextNode(text)); ul.append(li);
    };
    const entry = (canvasEl, title, sub, bad) => {
      const li = document.createElement("li"); li.className = bad ? "bad" : "good";
      li.append(canvasEl);
      const t = document.createElement("span");
      const b = document.createElement("b"); b.textContent = title;
      const s = document.createElement("small"); s.textContent = sub;
      t.append(b, s); li.append(t);
      const mark = document.createElement("span"); mark.className = "legend__badge"; mark.textContent = bad ? "✕" : "✓";
      mark.setAttribute("aria-hidden", "true");
      li.append(mark); ul.append(li);
    };
    head(TEXTS.groupGood, false);
    Object.entries(ITEMS).forEach(([k, v]) => entry(iconCanvas(g => drawItemShape(g, k), 34), v.label, `+${v.points}`, false));
    Object.entries(OBSTACLES).forEach(([k, v]) => entry(
      iconCanvas(g => { g.translate(0, 16); const bh = v.tall ? 34 : 24; drawObstacleShape(g, k, v.tall ? 22 : 28, bh); }, 34),
      v.label, v.tall ? TEXTS.dodge : TEXTS.jumpOver, true));
    // Überschrift "Nicht berühren" vor das erste Hindernis setzen
    const firstBad = ul.querySelector("li.bad:not(.legend__head)");
    head(TEXTS.groupBad, true);
    ul.insertBefore(ul.lastChild, firstBad);
  }
  function showBest(el) {
    const b = readBest();
    el.textContent = b > 0 ? `${TEXTS.bestLabel}: ${b} ${TEXTS.points}` : "";
  }

  /* ---------- Start, Pause, Ende ---------- */
  function startGame() { resetGame(); state = "playing"; app.classList.add("is-playing"); show(null); startLoop(); }
  function pause() { if (state !== "playing") return; state = "paused"; show("#screen-pause"); }
  function resume() { if (state !== "paused") return; state = "playing"; show(null); last = performance.now(); }
  function gameOver() {
    state = "over";
    const best = readBest(), isNew = score > best;
    if (isNew) writeBest(score);
    $("#over-score").textContent = score;
    const rank = RANKS.find(r => score >= r.min) || RANKS[RANKS.length - 1];
    $("#over-title").textContent = rank.title;
    $("#over-comment").textContent = rank.comment;
    $("#over-newbest").hidden = !isNew || score === 0;
    const tally = $("#over-tally"); tally.innerHTML = "";
    Object.entries(ITEMS).forEach(([k, v]) => {
      const li = document.createElement("li");
      li.append(iconCanvas(g => drawItemShape(g, k), 28));
      const b = document.createElement("b"); b.textContent = counts[k];
      li.append(b, document.createTextNode(v.plural)); tally.append(li);
    });
    showBest($("#over-best"));
    show("#screen-over");
  }

  /* ---------- Eingabe: Wischen und Tippen ---------- */
  let ptr = null;
  stage.addEventListener("pointerdown", e => {
    if (state !== "playing" || e.target.closest(".overlay")) return;
    e.preventDefault();
    ptr = { id: e.pointerId, x: e.clientX, y: e.clientY, done: false };
  });
  stage.addEventListener("pointermove", e => {
    if (!ptr || ptr.id !== e.pointerId || ptr.done) return;
    const dx = e.clientX - ptr.x, dy = e.clientY - ptr.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 28) return;
    ptr.done = true;                                 // Wischen sofort auslösen
    if (Math.abs(dx) > Math.abs(dy)) move(dx > 0 ? 1 : -1);
    else if (dy < 0) jump(); else drop();
  });
  stage.addEventListener("pointerup", e => {
    if (!ptr || ptr.id !== e.pointerId) return;
    if (!ptr.done) jump();                           // Tippen = springen
    ptr = null;
  });
  stage.addEventListener("pointercancel", () => { ptr = null; });

  document.addEventListener("keydown", e => {
    const k = e.code;
    if (state === "playing") {
      if (k === "ArrowLeft" || k === "KeyA") { e.preventDefault(); move(-1); }
      else if (k === "ArrowRight" || k === "KeyD") { e.preventDefault(); move(1); }
      else if (k === "ArrowUp" || k === "KeyW" || k === "Space") { e.preventDefault(); jump(); }
      else if (k === "ArrowDown" || k === "KeyS") { e.preventDefault(); drop(); }
    }
    if (k === "Escape" || k === "KeyP") { state === "playing" ? pause() : resume(); }
  });
  document.addEventListener("touchmove", e => { if (!e.target.closest(".overlay")) e.preventDefault(); }, { passive: false });
  $("#btn-start").addEventListener("click", startGame);
  $("#btn-again").addEventListener("click", startGame);
  $("#btn-resume").addEventListener("click", resume);

  // Handy quer gedreht: Spiel anhalten (der Hinweis aus drehen.js liegt dann darüber)
  // gleiche Regel wie drehen.js: Klasse "is-quer" auf <html>
  const onTurn = () => { if (document.documentElement.classList.contains("is-quer")) pause(); };
  new MutationObserver(onTurn).observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) { pause(); stopLoop(); snow && snow.stop(); }
    else { startLoop(); snow && snow.start(); }
  });

  let rt = null;
  function onResize() { clearTimeout(rt); rt = setTimeout(() => { fit(); snow && snow.init(); snow && snow.start(); }, 120); }
  window.addEventListener("resize", onResize);
  window.addEventListener("orientationchange", onResize);
  // iPhone: Browserleisten ändern die Höhe, ohne dass jeder Browser "resize" meldet
  if (window.visualViewport) window.visualViewport.addEventListener("resize", onResize);
  if (window.ResizeObserver) {
    let rq = null;
    new ResizeObserver(() => { cancelAnimationFrame(rq); rq = requestAnimationFrame(fit); }).observe(stage);
  }

  /* ---------- Schnee (gemeinsam mit Karte und anderem Spiel) ---------- */
  let snow = null;
  if (window.AMSchnee) {
    snow = window.AMSchnee($("#snow"), () => ({ w: window.innerWidth, h: window.innerHeight }));
    snow.init(); snow.start();
  }

  /* ---------- Start ---------- */
  fit();
  renderLives();
  buildLegend();
  showBest($("#best-start"));
  treeImg.onload = () => buildLegend();
  startLoop();

  // nur für automatische Tests
  window.__ideenSprint = {
    get state() { return state; }, get score() { return score; }, get lives() { return lives; },
    get speed() { return speed; }, get lane() { return santa.lane; },
    get ahead() { return objects.filter(o => o.z > 0).map(o => ({ k: o.kind, t: o.type, lane: o.lane, z: o.z, h: o.h })); },
    move, jump
  };
})();
