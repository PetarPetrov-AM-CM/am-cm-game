/* spiele.js – Spielauswahl: Texte, Bestwerte, Schnee */

/* ---------- TEXTE (Sie-Form, ss statt ß) ---------- */
const TEXTS = {
  eyebrow: "Weihnachten 2026",
  title: "Wählen Sie Ihr Spiel",
  lead: "Zwei kleine Geschenke, beide in wenigen Minuten gespielt.",
  brainTitle: "Prompt Brain Game",
  brainText: "Ein Denkspiel über gute KI-Prompts. Ein frecher Teufel ist Spielleiter.",
  brainMeta: "3 Runden · ca. 3 Min.",
  runTitle: "Ideen-Sprint",
  runText: "Laufen Sie mit dem Samichlaus durch die Nacht und sammeln Sie Ideen für 2027.",
  runMeta: "Wischen & springen · 1–2 Min.",
  bestLabel: "Bestwert",
  back: "Zurück zur Karte",
  footer: "Kein Tracking · Keine Anmeldung"
};

/* Speicher-Schlüssel der beiden Spiele (nur auf diesem Gerät) */
const KEYS = {
  brain: "amcm-prompt-brain-scores-v1",   // Liste aus spiel.js
  run: "amcm-ideen-sprint-best"           // Zahl aus lauf.js
};

(() => {
  "use strict";
  document.querySelectorAll("[data-t]").forEach(el => { el.textContent = TEXTS[el.dataset.t] || ""; });

  // Bestwerte anzeigen, falls schon gespielt
  try {
    const list = JSON.parse(localStorage.getItem(KEYS.brain) || "[]");
    const best = Array.isArray(list) ? Math.max(0, ...list.map(e => +e.score || 0)) : 0;
    if (best > 0) document.getElementById("best-brain").textContent = `${TEXTS.bestLabel}: ${best}/100`;
  } catch (e) { /* kein Speicher: nichts anzeigen */ }
  try {
    const best = +localStorage.getItem(KEYS.run) || 0;
    if (best > 0) document.getElementById("best-run").textContent = `${TEXTS.bestLabel}: ${best}`;
  } catch (e) { /* kein Speicher */ }

  // Schnee wie auf Karte und in den Spielen
  if (window.AMSchnee) {
    const snow = window.AMSchnee(document.getElementById("snow"), () => ({ w: window.innerWidth, h: window.innerHeight }));
    snow.init(); snow.start();
    document.addEventListener("visibilitychange", () => document.hidden ? snow.stop() : snow.start());
    let rt = null;
    window.addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(() => { snow.init(); snow.start(); }, 150); });
  }
})();
