/* Prompt Brain Game – Spieldaten (oben) und Spiellogik (unten) */
/* =====================================================================
   SPIELDATEN
   Hier stehen ALLE Texte, Prompts, Antwortoptionen, Lösungen,
   Teufel-Kommentare und die Punkte-Einstellungen. Nur hier editieren.
   ===================================================================== */
const GAME = {

  /* ---------- PUNKTE & TIMING ----------------------------------------
     roundMax: maximale Punkte je Runde (Summe = 100; Runde 3 erhält den Rest-Punkt).
     Pro richtiger Antwort gibt es "base" + bis zu "speedBonus" Rohpunkte.
     Der Tempo-Bonus ist voll, wenn innerhalb von "graceMs" geantwortet wird,
     und sinkt danach linear auf 0. Am Rundenende werden die Rohpunkte auf
     roundMax umgerechnet (siehe finishRound im Code unten).              */
  scoring: {
    roundMax: [33, 33, 34],
    // Runde 1: Prompt und Antworten stehen gleichzeitig auf dem Bildschirm.
    // Voller Tempo-Bonus innerhalb von graceMs (Lesezeit), danach sinkt er bis windowMs auf 0.
    r1: { base: 10, speedBonus: 5, graceMs: 10000, windowMs: 30000 },
    r2: { cards: 6, cardMs: 30000, base: 10, speedBonus: 5, graceMs: 4000,
          streakFrom: 3, streakBonus: 3, feedbackMs: 2000 },
    r3: { limitMs: 30000, base: 10, speedBonus: 5, graceMs: 8000 }
  },

  /* ---------- TITEL NACH PUNKTZAHL (von oben nach unten geprüft) ------ */
  titles: [
    { min: 75, title: "Prompt-Meister",  devil: "Ich gebe mich geschlagen. Für dieses Jahr." },
    { min: 40, title: "Prompt-Profi",    devil: "Sie machen mir das Leben schwer. Fast schon unhöflich." },
    { min: 0,  title: "Prompt-Lehrling", devil: "Jeder Meister hat einmal vage angefangen. Ich freue mich auf die Revanche." }
  ],

  /* ---------- ZUM MITNEHMEN (Endbildschirm) ---------------------------
     Die 5 Zutaten eines guten Prompts + ein Beispiel, in dem jede Zutat
     markiert ist. Aufbau des Beispiels wie bei Runde 1: [Element, Text].  */
  takeaway: {
    eyebrow: "Zum Mitnehmen",
    title: "Die 5 Zutaten eines guten Prompts",
    items: [
      { key: "Rolle",      q: "Wer spricht?" },
      { key: "Ziel",       q: "Wozu?" },
      { key: "Zielgruppe", q: "Für wen?" },
      { key: "Ton",        q: "Wie klingt es?" },
      { key: "Länge",      q: "Wie viel?" }
    ],
    exampleLabel: "Alles zusammen:",
    example: [
      ["Rolle", "Du bist Projektleiterin eines KMU."],
      [null, "Schreib eine Einladung zum Projekt-Kick-off"],
      ["Zielgruppe", "für das Kernteam aus IT und Finanzen,"],
      ["Ziel", "damit alle bis Freitag zusagen."],
      ["Ton", "Freundlich und klar, ohne Fachjargon."],
      ["Länge", "Maximal 100 Wörter."]
    ],
    hint: "Tipp: Machen Sie einen Screenshot und legen Sie ihn beim nächsten Prompt daneben."
  },

  /* ---------- ALLGEMEINE TEXTE ---------------------------------------- */
  texts: {
    eyebrow: "Weihnachten 2026",   // Firmenname steht bereits im Logo oben
    intro: "Drei kurze Runden, ein frecher Teufel als Spielleiter – und danach schreiben Sie bessere Prompts, ohne es gemerkt zu haben.",
    nameLabel: "Ihr Nickname",
    namePlaceholder: "z. B. Glühwein-Guru",
    defaultName: "Gast",
    start: "Spiel starten",
    leaderboardTitle: "Ihre Bestwerte",
    leaderboardHint: "Ihre Ergebnisse bleiben nur auf diesem Gerät. Wir sehen sie nicht.",
    leaderboardEmpty: "Noch keine Runde gespielt. Ihr erster Bestwert wartet.",
    closing: "Frohe Festtage und danke für die Zusammenarbeit, Ihr AM Consulting & Management Team",
    again: "Erneut spielen",
    toStart: "Zum Start",
    toMenu: "Zur Spielauswahl",
    points: "Punkte"
  },

  /* ---------- TEUFEL-KOMMENTARE ({n} = aktuelle Serie) ---------------- */
  devil: {
    welcome: "Hallo. Ich bin heute Ihr Spielleiter. Keine Sorge – ich beisse nur bei vagen Prompts.",
    correct: [
      "Verflixt. Richtig.",
      "Treffer. Ich notiere mir das – mit Groll.",
      "Korrekt. Das ärgert mich mehr, als ich zugebe.",
      "Hm. Sie sind gefährlich gut.",
      "Richtig. Haben Sie das geübt?"
    ],
    wrong: [
      "Wunderbar daneben. Ich reibe mir die Hände.",
      "Nicht ganz. Die KI hätte jetzt auch fröhlich geraten.",
      "Fast. Und „fast“ ist mein Lieblingswort.",
      "Daneben. Ich verrate es niemandem. Vielleicht.",
      "Oh, das war mein Feld. Danke für den Besuch."
    ],
    timeout: [
      "Zu langsam. Die Zeit gehört mir.",
      "Die Uhr war schneller. Wie im Jahresendgeschäft.",
      "Tick, tack. Schon vorbei."
    ],
    streak: [
      "Serie ×{n}. Langsam werde ich nervös.",
      "×{n} in Folge. Wer hat Sie eingeladen?",
      "Schon wieder richtig. ×{n}. Ich brauche einen Glühwein."
    ],
    roundGood: "Unverschämt gut. Ich muss meine Taktik überdenken.",
    roundMid:  "Solide. Aber der Teufel steckt noch im Detail.",
    roundBad:  "Ausbaufähig. Mir gefällt das ausgesprochen gut."
  },

  /* ---------- RUNDEN-INTROS ------------------------------------------- */
  rounds: [
    { title: "Was fehlt?",
      text: "Lesen Sie den Prompt und tippen Sie darunter an, welches Element fehlt: Rolle, Ziel, Zielgruppe, Ton oder Länge. Wer schnell ist, holt Bonuspunkte.",
      devil: "Ein guter Prompt ist wie ein gutes Geschenk: Was nicht drin ist, fehlt.",
      go: "Lesen Sie genau. Irgendwo fehlt etwas." },
    { title: "Gut oder schlecht?",
      text: "Sechs Prompts, je bis zu 30 Sekunden. Tippen Sie „Klar“ oder „Schwammig“. Wer schnell ist, holt Bonuspunkte – und mehrere richtige Antworten in Folge geben einen Serien-Bonus.",
      devil: "Schwammige Prompts sind mein Lieblingsessen. Lassen Sie mich hungern.",
      go: "Schnell sein lohnt sich. Ich zähle mit." },
    { title: "Teufel im Detail",
      text: "In jedem Prompt sind vier Wörter golden markiert. Eines davon ist zu ungenau, sodass die KI raten muss. Tippen Sie es an und bestätigen Sie – 30 Sekunden, ein Versuch.",
      example: { before: "Schreib Frau Huber, dass wir die Offerte", word: "bald", after: "zustellen.", better: "bis Freitag" },
      devil: "Endlich meine Runde. Ich wohne in genau solchen Wörtern.",
      go: "Eines der markierten Wörter lässt die KI raten. Welches?" }
  ],

  /* ---------- RUNDE 1: "Was fehlt?" -----------------------------------
     Jeder Prompt besteht aus Teilen [Element, Text]. Element null = neutraler Text.
     "missing" = das fehlende Element (muss in elements vorkommen).
     Pro Spiel werden perGame Prompts zufällig gezogen; jedes fehlende Element kommt
     nur einmal vor.                                                     */
  round1: {
    perGame: 3,
    elements: [
      { key: "Rolle",      hint: "Wer spricht?" },
      { key: "Ziel",       hint: "Wozu?" },
      { key: "Zielgruppe", hint: "Für wen?" },
      { key: "Ton",        hint: "Wie klingt es?" },
      { key: "Länge",      hint: "Wie viel?" }
    ],
    prompts: [
      { missing: "Ton",
        why: "Feierlich, locker oder exklusiv? Ohne Ton klingt die Einladung im Zweifel wie ein Steuerformular.",
        parts: [
          ["Rolle", "Du bist eine erfahrene Event-Managerin."],
          [null, "Schreib eine Einladung zum Neujahrsapéro am 15. Januar"],
          ["Zielgruppe", "für unsere langjährigen KMU-Kunden,"],
          ["Ziel", "damit sich möglichst viele bis 5. Januar anmelden."],
          ["Länge", "Maximal 120 Wörter."]
        ] },
      { missing: "Zielgruppe",
        why: "Für die Finanzchefin oder den IT-Leiter? Das entscheidet über Argumente, Fachsprache und Tiefe.",
        parts: [
          ["Rolle", "Du bist Verkaufsleiter eines IT-Dienstleisters."],
          [null, "Formuliere eine Offerte für eine Cloud-Migration,"],
          ["Ziel", "die zur Unterschrift bis Ende Monat führt."],
          ["Ton", "Sachlich und selbstbewusst."],
          ["Länge", "Eine A4-Seite."]
        ] },
      { missing: "Rolle",
        why: "Aus wessen Sicht? Eine Finanzchefin fasst anders zusammen als ein Projektleiter.",
        parts: [
          [null, "Fasse das Protokoll der Strategiesitzung zusammen"],
          ["Zielgruppe", "für die Geschäftsleitung,"],
          ["Ziel", "damit sie am Freitag über das Budget 2027 entscheiden kann."],
          ["Ton", "Nüchtern, ohne Fachjargon."],
          ["Länge", "Höchstens fünf Stichpunkte."]
        ] },
      { missing: "Ziel",
        why: "Sollen sich die Leute registrieren, beruhigt werden oder einen Termin buchen? Ohne Ziel rät die KI.",
        parts: [
          ["Rolle", "Du bist Kundenberaterin einer Versicherung."],
          [null, "Schreib eine E-Mail über unser neues Online-Kundenportal"],
          ["Zielgruppe", "an Kundinnen und Kunden über 60."],
          ["Ton", "Freundlich und respektvoll, ohne Fachbegriffe."],
          ["Länge", "Höchstens 150 Wörter."]
        ] },
      { missing: "Länge",
        why: "Drei Sätze oder drei Seiten? Ohne Längenangabe bekommt der Einkaufsleiter womöglich einen Roman.",
        parts: [
          ["Rolle", "Du bist Kundenbetreuerin eines Maschinenbau-KMU."],
          [null, "Schreib eine Entschuldigung"],
          ["Zielgruppe", "an den Einkaufsleiter unseres Grosskunden,"],
          [null, "dessen Lieferung sich um zwei Wochen verzögert."],
          ["Ziel", "Er soll den Auftrag nicht stornieren."],
          ["Ton", "Aufrichtig, ohne Ausreden."]
        ] }
    ]
  },

  /* ---------- RUNDE 2: "Gut oder schlecht?" ---------------------------
     clear: true = klarer Prompt, false = vager Prompt. why = kurze Begründung.
     Es wird je zur Hälfte aus klaren und vagen Prompts gezogen.        */
  round2: {
    labels: { clear: "Klar", vague: "Schwammig" },   // Beschriftung der zwei Buttons
    prompts: [
      { clear: true,  text: "Fasse den Quartalsbericht in 5 Stichpunkten für den Verwaltungsrat zusammen, Fokus auf Risiken.",
        why: "Länge, Publikum und Fokus sind definiert." },
      { clear: true,  text: "Schreib eine Absage an die Meier AG: höflich, max. 80 Wörter, Tür für 2027 offen lassen.",
        why: "Empfänger, Ton, Länge und Ziel – alles da." },
      { clear: true,  text: "3 Betreffzeilen für den Newsletter an Bestandskunden, je unter 50 Zeichen, Thema: Preisanpassung ab März.",
        why: "Kurz, aber messbar und eindeutig." },
      { clear: true,  text: "Kürze diese E-Mail auf 3 Sätze. Inhalt und Anrede bleiben unverändert.",
        why: "Knapp formuliert, trotzdem nichts offen." },
      { clear: true,  text: "Erinnere Herrn Keller an die offene Rechnung vom 3. Oktober: bestimmt, aber freundlich, 4 Sätze.",
        why: "Anlass, Ton und Umfang sind festgelegt." },
      { clear: true,  text: "Liste als Projektleiterin die 5 grössten Risiken der ERP-Migration auf, je mit einer Gegenmassnahme in einem Satz.",
        why: "Rolle, Anzahl und Format sind klar." },
      { clear: false, text: "Schreib eine professionelle, überzeugende und zielgerichtete E-Mail an die Kundschaft.",
        why: "Drei schöne Adjektive, null Inhalt: Worum geht es überhaupt?" },
      { clear: false, text: "Mach die Offerte besser.",
        why: "Besser worin? Preis, Sprache, Struktur, Länge?" },
      { clear: false, text: "Schreib als Senior-Berater eine prägnante, wirkungsvolle Zusammenfassung des Workshops für alle Beteiligten.",
        why: "Klingt kompetent – aber Länge, Zweck und Publikum bleiben offen." },
      { clear: false, text: "Erstelle eine moderne Einladung für unseren Anlass, die Lust auf mehr macht.",
        why: "Welcher Anlass, wann, für wen? „Modern“ ist kein Briefing." },
      { clear: false, text: "Optimiere die Präsentation für das Meeting nächste Woche.",
        why: "Optimieren wofür – kürzer, überzeugender, schöner?" },
      { clear: false, text: "Fasse das Dokument zusammen, nicht zu lang und mit den wichtigen Punkten.",
        why: "„Nicht zu lang“ und „wichtig“ – die KI entscheidet, Sie hoffen." }
    ]
  },

  /* ---------- RUNDE 3: "Teufel im Detail" -----------------------------
     word = das problematische Wort; es muss genau einmal im Text vorkommen.
     decoys = drei weitere Wörter, die ebenfalls golden markiert werden
     (je genau einmal im Text). Fehlen sie, wählt das Spiel selbst lange Wörter. */
  round3: {
    perGame: 3,
    prompts: [
      { text: "Schreib Frau Huber, dass wir ihr die Offerte über 40 Beratungsstunden à CHF 180 bald zustellen.",
        word: "bald", decoys: ["Offerte", "Beratungsstunden", "zustellen"],
        why: "Für die KI heisst das alles zwischen morgen und Ostern. Besser: „bis Mittwoch, 10. Dezember“." },
      { text: "Fasse das Sitzungsprotokoll vom 4. November für die Geschäftsleitung kurz in Stichpunkten zusammen.",
        word: "kurz", decoys: ["Sitzungsprotokoll", "Geschäftsleitung", "Stichpunkten"],
        why: "Kurz sind 3 Punkte – oder 12. Besser: „in maximal 5 Stichpunkten“." },
      { text: "Lade 30 Stammkunden zum Apéro am 18. Dezember um 17 Uhr im Zunfthaus ein und wähle einen angemessenen Ton.",
        word: "angemessenen", decoys: ["Stammkunden", "Zunfthaus", "Ton"],
        why: "Angemessen für wen? Besser: „herzlich und leicht festlich“." },
      { text: "Wähle aus den drei Lieferanten-Offerten die beste aus und begründe die Wahl in drei Sätzen.",
        word: "beste", decoys: ["Lieferanten-Offerten", "begründe", "Sätzen"],
        why: "Am günstigsten, am schnellsten, am zuverlässigsten? Ohne Kriterium würfelt die KI." },
      { text: "Erinnere Herrn Brunner per E-Mail an die Rechnung Nr. 2048 über CHF 3'400 und nenne die üblichen Konditionen.",
        word: "üblichen", decoys: ["E-Mail", "Rechnung", "Konditionen"],
        why: "Die KI kennt Ihre Konditionen nicht. Besser: „zahlbar innert 30 Tagen netto“." },
      { text: "Bereite für die Verwaltungsratssitzung vom 9. Januar eine Präsentation mit einigen Folien zum Budget 2027 vor.",
        word: "einigen", decoys: ["Verwaltungsratssitzung", "Präsentation", "Budget"],
        why: "Drei Folien oder dreissig? Besser: „mit 6 Folien“." }
    ]
  }
};

/* =====================================================================
   RANGLISTE – Speichern & Laden
   Diese zwei Funktionen später durch Server-Aufrufe ersetzen, z. B.:
     async function loadScores(){ return (await fetch("/api/scores")).json(); }
     async function saveScore(name, score){
       return (await fetch("/api/scores",{method:"POST",
         headers:{"Content-Type":"application/json"},
         body:JSON.stringify({name,score})})).json();
     }
   Rückgabe: loadScores -> Array [{id,name,score,ts}] (Top 10, sortiert),
             saveScore  -> das gespeicherte Objekt {id,name,score,ts}.
   ===================================================================== */
const STORAGE_KEY = "amcm-prompt-brain-scores-v1";
let memoryScores = []; // Fallback, falls localStorage gesperrt ist

function sortScores(a, b){ return b.score - a.score || a.ts - b.ts; }
function readAll(){
  try {
    const arr = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(arr) ? arr.filter(e => e && typeof e.name === "string" && Number.isFinite(e.score)) : [];
  } catch (e) { return memoryScores.slice(); }
}
async function loadScores(){
  return readAll().sort(sortScores).slice(0, 10);
}
async function saveScore(name, score){
  const entry = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
                  name: String(name).slice(0, 20), score: Math.max(0, Math.min(100, Math.round(score))), ts: Date.now() };
  const all = readAll(); all.push(entry); all.sort(sortScores);
  const kept = all.slice(0, 50);
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(kept)); } catch (e) { memoryScores = kept; }
  return entry;
}

/* =====================================================================
   SPIELLOGIK
   ===================================================================== */
(() => {
  const $ = s => document.querySelector(s);
  const S = GAME.scoring, T = GAME.texts, D = GAME.devil;
  const state = { name: "", scores: [0, 0, 0] };
  let timer = null;

  /* ---------- Hilfsfunktionen ---------- */
  function h(tag, attrs = {}, ...children){
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)){
      if (k === "class") el.className = v;
      else if (k === "text") el.textContent = v;
      else if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v);
    }
    for (const c of children.flat(Infinity)){
      if (c == null || c === false) continue;
      el.append(c.nodeType ? c : document.createTextNode(String(c)));
    }
    return el;
  }
  const shuffle = arr => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const pick = arr => arr[Math.floor(Math.random() * arr.length)];
  const norm = s => s.toLowerCase().replace(/^[^\p{L}\d]+|[^\p{L}\d]+$/gu, "");
  const sumScores = () => state.scores.reduce((a, b) => a + b, 0);

  /* Tempo-Faktor 0..1: voll bis graceMs, danach linear bis windowMs auf 0 */
  function speedFactor(ms, graceMs, windowMs){
    if (ms <= graceMs) return 1;
    return Math.max(0, 1 - (ms - graceMs) / (windowMs - graceMs));
  }

  function show(name){
    document.querySelectorAll(".screen").forEach(s => s.classList.remove("active"));
    $("#screen-" + name).classList.add("active");
    window.scrollTo(0, 0);
  }
  function stage(...nodes){
    const st = $("#stage");
    st.replaceChildren(...nodes.flat(Infinity).filter(Boolean));
    st.classList.remove("enter"); void st.offsetWidth; st.classList.add("enter");
  }
  /* Kleine Bildschirme: den Weiter-Button sichtbar machen, falls er unter dem Rand liegt */
  function reveal(el){
    requestAnimationFrame(() => {
      const r = el.getBoundingClientRect();
      if (r.bottom > window.innerHeight - 8) el.scrollIntoView({ block: "end", behavior: "smooth" });
    });
  }
  function say(text, el = $("#devil-line")){
    el.classList.remove("pop"); void el.offsetWidth;
    el.textContent = text; el.classList.add("pop");
  }
  function setHud(r, step, total){
    $("#hud-round").textContent = `Runde ${r + 1} · ${GAME.rounds[r].title}`;
    $("#hud-step").textContent = `${step + 1}/${total}`;
    $("#hud-score").textContent = `${sumScores()} Pkt.`;
  }

  /* Zeitbalken: läuft ms ab und ruft onEnd auf. stop() liefert die verstrichene Zeit. */
  function startTimer(ms, onEnd, soft = false){
    stopTimer();
    const bar = $("#timer"), fill = $("#timer-fill");
    bar.classList.toggle("soft", soft); bar.classList.remove("urgent");
    const t0 = performance.now(); let raf, done = false;
    const tick = now => {
      if (done) return;
      const p = Math.min(1, (now - t0) / ms);
      fill.style.transform = `scaleX(${1 - p})`;
      if (!soft && p > .75) bar.classList.add("urgent");
      if (p >= 1){ done = true; onEnd && onEnd(); } else raf = requestAnimationFrame(tick);
    };
    fill.style.transform = "scaleX(1)";
    raf = requestAnimationFrame(tick);
    return timer = { stop(){ if (!done){ done = true; cancelAnimationFrame(raf); } return performance.now() - t0; } };
  }
  function stopTimer(){ if (timer) timer.stop(); timer = null; }
  function idleTimer(){ stopTimer(); $("#timer-fill").style.transform = "scaleX(0)"; }

  /* ---------- RUNDE 1: Was fehlt? ---------- */
  function startRound1(){
    const cfg = S.r1, R = GAME.round1;
    // pro fehlendem Element nur ein Prompt, dann zufällig perGame davon
    const seen = new Set();
    const list = shuffle(R.prompts).filter(p => !seen.has(p.missing) && seen.add(p.missing)).slice(0, R.perGame);
    const rawMax = list.length * (cfg.base + cfg.speedBonus);
    let i = 0, raw = 0;
    show("play"); say(GAME.rounds[0].go);

    const next = () => {
      if (i >= list.length) return finishRound(0, raw, rawMax);
      const p = list[i]; setHud(0, i, list.length);
      ask(p);
    };

    const ask = p => {
      let answered = false;
      const opts = R.elements.map(el =>
        h("button", { class: "opt", type: "button", onclick: () => resolve(el.key) },
          h("strong", { text: el.key }), h("small", { text: el.hint })));
      // Prompt oben, Antworten direkt darunter
      stage(h("div", { class: "card prompt compact" }, p.parts.map(x => x[1]).join(" ")),
            h("p", { class: "question small", text: "Welches Element fehlt?" }),
            h("div", { class: "options compact" }, opts));
      say(pick(["Na? Was fehlt?", "Ich warte. Geduldig. Fast.", "Lesen Sie genau – aber zügig."]));
      startTimer(cfg.windowMs, null, true); // weicher Balken: zeigt nur den Tempo-Bonus

      function resolve(choice){
        if (answered) return; answered = true;
        const t = timer.stop();
        const ok = choice === p.missing;
        if (ok) raw += cfg.base + cfg.speedBonus * speedFactor(t, cfg.graceMs, cfg.windowMs);
        // Auflösung: Prompt mit markierten Elementen
        const annotated = h("div", { class: "card prompt " + (ok ? "ok" : "bad") },
          p.parts.map(([tag, txt]) => tag
            ? [h("span", { class: "seg" }, h("span", { class: "tag", text: tag }), txt), " "]
            : [txt, " "]),
          h("span", { class: "missing", text: "+ " + p.missing + " fehlt" }));
        const nextBtn = h("button", { class: "btn primary", type: "button", onclick: () => { i++; next(); } },
                i + 1 < list.length ? "Nächster Prompt" : "Zur Auswertung");
        stage(h("p", { class: "eyebrow", text: ok ? "Richtig" : `Ihre Wahl: ${choice}` }),
              annotated,
              h("p", { class: "verdict show" + (ok ? "" : " badv") }, h("strong", { text: `Es fehlte: ${p.missing}. ` }), p.why),
              nextBtn);
        reveal(nextBtn);
        idleTimer();
        say(ok ? pick(D.correct) : pick(D.wrong));
      }
    };
    next();
  }

  /* ---------- RUNDE 2: Gut oder schlecht? ---------- */
  function startRound2(){
    const cfg = S.r2, pool = GAME.round2.prompts;
    const half = Math.floor(cfg.cards / 2);
    const deck = shuffle([
      ...shuffle(pool.filter(p => p.clear)).slice(0, half),
      ...shuffle(pool.filter(p => !p.clear)).slice(0, cfg.cards - half)
    ]);
    const rawMax = deck.length * (cfg.base + cfg.speedBonus)
                 + Math.max(0, deck.length - cfg.streakFrom + 1) * cfg.streakBonus;
    let i = 0, raw = 0, streak = 0;
    show("play"); say(GAME.rounds[1].go);

    const next = () => {
      if (i >= deck.length) return finishRound(1, raw, rawMax);
      const p = deck[i]; setHud(1, i, deck.length);
      let answered = false;
      const card = h("div", { class: "card prompt deal" }, p.text);
      const verdict = h("p", { class: "verdict" });
      const bV = h("button", { class: "choice vague", type: "button", onclick: () => resolve(false) }, GAME.round2.labels.vague);
      const bK = h("button", { class: "choice clear", type: "button", onclick: () => resolve(true) }, GAME.round2.labels.clear);
      stage(h("div", { class: "row-between" },
              h("p", { class: "eyebrow", text: `Karte ${i + 1} von ${deck.length}` }),
              h("span", { class: "streak" + (streak >= 2 ? " on" : ""), text: streak >= 2 ? `Serie ×${streak}` : "" })),
            card, h("div", { class: "choices" }, bV, bK), verdict);

      function resolve(choice){ // true = Klar, false = Schwammig, null = Zeit um
        if (answered) return; answered = true;
        const t = timer.stop();
        bV.disabled = bK.disabled = true;
        const ok = choice !== null && choice === p.clear;
        if (ok){
          streak++;
          raw += cfg.base + cfg.speedBonus * speedFactor(t, cfg.graceMs, cfg.cardMs);
          if (streak >= cfg.streakFrom) raw += cfg.streakBonus; // Serien-Bonus
        } else streak = 0;
        card.classList.add(ok ? "ok" : "bad");
        const chosen = choice === true ? bK : choice === false ? bV : null;
        if (chosen) chosen.classList.add(ok ? "right" : "wrong");
        verdict.className = "verdict show" + (ok ? "" : " badv");
        verdict.replaceChildren(h("strong", { text: (choice === null ? "Zeit um. " : "") + (p.clear ? GAME.round2.labels.clear : GAME.round2.labels.vague) + " – " }), p.why);
        say(choice === null ? pick(D.timeout)
          : ok ? (streak >= cfg.streakFrom ? pick(D.streak).replace("{n}", streak) : pick(D.correct))
          : pick(D.wrong));
        i++;
        setTimeout(next, cfg.feedbackMs);
      }
      startTimer(cfg.cardMs, () => resolve(null));
    };
    next();
  }

  /* ---------- RUNDE 3: Teufel im Detail ---------- */
  function startRound3(){
    const cfg = S.r3, R = GAME.round3;
    const list = shuffle(R.prompts).slice(0, R.perGame);
    const rawMax = list.length * (cfg.base + cfg.speedBonus);
    let i = 0, raw = 0;
    show("play"); say(GAME.rounds[2].go);

    const next = () => {
      if (i >= list.length) return finishRound(2, raw, rawMax);
      const p = list[i]; setHud(2, i, list.length);
      const tokens = p.text.split(/\s+/);
      const find = w => tokens.findIndex(t => norm(t) === norm(w));
      const target = find(p.word);
      // vier markierte Wörter: das gesuchte + drei Ablenkungen
      let cands = (p.decoys || []).map(find).filter(x => x >= 0 && x !== target);
      if (cands.length < 3){
        const extra = tokens.map((t, idx) => idx).filter(idx => idx !== target && !cands.includes(idx) && norm(tokens[idx]).length > 4);
        cands = cands.concat(shuffle(extra)).slice(0, 3);
      }
      const marked = new Set([target, ...cands.slice(0, 3)]);
      let answered = false, chosen = null;

      const card = h("div", { class: "card prompt words" });
      const btns = [];
      tokens.forEach((tok, idx) => {
        if (marked.has(idx)){
          const b = h("button", { class: "word cand" + (i === 0 ? " hint" : ""), type: "button", onclick: () => choose(idx) }, tok);
          btns[idx] = b; card.append(b, " ");
        } else {
          card.append(h("span", { class: "plain", text: tok }), " ");
        }
      });
      const confirm = h("button", { class: "btn primary", type: "button", disabled: "", onclick: () => resolve(chosen) }, "Wort auswählen");
      const after = h("div", { class: "after" }, confirm);
      stage(h("p", { class: "eyebrow", text: "Tippen Sie ein markiertes Wort an" }),
            h("p", { class: "question small", text: "Welches Wort ist zu ungenau?" }),
            card, after);

      function choose(idx){
        if (answered) return;
        chosen = idx;
        btns.forEach(b => b && b.classList.remove("sel", "hint"));
        btns[idx].classList.add("sel");
        confirm.disabled = false;
        confirm.textContent = `„${tokens[idx].replace(/^[^\p{L}\d]+|[^\p{L}\d]+$/gu, "")}“ prüfen`;
        reveal(confirm);
      }

      function resolve(idx){
        if (answered) return; answered = true;
        const t = timer.stop();
        btns.forEach(b => b && (b.disabled = true, b.classList.remove("hint")));
        const ok = idx === target;
        if (ok) raw += cfg.base + cfg.speedBonus * speedFactor(t, cfg.graceMs, cfg.limitMs);
        if (btns[target]) { btns[target].classList.remove("sel"); btns[target].classList.add("right"); }
        if (idx !== null && !ok) { btns[idx].classList.remove("sel"); btns[idx].classList.add("wrong"); }
        card.classList.add(ok ? "ok" : "bad");
        const nextBtn = h("button", { class: "btn primary", type: "button", onclick: () => { i++; next(); } },
            i + 1 < list.length ? "Nächster Prompt" : "Zum Ergebnis");
        after.replaceChildren(
          h("p", { class: "verdict show" + (ok ? "" : " badv") }, h("strong", { text: `„${p.word}“ – ` }), p.why),
          nextBtn);
        reveal(nextBtn);
        idleTimer();
        say(idx === null ? pick(D.timeout) : ok ? pick(D.correct) : pick(D.wrong));
      }
      startTimer(cfg.limitMs, () => resolve(chosen === null ? null : chosen));
    };
    next();
  }

  const ROUNDS = [startRound1, startRound2, startRound3];

  /* ---------- Runde abschliessen: Rohpunkte -> Rundenpunkte ---------- */
  function finishRound(r, raw, rawMax){
    stopTimer();
    state.scores[r] = Math.round(S.roundMax[r] * Math.min(1, raw / rawMax));
    if (r < ROUNDS.length - 1) showIntro(r + 1); else showEnd();
  }

  /* ---------- Intro / Zwischenstand ---------- */
  function showIntro(r){
    const prev = $("#intro-prev");
    prev.replaceChildren();
    let devilText = GAME.rounds[r].devil;
    if (r > 0){
      const got = state.scores[r - 1], max = S.roundMax[r - 1], ratio = got / max;
      prev.append(h("div", { class: "result-strip" },
        h("span", { text: `Runde ${r}: ${GAME.rounds[r - 1].title}` }),
        h("b", {}, String(got), h("small", { text: ` / ${max}` }))));
      devilText = (ratio >= .8 ? D.roundGood : ratio >= .5 ? D.roundMid : D.roundBad) + " " + devilText;
    } else {
      devilText = D.welcome + " " + devilText;
    }
    $("#intro-step").textContent = `Runde ${r + 1} von ${ROUNDS.length}`;
    $("#intro-title").textContent = GAME.rounds[r].title;
    $("#intro-text").textContent = GAME.rounds[r].text;
    const ex = GAME.rounds[r].example, exBox = $("#intro-example");
    exBox.replaceChildren();
    if (ex) exBox.append(
      h("p", { class: "ex-label", text: "Beispiel" }),
      h("p", { class: "ex-line" }, `„${ex.before} `, h("mark", { text: ex.word }), ` ${ex.after}“`),
      h("p", { class: "ex-better" }, "Besser: ", h("strong", { text: `„${ex.better}“` })));
    $("#btn-go").onclick = () => ROUNDS[r]();
    show("intro");
    say(devilText, $("#intro-devil"));
  }

  /* ---------- Ende ---------- */
  async function showEnd(){
    const total = Math.min(100, sumScores());
    const tier = GAME.titles.find(t => total >= t.min) || GAME.titles[GAME.titles.length - 1];
    $("#end-title").textContent = tier.title;
    $("#end-nick").textContent = state.name;
    $("#end-breakdown").replaceChildren(...GAME.rounds.map((r, idx) =>
      h("div", {}, h("b", { text: `${state.scores[idx]}/${S.roundMax[idx]}` }), r.title)));
    show("end");
    say(tier.devil, $("#end-devil"));
    countUp($("#end-score"), total);
    const entry = await saveScore(state.name, total);
    renderBoard($("#board-end"), await loadScores(), entry && entry.id);
  }

  function countUp(el, target){
    const t0 = performance.now(), dur = 1100;
    const step = now => {
      const p = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * e);
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  function renderBoard(ol, list, highlightId){
    ol.replaceChildren();
    if (!list.length){ ol.append(h("li", { class: "empty", text: T.leaderboardEmpty })); return; }
    list.forEach((e, idx) => ol.append(
      h("li", { class: e.id === highlightId ? "me" : "" },
        h("span", { class: "rk", text: `${idx + 1}.` }),
        h("span", { class: "nm", text: e.name }),
        h("span", { class: "sc", text: `${e.score}` }))));
  }

  /* ---------- Zum Mitnehmen: 5 Zutaten + markiertes Beispiel ---------- */
  function renderTakeaway(){
    const K = GAME.takeaway;
    $("#end-takeaway").replaceChildren(
      h("p", { class: "eyebrow", text: K.eyebrow }),
      h("h3", { text: K.title }),
      h("ol", { class: "ingredients" }, K.items.map((it, idx) =>
        h("li", {},
          h("span", { class: "ing-n", text: String(idx + 1) }),
          h("span", { class: "ing-k", text: it.key }),
          h("span", { class: "ing-q", text: it.q })))),
      h("p", { class: "ing-label", text: K.exampleLabel }),
      h("p", { class: "ing-example" }, K.example.map(([tag, txt]) => tag
        ? [h("span", { class: "seg" }, h("span", { class: "tag", text: tag }), txt), " "]
        : [txt, " "])),
      h("p", { class: "hint", text: K.hint }));
  }

  /* ---------- Start ---------- */
  function startGame(){
    const input = $("#nick");
    const name = input.value.replace(/\s+/g, " ").trim().slice(0, 20);
    if (name.length < 2){
      input.focus();
      input.style.borderColor = "var(--bad)";
      input.placeholder = "Bitte zuerst einen Nickname eingeben";
      return;
    }
    input.style.borderColor = "";
    state.name = name;
    state.scores = [0, 0, 0];
    showIntro(0);
  }


  /* ---------- Initialisierung ---------- */
  document.querySelectorAll("[data-text]").forEach(el => { el.textContent = T[el.dataset.text] || ""; });
  $("#nick").placeholder = T.namePlaceholder;
  $("#btn-start").addEventListener("click", startGame);
  $("#nick").addEventListener("keydown", e => { if (e.key === "Enter") startGame(); });
  $("#btn-again").addEventListener("click", () => { state.scores = [0, 0, 0]; showIntro(0); });
  loadScores().then(list => renderBoard($("#board-start"), list));
  renderTakeaway();

  // Datenprüfung für Redakteure: meldet in der Konsole, wenn ein Lösungswort fehlt oder doppelt ist
  GAME.round3.prompts.forEach(p => {
    const n = p.text.split(/\s+/).filter(t => norm(t) === norm(p.word)).length;
    if (n !== 1) console.warn(`Runde 3: Wort „${p.word}“ kommt ${n}× vor in: ${p.text}`);
    (p.decoys || []).forEach(d => {
      const m = p.text.split(/\s+/).filter(t => norm(t) === norm(d)).length;
      if (m !== 1) console.warn(`Runde 3: Ablenk-Wort „${d}“ kommt ${m}× vor in: ${p.text}`);
    });
  });

  // Schnee: gleicher wie auf der Karte (schnee.js)
  if (window.AMSchnee){
    const snow = window.AMSchnee($("#snow"), () => ({ w: window.innerWidth, h: window.innerHeight }));
    snow.init(); snow.start();
    let rt = null, lastW = innerWidth, lastH = innerHeight;
    window.addEventListener("resize", () => {
      clearTimeout(rt);
      rt = setTimeout(() => {
        if (innerWidth === lastW && innerHeight === lastH) return;
        lastW = innerWidth; lastH = innerHeight;
        snow.init(); if (!document.hidden) snow.start();
      }, 150);
    });
    document.addEventListener("visibilitychange", () => document.hidden ? snow.stop() : snow.start());
  }
})();
