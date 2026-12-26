const REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// ---------- Hero: Ideen-Blasen ----------
// Ersetzen die laufenden Zeilen. Zehn Begriffe schweben in zwei Bändern über
// und unter dem Inhalt (auf dem Handy: eine wischbare Chip-Reihe). Klick
// übernimmt den Begriff in die Anfrage, "Andere Ideen" würfelt neu.
(function initHeroIdeas() {
const wrap = document.getElementById("hero-ideas");
const mobile = document.getElementById("hero-ideas-mobile");
if (!wrap && !mobile) return;

const rows = [
// Halter & Ständer
["Zahnbürstenhalter", "Handyständer", "Kopfhörerhalter", "Tabletständer", "Fernbedienungshalter", "Brillenhalter", "Flaschenhalter", "Stifthalter", "Kopfhörerständer", "Ladekabel-Halter"],
// Organizer & Ordnung
["Schreibtisch-Organizer", "Schubladen-Einsatz", "Sortierbox", "Kabelbox", "Werkzeug-Organizer", "Kosmetik-Organizer", "Besteckeinsatz", "Schraubensortierer", "Briefablage", "Make-up-Halter"],
// Ersatzteile & Reparatur
["Ersatzknopf", "Möbelgleiter", "Schubladengriff", "Gehäusedeckel", "Ersatzclip", "Ersatz-Zahnrad", "Batteriefachdeckel", "Standfuss", "Distanzhalter", "Kurbelgriff"],
// Küche & Haushalt
["Gewürzregal", "Küchenrollenhalter", "Eierbecher", "Untersetzer", "Serviettenhalter", "Tubenquetscher", "Flaschenöffner", "Vorratsdosen-Deckel", "Messerhalter", "Kaffeekapsel-Halter"],
// Büro & Technik
["Monitorerhöhung", "Laptopständer", "Ladestation", "Kabeldurchführung", "Kabelhalter", "Handyhalter fürs Auto", "Webcam-Halter", "Headset-Haken", "USB-Hub-Halter", "Notizzettel-Box"],
// Hobby & Gaming
["Würfelturm", "Brettspiel-Organizer", "Kartenhalter", "Controller-Halter", "Miniatur-Figuren", "Cosplay-Teile", "Modellbau-Teile", "Displayständer", "Vinyl-Halter", "Würfel-Tablett"],
// Garten & Deko
["Pflanzenschild", "Übertopf", "Vogelhaus", "Kräutertopf", "Rankhilfe", "Gartenwerkzeug-Halter", "Vase", "Bilderrahmen", "Windlicht", "Untersetzer-Set"],
// Persönliches & Geschenke
["Schlüsselanhänger", "Namensschild", "Keksausstecher", "Lesezeichen", "Initialen-Deko", "Schmuckständer", "Geschenkbox", "Tischkartenhalter", "Foto-Würfel", "Ringschale"],
];

// Plätze in Prozent: x/y Position, d = Tiefe (1 = vorne, bewegt sich stärker), s = Grösse
const SLOTS = [
{ x: 9, y: 16, d: 1, s: 1 }, { x: 27, y: 19, d: .65, s: .55 }, { x: 47, y: 16, d: .85, s: .8 },
{ x: 67, y: 19, d: .6, s: .5 }, { x: 88, y: 16, d: .9, s: .9 },
{ x: 8, y: 90, d: .9, s: .9 }, { x: 25, y: 94, d: .65, s: .55 }, { x: 45, y: 90, d: 1, s: 1 },
{ x: 66, y: 95, d: .6, s: .5 }, { x: 86, y: 90, d: .85, s: .8 },
];

const shuffle = (a) => a.map((v) => [Math.random(), v]).sort((p, q) => p[0] - q[0]).map((p) => p[1]);
// erst je ein Begriff pro Kategorie, dann der Rest zufällig -> bunte Mischung
function pick(n) {
const perRow = shuffle(rows).map((r) => r[Math.floor(Math.random() * r.length)]);
const rest = shuffle(rows.flat().filter((t) => !perRow.includes(t)));
return perRow.concat(rest).slice(0, n);
}

function bubble(term, i, slot) {
const el = document.createElement("button");
el.type = "button";
el.className = "idea";
el.textContent = term;
el.style.setProperty("--i", i);
if (slot) {
el.style.setProperty("--x", slot.x); el.style.setProperty("--y", slot.y);
el.style.setProperty("--d", slot.d); el.style.setProperty("--s", slot.s);
}
return el;
}

function renderIdeas() {
const terms = pick(SLOTS.length);
if (wrap) { wrap.innerHTML = ""; terms.forEach((t, i) => wrap.appendChild(bubble(t, i, SLOTS[i]))); }
if (mobile) { mobile.innerHTML = ""; terms.forEach((t, i) => mobile.appendChild(bubble(t, i))); }
}
renderIdeas();

const onPick = (e) => {
const item = e.target.closest(".idea");
if (!item) return;
document.dispatchEvent(new CustomEvent("skv:idea", { detail: item.textContent.trim() }));
};
if (wrap) wrap.addEventListener("click", onPick);
if (mobile) mobile.addEventListener("click", onPick);

const btn = document.getElementById("idea-shuffle");
if (btn) btn.addEventListener("click", () => {
const current = document.querySelectorAll(".idea");
if (REDUCED || !current.length) { renderIdeas(); return; }
current.forEach((el) => el.classList.add("is-leaving"));
setTimeout(renderIdeas, 380);
});

// Parallaxe: Logo und Blasen folgen der Maus leicht, je nach Tiefe unterschiedlich stark
const hero = document.querySelector(".hero");
if (hero && !REDUCED && window.matchMedia("(hover: hover)").matches) {
hero.addEventListener("pointermove", (e) => {
const r = hero.getBoundingClientRect();
const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
hero.style.setProperty("--px", (x * -22).toFixed(1));
hero.style.setProperty("--py", (y * -16).toFixed(1));
});
hero.addEventListener("pointerleave", () => { hero.style.setProperty("--px", 0); hero.style.setProperty("--py", 0); });
}
})();

// ---------- Navigation: kompakter beim Scrollen, aktiver Abschnitt markiert ----------
(function initNav() {
const nav = document.getElementById("nav");
if (!nav) return;
const onScroll = () => nav.classList.toggle("is-scrolled", window.scrollY > 40);
onScroll();
window.addEventListener("scroll", onScroll, { passive: true });
const links = [...nav.querySelectorAll(".nav-links a")];
if (!links.length || !("IntersectionObserver" in window)) return;
const byId = new Map(links.map((a) => [a.getAttribute("href").slice(1), a]));
const io = new IntersectionObserver((entries) => {
entries.forEach((en) => {
if (!en.isIntersecting) return;
links.forEach((a) => a.classList.remove("is-active"));
const a = byId.get(en.target.id);
if (a) a.classList.add("is-active");
});
}, { rootMargin: "-40% 0px -55% 0px" });
byId.forEach((_, id) => { const sec = document.getElementById(id); if (sec) io.observe(sec); });
})();

// ---------- Tilt: Karten neigen sich leicht zur Maus (echte Tiefe statt Hover-Farbe) ----------
(function initTilt() {
if (REDUCED || !window.matchMedia("(hover: hover)").matches) return;
document.querySelectorAll(".tilt").forEach((el) => {
const max = parseFloat(el.dataset.tilt) || 5;
el.addEventListener("pointermove", (e) => {
const r = el.getBoundingClientRect();
const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
el.style.setProperty("--rx", (x * max).toFixed(2));
el.style.setProperty("--ry", (-y * max).toFixed(2));
});
el.addEventListener("pointerleave", () => { el.style.setProperty("--rx", 0); el.style.setProperty("--ry", 0); });
});
})();

// ---------- Überschriften: Wörter laufen einzeln ein ----------
(function initSplit() {
if (REDUCED) return;
document.querySelectorAll(".split").forEach((el) => {
let i = 0;
const walk = (node) => {
[...node.childNodes].forEach((n) => {
if (n.nodeType === 3) {
const frag = document.createDocumentFragment();
n.textContent.split(/(\s+)/).forEach((part) => {
if (!part) return;
if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
const sp = document.createElement("span");
sp.className = "w"; sp.style.setProperty("--i", i++); sp.textContent = part;
frag.appendChild(sp);
});
n.replaceWith(frag);
} else if (n.nodeType === 1 && n.tagName !== "BR") walk(n);
});
};
walk(el);
el.classList.add("is-split");
});
})();

// ---------- Zahlen im Stat-Band hochzählen ----------
(function initCounters() {
const nums = document.querySelectorAll(".stat-num");
if (!nums.length || !("IntersectionObserver" in window)) return;
if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
const fmt = (n) => n.toLocaleString("de-CH").replace(/[\u2019,]/g, "'");
const run = (el) => {
const raw = el.textContent.trim();
const target = parseInt(raw.replace(/[^\d]/g, ""), 10);
if (!Number.isFinite(target)) return;
const suffix = raw.replace(/[\d'\u2019.,\s]/g, "");
const t0 = performance.now(), dur = 1100;
const tick = (now) => {
const p = Math.min(1, (now - t0) / dur);
el.textContent = fmt(Math.round(target * (1 - Math.pow(1 - p, 3)))) + suffix;
if (p < 1) requestAnimationFrame(tick);
};
requestAnimationFrame(tick);
};
const io = new IntersectionObserver(
(entries) => entries.forEach((en) => { if (en.isIntersecting) { run(en.target); io.unobserve(en.target); } }),
{ threshold: 0.6 }
);
nums.forEach((n) => io.observe(n));
})();

// ---------- FAQ accordion ----------
(function initFaq() {
document.querySelectorAll(".faq-item").forEach((item) => {
const btn = item.querySelector(".faq-question");
const answer = item.querySelector(".faq-answer");
answer.style.height = "0px";
btn.addEventListener("click", () => {
const opening = !item.classList.contains("open");
item.classList.toggle("open", opening);
answer.style.height = opening ? answer.scrollHeight + "px" : "0px";
});
});
})();

// ---------- scroll reveal ----------
(function initReveal() {
const targets = document.querySelectorAll(".reveal, .split, .process-wrap");
if (!("IntersectionObserver" in window) || targets.length === 0) {
targets.forEach((el) => el.classList.add("in-view"));
return;
}
const observer = new IntersectionObserver(
(entries) => {
entries.forEach((entry) => {
if (entry.isIntersecting) {
entry.target.classList.add("in-view");
observer.unobserve(entry.target);
}
});
},
{ threshold: 0.15, rootMargin: "0px 0px -60px 0px" }
);
targets.forEach((el) => observer.observe(el));

// Bei schnellem Scrollen (Trackpad-Fling) kann ein Element am Observer vorbei-
// rutschen, ohne je zu schneiden -> alles, was schon oberhalb der Sichtkante
// liegt, nachträglich einblenden.
const pending = new Set(targets);
let ticking = false;
window.addEventListener("scroll", () => {
if (ticking) return;
ticking = true;
requestAnimationFrame(() => {
ticking = false;
pending.forEach((el) => {
if (el.classList.contains("in-view")) { pending.delete(el); return; }
if (el.getBoundingClientRect().top < window.innerHeight - 40) { el.classList.add("in-view"); observer.unobserve(el); pending.delete(el); }
});
});
}, { passive: true });
})();

// ---------- Druckstunden: waechst taeglich weiter ----------
// Basiswert und -datum stehen im HTML; seither kommen im Schnitt HOURS_PER_DAY
// Stunden pro Tag dazu. Ohne JS bleibt schlicht der Basiswert stehen.
const HOURS_PER_DAY = 2;  // Schnitt der letzten sieben Wochen
(function initPrintHours() {
const el = document.querySelector("[data-hours-base]");
if (!el) return;
const base = parseInt(el.dataset.hoursBase, 10);
const start = Date.parse(el.dataset.hoursFrom + "T00:00:00");
if (!Number.isFinite(base) || Number.isNaN(start)) return;
const days = Math.max(0, Math.floor((Date.now() - start) / 86400000));
el.textContent = String(base + days * HOURS_PER_DAY).replace(/\B(?=(\d{3})+(?!\d))/g, "'");
})();

// ---------- hero: Timelapses in Endlosschleife, mit Crossfade ----------
// Beliebig viele Clips: pro Video eine <video class="hero-clip"> in #hero-media,
// der erste traegt zusaetzlich "is-current". Die Reihenfolge ist die Schleife.
(function initHeroClips() {
const clips = document.querySelectorAll("#hero-media .hero-clip");
if (clips.length < 2) return;

let current = 0;
const next = () => (current + 1) % clips.length;

// den naechsten Clip laden, sobald der laufende zur Haelfte durch ist
clips.forEach((clip) => {
clip.addEventListener("timeupdate", () => {
if (!clip.duration || clip.currentTime < clip.duration / 2) return;
const upcoming = clips[next()];
if (upcoming.preload === "none") {
upcoming.preload = "auto";
upcoming.load();
}
});

clip.addEventListener("ended", () => {
const upcoming = clips[next()];
upcoming.currentTime = 0;
const play = upcoming.play();
if (play) play.catch(() => {});
upcoming.classList.add("is-current");
clip.classList.remove("is-current");
current = next();
});
});
})();

// ---------- request form ----------
(function initRequestForm() {
const mount = document.getElementById("request-form");
if (!mount) return;

const INK = "#14213A";
const MUTED = "#55657C";
const ACCENT = "#2E68AE";

// ===== Auftragsnummer-Konfiguration =====
// Nach dem Deployen des Google Apps Scripts (siehe auftragsnummer.gs) hier die
// Web-App-URL eintragen. Solange dieses Feld leer ist ODER der Server nicht
// erreichbar ist, wird eine klar markierte provisorische Nummer (SKV-JAHR-Pxxx)
// erzeugt – diese ist NICHT fortlaufend und dient nur als Notlösung.
const ORDER_NUMBER_ENDPOINT = "https://script.google.com/macros/s/AKfycbytNMII6Emuk3LqKDG3DLNKBRjD94b5UcWeX1wN2PHt6UuQQl2_pcY7AsJ4Dj_pE5f5ww/exec";

// ===== Filament-Bestand (Sync mit dem Dashboard) =====
// Read-only Endpoint des Dashboards. Liefert nur vorrätige Farben je Material.
// Ist er erreichbar, ersetzen seine Farben die unten hardcodierten Defaults;
// sonst bleiben die Defaults (MATERIALS) als Fallback bestehen.
const FILAMENT_ENDPOINT = "https://skuvert-dashboard.vercel.app/api/filament";
let inventory = null; // { PLA:[{n,h,l}], PETG:[...], ... } sobald geladen (l = Vorratsstufe, siehe STOCK_LEVELS)

function loadInventory() {
if (!FILAMENT_ENDPOINT) return;
fetch(FILAMENT_ENDPOINT)
.then((r) => (r.ok ? r.json() : null))
.then((d) => {
if (d && d.materials) {
inventory = d.materials;
if (s.stepId === "material") render(); // schon offen? aktualisieren
}
})
.catch(() => {}); // offline -> Fallback auf Defaults
}

// kleiner Helfer: Inline-SVG-Icon aus dem Sprite (kein Emoji mehr)
function svg(id) { return `<svg class="icon"><use href="#${id}"/></svg>`; }

// ===== Auftragstyp =====
// Kein eigener Schritt mehr – wird direkt aus der Menge abgeleitet
// (ab SERIES_MIN Stück = Kleinserie: Rechnung möglich, alle Farben bestellbar).
const SERIES_MIN = 7;
function qtyNum() { const n = parseInt(s.qty, 10); return Number.isFinite(n) && n > 0 ? n : 1; }
function isSeries() { return qtyNum() >= SERIES_MIN; }
function orderTypeLabel() { return isSeries() ? `Kleinserie (${qtyNum()} Stück)` : "Einzelauftrag"; }

// ===== Zahlungsmethoden =====
// Basis gilt für Einzelaufträge; Kleinserien erhalten zusätzlich "Rechnung".
// "Zahlungslink" = Sammel-Option: nach der Bestätigung kommt ein Link,
// über den mit Karte, Apple/Google Pay oder Klarna bezahlt werden kann
// (Anbietername bewusst nicht genannt – Kunden kennen ihn oft nicht).
const PAY_BASE = [
{ key: "link", label: "Zahlungslink – Karte, Apple/Google Pay, Klarna u. a. (nach Bestätigung)", title: "Zahlungslink", sub: "Karte, Apple Pay, Google Pay oder Klarna. Den Link bekommst du nach der Bestätigung." },
];
const PAY_INVOICE = { key: "invoice", label: "Rechnung (Zahlung nach Erhalt)", title: "Rechnung", sub: "Zahlung nach Erhalt der Ware, Zahlungsziel 14 Tage." };
const INVOICE_TEXT = "Ich bestätige verbindlich, dass ich mich mit Absenden dieser Anfrage zur Zahlung der Rechnung nach Erhalt der Ware verpflichte, sofern das Angebot von mir bestätigt wurde. Zahlungsziel: 14 Tage nach Rechnungsstellung.";
function paymentOptions() { return isSeries() ? [...PAY_BASE, PAY_INVOICE] : PAY_BASE; }
function payLabel(key) { const f = [...PAY_BASE, PAY_INVOICE].find((p) => p.key === key); return f ? f.label : "-"; }

// Preisbausteine: Konstruktionsaufwand (einmalig) + Druckkosten (pro Stück).
// "Komplett-Paket" = beides, deshalb werden dort beide Stufen abgefragt.
// price = Basispreis der Konstruktion für ein mittelgrosses Objekt. Die Grösse
// skaliert ihn über SIZES[].dsf: gleicher Aufwand, grösseres Teil = mehr Arbeit
// (Wandstärken, Passungen, Druckbett-Aufteilung) und damit teurer.
const COMPLEXITY = [
{ level: 1, label: "Einfach", sub: "Halter, flache Teile", price: 8 },
{ level: 2, label: "Mittel", sub: "Gewinde, Clips, mehrteilig", price: 30 },
{ level: 3, label: "Komplex", sub: "Mechanik, organische Formen", price: 58 },
{ level: 4, label: "Sehr Komplex", sub: "Baugruppen, Ingenieur", price: 110 },
];
// price = Druckpreis pro Stück, folgt dem realen Materialverbrauch
// (Kantenlänge verdoppelt -> rund vier- bis achtfaches Gewicht).
// dsf = Grössenfaktor auf den Konstruktionspreis.
const SIZES = [
{ level: 1, label: "Mini", sub: "bis 3 cm – Anhänger, Clips", price: 2, dsf: 0.75 },
{ level: 2, label: "Klein", sub: "bis 6 × 6 × 6 cm", price: 7, dsf: 0.85 },
{ level: 3, label: "Mittel", sub: "bis 12 × 12 × 12 cm", price: 13, dsf: 1 },
{ level: 4, label: "Gross", sub: "bis 18 × 18 × 18 cm", price: 35, dsf: 1.25 },
{ level: 5, label: "Riesig", sub: "bis 25 × 25 × 25 cm", price: 85, dsf: 1.5 },
// Ein Teil, das grösser als das Druckbett ist -> wird geteilt gedruckt und
// verklebt. Kein Richtpreis, sondern Einzelprüfung.
{ level: 0, label: "Variabel / Übergrösse", sub: "ein Teil über 25 cm – auf Anfrage", custom: true },
];

// ===== Preisformel =====
// Total = max(Mindestpreis, Konstruktion × Grössenfaktor + Bearbeitungspauschale + Druck × Menge − Mengenrabatt)
const MIN_PRICE = 15;   // Mindestauftragswert, sobald Konstruktionsaufwand dazukommt
const SETUP_FEE = 5;    // Bearbeitung, Slicen, Verpacken – einmal pro Druckauftrag
const MATERIAL_FACTOR = { PLA: 1, PETG: 1.15, ABS: 1.2, TPU: 1.35 };
const COLOR_FACTOR = 0.15; // je zusätzliche Farbe (Filamentwechsel + Purge-Abfall)
// Rabatt steigt mit der Stückzahl, gedeckelt bei 15 %. Gilt nur auf den Druckanteil.
function qtyDiscount(q) { return q >= 11 ? 0.15 : q >= 6 ? 0.1 : q >= 3 ? 0.05 : 0; }

// Die Grösse wird immer abgefragt: sie bestimmt den Druckpreis UND über dsf den
// Konstruktionsaufwand. needsPrint() steuert nur noch die Druck-/Materialkosten.
function needsPrint() { return s.service !== "design"; }
function needsComplexity() { return s.service !== "print"; }
// Konstruktionspreis = Basispreis × Grössenfaktor, auf 50 Rappen gerundet.
function designPrice() {
const c = selComplexity(), z = selSize();
if (!c) return 0;
return Math.round(c.price * (z && z.dsf ? z.dsf : 1) * 2) / 2;
}
// Teile aus einem Generator haben statt einer Stufe ein bekanntes Gewicht und eine Druckzeit (Preis: generator-preis.js).
function selSize() {
if (s.gen) return { level: 0, label: `Teile aus dem Generator, ca. ${Math.round(s.gen.g / 5) * 5} g`, price: window.skvPreis.druck(s.gen), dsf: 1 };
return s.sizeIdx === null ? null : SIZES[s.sizeIdx];
}
function selComplexity() { return s.complexIdx === null ? null : COMPLEXITY[s.complexIdx]; }
// Übergrösse gewählt -> kein berechneter Preis, sondern "auf Anfrage".
function isCustomSize() { const z = selSize(); return !!(z && z.custom); }
// Reiner Druck eines Klein- oder Miniteils: hier faellt kein Konstruktions-
// aufwand an und der Auftrag ist in Minuten erledigt, darum gilt der
// Mindestauftragswert nicht. Mini landet so bei 7.–, Klein bei 12.–.
// Teile aus einem Generator rechnen nach Gewicht und Druckzeit, auch ohne Mindestwert.
function minPrice() {
const z = selSize();
return s.service === "print" && z && (s.gen || z.level === 1 || z.level === 2) ? 0 : MIN_PRICE;
}
// Alle preisrelevanten Stufen gewählt?
function priceKnown() {
if (!s.service) return false;
if (!selSize()) return false;
if (needsComplexity() && s.complexIdx === null) return false;
return true;
}

const SERVICES = [
{ key: "design", icon: "icon-pen", title: "Nur Design", desc: "Wir erstellen ein 3D-Modell nach deinen Vorgaben inklusive kommerzieller Lizenz. Du erhältst die fertigen Dateien zum selbst Drucken." },
{ key: "print", icon: "icon-printer", title: "Nur 3D-Druck", desc: "Du lieferst das 3D-Modell, wir drucken es auf unserem Bambu Lab-System in Topqualität und schicken es dir zu." },
{ key: "both", icon: "icon-layers", title: "Komplett-Paket", desc: "Von der Skizze zum fertigen Druck, wir übernehmen Design und Produktion. Du erhältst das fertige Objekt direkt zu dir nach Hause." },
];

const SVC_LABEL = {
design: "Nur Design (inkl. kommerz. Lizenz)",
print: "Nur 3D-Druck",
both: "Komplett-Paket (Design + Druck)",
};

const MATERIALS = {
PLA: {
desc: "Universalmaterial – ideal für Dekoartikel, Prototypen und Alltagsgegenstände. Grosse Farbauswahl, einfach zu drucken.",
colors: [
{ n: "Schwarz", h: "#1a1a1a" }, { n: "Grau", h: "#9ca3af" }, { n: "Weiss", h: "#f0f0f0" },
{ n: "Blau", h: "#2563eb" }, { n: "Dunkelblau", h: "#1e3a8a" }, { n: "Hellblau", h: "#7dd3fc" },
{ n: "Türkis", h: "#14b8a6" },
{ n: "Rot", h: "#e02020" }, { n: "Orange", h: "#f97316" }, { n: "Hellorange", h: "#fdba74" },
{ n: "Gelb", h: "#facc15" }, { n: "Braun", h: "#92400e" }, { n: "Grün", h: "#16a34a" },
{ n: "Silber", h: "#c8c8c8" }, { n: "Gold", h: "#d4af37" },
],
},
PETG: {
desc: "Stabiler, leicht flexibler Kunststoff mit guter Hitze- und Feuchtigkeitsbeständigkeit. Ideal für funktionale Teile.",
colors: [
{ n: "Grau", h: "#9ca3af" }, { n: "Schwarz", h: "#1a1a1a" }, { n: "Dunkelgrün", h: "#14532d" },
{ n: "Durchsichtig", h: "repeating-conic-gradient(#e2e8f0 0% 25%, #ffffff 0% 50%) 50% / 10px 10px" },
{ n: "Misty Blue", h: "#9db4c0" },
],
},
TPU: { desc: "Flexibles, gummiartiges Material – ideal für Schutzhüllen, Dichtungen, Griffstücke und alles was Nachgeben soll.", colors: [{ n: "Schwarz", h: "#1a1a1a" }, { n: "Grau", h: "#9ca3af" }] },
ABS: { desc: "UV- und wetterbeständig – für Aussenanwendungen, Schilder und alles, was Sonne, Regen und Temperaturwechsel standhält.", colors: [{ n: "Schwarz", h: "#1a1a1a" }, { n: "Weiss", h: "#f0f0f0" }] },
};

// Grobe Vorratsstufe je Farbe. Das Dashboard liefert nur diese Stufe (l), nie
// Gramm oder Spulen. Fehlt sie (Fallback-Farben), wird nichts angezeigt.
const STOCK_LEVELS = { 1: "Nur noch wenig", 2: "Mittlerer Vorrat", 3: "Viel vorrätig" };
function stockBars(level) {
return `<span class="stock-bars l${level}" aria-hidden="true">${[1, 2, 3].map((i) => `<i${i <= level ? ' class="on"' : ""}></i>`).join("")}</span>`;
}

// Effektive Materialliste: vorrätige Farben aus dem Dashboard, sonst Defaults.
// Beschreibung (desc) bleibt immer statisch aus MATERIALS.
function effectiveMaterials() {
const out = {};
for (const m of Object.keys(MATERIALS)) {
const colors = inventory && Array.isArray(inventory[m]) ? inventory[m] : MATERIALS[m].colors;
out[m] = { desc: MATERIALS[m].desc, colors };
}
return out;
}
// Welche Material-Chips im Formular sichtbar sind:
// Einzelauftrag -> nur Materialien mit vorrätiger Farbe; Kleinserie -> alle
// (Wunschfarbe kann bestellt werden, auch wenn nichts am Lager ist).
function materialList() {
const all = Object.keys(MATERIALS);
if (isSeries()) return all;
const mats = effectiveMaterials();
const inStock = all.filter((m) => mats[m].colors.length > 0);
return inStock.length ? inStock : all;
}

// Bestellbare Farbpalette je Material (deutsche Namen, offizielle Hex-Werte).
// Bei Kleinserie: alles hieraus, was NICHT am Lager ist, erscheint als
// "auf Bestellung". Beim Einzelauftrag gilt nur der Lagerbestand.
const PALETTE = {
PLA: [
{ n: "Weiss", h: "#FFFFFF" }, { n: "Beige", h: "#F7E6DE" }, { n: "Hellgrau", h: "#D1D3D5" },
{ n: "Silber", h: "#A6A9AA" }, { n: "Grau", h: "#8E9089" }, { n: "Blaugrau", h: "#5B6579" },
{ n: "Dunkelgrau", h: "#545454" }, { n: "Schwarz", h: "#000000" }, { n: "Magenta", h: "#EC008C" },
{ n: "Pink", h: "#F55A74" }, { n: "Knallpink", h: "#F5547C" }, { n: "Weinrot", h: "#9D2235" },
{ n: "Rot", h: "#C12E1F" }, { n: "Orange", h: "#FF6A13" }, { n: "Dunkelorange", h: "#FF9016" },
{ n: "Gold", h: "#E4BD68" }, { n: "Sonnengelb", h: "#FEC600" }, { n: "Gelb", h: "#F4EE2A" },
{ n: "Hellgrün", h: "#BECF00" }, { n: "Grün", h: "#00AE42" }, { n: "Tannengrün", h: "#3F8E43" },
{ n: "Türkis", h: "#00B1B7" }, { n: "Cyan", h: "#0086D6" }, { n: "Blau", h: "#0A2989" },
{ n: "Kobaltblau", h: "#0056B8" }, { n: "Violett", h: "#5E43B7" }, { n: "Indigo", h: "#482960" },
{ n: "Bronze", h: "#847D48" }, { n: "Kakaobraun", h: "#6F5034" }, { n: "Braun", h: "#9D432C" },
],
PETG: [
{ n: "Weiss", h: "#FFFFFF" }, { n: "Dunkelbeige", h: "#DBC8B6" }, { n: "Grau", h: "#7F7E83" },
{ n: "Schwarz", h: "#000000" }, { n: "Rot", h: "#D6001C" }, { n: "Orange", h: "#FF671F" },
{ n: "Gelb", h: "#FCE300" }, { n: "Grün", h: "#009639" }, { n: "Tannengrün", h: "#034638" },
{ n: "Nebelblau", h: "#688197" }, { n: "Blau", h: "#0086D6" }, { n: "Dunkelblau", h: "#001489" },
{ n: "Dunkelbraun", h: "#4F2C1D" },
],
ABS: [
{ n: "Weiss", h: "#FFFFFF" }, { n: "Sandbeige", h: "#E8DBB7" }, { n: "Silber", h: "#87909A" },
{ n: "Schwarz", h: "#000000" }, { n: "Rot", h: "#D32941" }, { n: "Orange", h: "#FF6A13" },
{ n: "Gelb", h: "#FFC72C" }, { n: "Olivgrün", h: "#789D4A" }, { n: "Azurblau", h: "#489FDF" },
{ n: "Blau", h: "#0A2CA5" }, { n: "Dunkelblau", h: "#0C2340" }, { n: "Violett", h: "#AF1685" },
],
TPU: [
{ n: "Weiss", h: "#FFFFFF" }, { n: "Grau", h: "#898D8D" }, { n: "Schwarz", h: "#101820" },
{ n: "Rot", h: "#C8102E" }, { n: "Gelb", h: "#F3E600" }, { n: "Blau", h: "#0072CE" },
],
};

// Bestellbare Farben eines Materials = Palette ohne die bereits vorrätigen
// (Abgleich per Name, case-insensitive).
function orderableColors(material, stockColors) {
const inStock = new Set(stockColors.map((c) => c.n.trim().toLowerCase()));
return PALETTE[material].filter((c) => !inStock.has(c.n.toLowerCase()));
}

const initialState = {
stepId: "project", service: null, sizeIdx: null, complexIdx: null,
gen: null, // { g, h, art } Gramm, Druckstunden und Art (topf, deko, schild) aus einem Generator, ersetzt die Grössenstufe
name: "", description: "", qty: "1", material: "PLA", colors: [],
sign: [], // QR-Schild: [Farbe Schild, Farbe Code und Schrift], colors folgt daraus
firstName: "", lastName: "", email: "", phone: "", notes: "",
payment: "link", invoiceConfirmed: false,
delivery: null, // "pickup" | "ship" – nur bei Druck/Komplett-Paket
shipCompany: "", shipStreet: "", shipZip: "", shipCity: "", shipCountry: "Schweiz",
agb: false, sent: false, orderNo: null,
files: [], // File-Objekte aus dem Datei-Feld (nie per push ändern, immer neu zuweisen)
attachLink: null, // Link zur Anhang-Seite im Dashboard, sobald hochgeladen
attachFor: null, // Dateiliste (Signatur), zu der attachLink gehört
busy: "", // Text auf den Senden-Buttons während des Uploads
};
let s = { ...initialState };

// Reihenfolge der Schritte – "material" entfällt bei "Nur Design".
// "project" fasst Auftragstyp + Service in einem Schritt zusammen (5 -> 4 Schritte).
const STEP_LABEL = { project: "Projekt", model: "Modell", material: "Material", contact: "Kontakt" };
function steps() {
const list = ["project", "model"];
if (s.service !== "design") list.push("material");
list.push("contact");
return list;
}

function esc(str) {
return String(str).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

// ===== Auftragsnummer =====
async function reserveOrderNumber() {
if (s.orderNo) return s.orderNo;
if (ORDER_NUMBER_ENDPOINT) {
try {
const res = await fetch(ORDER_NUMBER_ENDPOINT, { method: "GET" });
const data = await res.json();
if (data && data.orderNo) { s.orderNo = String(data.orderNo); return s.orderNo; }
} catch (err) {
console.warn("Auftragsnummer-Server nicht erreichbar – nutze provisorische Nummer.", err);
}
}
s.orderNo = provisionalOrderNumber();
return s.orderNo;
}
function provisionalOrderNumber() {
const year = new Date().getFullYear();
const rnd = Math.floor(Math.random() * 900 + 100);
return `SKV-${year}-P${rnd}`;
}

// ===== AGB-/Datenschutz-Modal =====
const LEGAL_META = {
agb: { url: "agb.html", title: "Allgemeine Geschäftsbedingungen" },
datenschutz: { url: "datenschutz.html", title: "Datenschutzerklärung" },
};

function ensureLegalModalStyles() {
if (document.getElementById("skv-legal-modal-style")) return;
const st = document.createElement("style");
st.id = "skv-legal-modal-style";
st.textContent = `
.skv-modal-overlay { position: fixed; inset: 0; z-index: 1000; display: flex;
  align-items: center; justify-content: center; padding: 20px;
  background: rgba(20,33,58,0.45); backdrop-filter: blur(8px); animation: skvFade .22s ease; }
@keyframes skvFade { from { opacity: 0; } to { opacity: 1; } }
.skv-modal { width: min(720px, 100%); max-height: min(84vh, 900px); display: flex;
  flex-direction: column; background: #fff; border-radius: 24px; overflow: hidden;
  box-shadow: 0 30px 90px -20px rgba(20,33,58,0.4); animation: skvPop .3s cubic-bezier(.34,1.56,.64,1); }
@keyframes skvPop { from { transform: scale(.94) translateY(10px); opacity: 0; } to { transform: none; opacity: 1; } }
.skv-modal-head { display: flex; align-items: center; justify-content: space-between;
  gap: 16px; padding: 16px 20px; border-bottom: 1px solid #E3E7ED; background: #fff; }
.skv-modal-title { font-weight: 600; font-size: 16px; color: ${INK}; letter-spacing: -0.01em; }
.skv-modal-close { flex: none; width: 34px; height: 34px; border: none; cursor: pointer;
  border-radius: 50%; background: #F4F8FC; color: ${INK}; font-size: 22px; line-height: 1;
  display: flex; align-items: center; justify-content: center; transition: background .15s; }
.skv-modal-close:hover { background: #E7F0FA; }
.skv-modal-body { padding: 22px 24px 26px; overflow-y: auto; -webkit-overflow-scrolling: touch;
  color: #334155; font-size: 14.5px; line-height: 1.65; }
.skv-modal-body h1, .skv-modal-body h2 { font-size: 17px; font-weight: 700; color: ${INK};
  margin: 22px 0 8px; letter-spacing: -0.01em; }
.skv-modal-body h1:first-child, .skv-modal-body h2:first-child { margin-top: 0; }
.skv-modal-body h3 { font-size: 14.5px; font-weight: 700; color: ${INK}; margin: 16px 0 6px; }
.skv-modal-body p { margin: 0 0 12px; }
.skv-modal-body ul, .skv-modal-body ol { padding-left: 20px; margin: 0 0 14px;
  display: flex; flex-direction: column; gap: 6px; }
.skv-modal-body ul { list-style: disc; } .skv-modal-body ol { list-style: decimal; }
.skv-modal-body a { color: ${ACCENT}; font-weight: 600; }
.skv-modal-body strong { color: ${INK}; font-weight: 700; }
.skv-modal-loading { color: ${MUTED}; }
.order-no-badge { display: inline-flex; flex-direction: column; align-items: center; gap: 2px;
  margin: 4px auto 14px; padding: 12px 26px; border-radius: 999px;
  background: #E7F0FA; border: 1px solid #D4E4F5;
  font-size: 12px; letter-spacing: 0.08em; text-transform: uppercase; color: ${MUTED}; }
.order-no-badge strong { font-size: 20px; letter-spacing: 0.02em; text-transform: none;
  color: ${ACCENT}; font-weight: 700; }`;
document.head.appendChild(st);
}

function openLegalModal(which) {
const meta = LEGAL_META[which];
if (!meta) return;
ensureLegalModalStyles();

const overlay = document.createElement("div");
overlay.className = "skv-modal-overlay";
overlay.innerHTML = `<div class="skv-modal" role="dialog" aria-modal="true" aria-label="${esc(meta.title)}">
  <div class="skv-modal-head">
    <span class="skv-modal-title">${esc(meta.title)}</span>
    <button class="skv-modal-close" type="button" aria-label="Schliessen">&times;</button>
  </div>
  <div class="skv-modal-body"><p class="skv-modal-loading">Lädt …</p></div>
</div>`;
document.body.appendChild(overlay);
document.body.style.overflow = "hidden";

const bodyEl = overlay.querySelector(".skv-modal-body");
function close() {
overlay.remove();
document.body.style.overflow = "";
document.removeEventListener("keydown", onKey);
}
function onKey(e) { if (e.key === "Escape") close(); }
overlay.addEventListener("mousedown", (e) => { if (e.target === overlay) close(); });
overlay.querySelector(".skv-modal-close").addEventListener("click", close);
document.addEventListener("keydown", onKey);
overlay.querySelector(".skv-modal-close").focus();

fetch(meta.url)
.then((r) => { if (!r.ok) throw new Error("HTTP " + r.status); return r.text(); })
.then((html) => {
const doc = new DOMParser().parseFromString(html, "text/html");
const content = doc.querySelector(".legal-card") || doc.querySelector(".legal-main") || doc.body;
bodyEl.innerHTML = content.innerHTML;
bodyEl.querySelectorAll("a[href]").forEach((a) => { a.target = "_blank"; a.rel = "noopener"; });
})
.catch(() => {
bodyEl.innerHTML = `<p>Der Inhalt konnte hier nicht geladen werden.</p>
  <p><a href="${meta.url}" target="_blank" rel="noopener">${esc(meta.title)} in neuem Tab öffnen →</a></p>`;
});
}

const ON_REQUEST = "Preis auf Anfrage";
const isSign = () => !!s.gen && s.gen.art === "schild";
// Beim QR-Schild steckt die zweite Farbe schon im Preis des Generators.
const extraColors = () => (isSign() ? 0 : Math.max(0, s.colors.length - 1));
const SIGN_SLOTS = ["Schild", "Code und Schrift"];
function setSign(i, name) {
s.sign = [0, 1].map((k) => (k === i ? name : s.sign[k]) || "");
s.colors = s.sign.filter(Boolean);
}
// Was an den zwei Farben noch nicht stimmt. Handys lesen nur dunkle Codes auf hellem Grund zuverlässig.
function signProblem() {
const [a, b] = s.sign;
if (!a || !b) return "Bitte wähle eine Farbe für das Schild und eine für Code und Schrift.";
const all = [...effectiveMaterials()[s.material].colors, ...PALETTE[s.material]];
const lum = (n) => {
const h = (all.find((c) => c.n === n) || {}).h;
if (!/^#[0-9a-f]{6}$/i.test(h || "")) return null;
return [1, 3, 5].reduce((sum, p, i) => { const v = parseInt(h.slice(p, p + 2), 16) / 255; return sum + [0.2126, 0.7152, 0.0722][i] * (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4); }, 0);
};
const x = lum(a), y = lum(b);
if (a !== b && (x === null || y === null || (x + 0.05) / (y + 0.05) >= 3)) return "";
return "Mit diesen Farben kann ein Handy den Code schlecht lesen. Nimm für das Schild eine helle und für den Code eine deutlich dunklere Farbe.";
}
// Beträge im Schweizer Stil: 12.– statt 12.00, 20.50 bleibt 20.50.
function chf(v) { return v.toFixed(2).replace(/\.00$/, ".–"); }

// Aufschlüsselung des Preises – dieselbe Liste, die in der Sidebar und in der
// Anfrage-Mail steht. null, wenn (noch) nicht rechenbar.
function priceBreakdown() {
if (!priceKnown() || isCustomSize()) return null;
const rows = [];
let total = 0, saved = 0, discPct = 0;
if (needsComplexity()) {
const c = selComplexity(), z = selSize();
const v = designPrice();
rows.push({ k: `Konstruktion (${c.label} · ${z.label})`, v });
total += v;
}
if (needsPrint()) {
const z = selSize(), q = qtyNum();
const base = z.price * q;
rows.push({ k: `Druck ${q} × ${z.label}`, v: base });
const mat = MATERIAL_FACTOR[s.material] || 1;
const matAdd = base * (mat - 1);
if (matAdd > 0) rows.push({ k: `Material ${s.material} (+${Math.round((mat - 1) * 100)} %)`, v: matAdd });
const colAdd = (base + matAdd) * COLOR_FACTOR * extraColors();
if (colAdd > 0) rows.push({ k: `${s.colors.length} Farben (+${COLOR_FACTOR * 100} % je Zusatzfarbe)`, v: colAdd });
rows.push({ k: "Bearbeitung & Verpacken", v: SETUP_FEE });
const print = base + matAdd + colAdd;
const disc = qtyDiscount(q);
total += print + SETUP_FEE;
if (s.gen && s.gen.licht) { // Licht zum Lichtbild: eins pro Stück, ohne Mengenrabatt
const light = window.skvPreis.LICHT[s.gen.licht] * q;
rows.push({ k: `${q} × Puck Light ${s.gen.licht} Fernbedienung`, v: light });
total += light;
}
if (disc) {
saved = print * disc;
discPct = disc * 100;
rows.push({ k: `Mengenrabatt (${discPct} %)`, v: -saved });
total -= saved;
}
}
// Mindestauftragswert: darunter wird nie kalkuliert.
const floor = minPrice();
const raised = total < floor;
if (raised) rows.push({ k: `Mindestauftragswert`, v: floor - total });
// saved nur melden, wenn der Rabatt auch wirklich beim Kunden ankommt – greift
// der Mindestauftragswert, ist er rechnerisch wieder weg.
return { rows, total: Math.max(floor, total), raised, saved: raised ? 0 : saved, discPct };
}

// Spanne zu einem Betrag: ±20 %, auf 5.– gerundet, nie unter dem Mindestwert.
function rangeOf(v) {
if (s.gen) return `CHF ${window.skvPreis.spanne(v)}`; // gleiche Spanne wie im Generator
// kleine Betraege in 1er-, groessere in 5er-Schritten – sonst verschwindet
// der Unterschied zwischen 7.– und 12.– im groben Raster
const step = v < 20 ? 1 : 5;
const r = (x) => Math.round(x / step) * step;
const lo = Math.max(minPrice(), r(v * 0.8));
const hi = Math.max(lo + step, r(v * 1.2));
return `CHF ${lo}–${hi}`;
}

// Sanfter Hinweis auf die nächste Rabattstufe – grössere Lose lohnen sich für beide Seiten.
function nextTierHint() {
if (!needsPrint()) return "";
const q = qtyNum();
for (const [min, pct] of [[3, 5], [6, 10], [11, 15]]) {
if (q < min) return `Noch ${min - q} Stück mehr → ${pct} % Mengenrabatt`;
}
return "";
}

// Angezeigte Spanne (für die Anfrage-Mail; die Sidebar baut sie selbst zusammen).
function priceRangeText() {
if (!priceKnown()) return "Wähle Service & Stufe für eine erste Schätzung";
if (isCustomSize()) return ON_REQUEST;
return rangeOf(priceBreakdown().total) + (needsPrint() ? " (exkl. Versand)" : "");
}

function buildMessage(priceText) {
let m = `Neue Bestellung – Skuvert Custom 3D Service\n`;
m += `Auftragsnummer: ${s.orderNo || "-"}\n`;
m += `==========================================\n\n`;
m += `AUFTRAGSTYP: ${orderTypeLabel()}\n`;
m += `SERVICE: ${s.service ? SVC_LABEL[s.service] : "-"}\n\n`;
m += `MODELL\n`;
m += `Bezeichnung : ${s.name}\n`;
m += `Grösse : ${selSize() ? selSize().label : "-"}\n`;
if (needsComplexity()) m += `Komplexität : ${selComplexity() ? selComplexity().label : "-"}\n`;
m += `Menge : ${qtyNum()} Stück\n`;
m += `Beschreibung:\n${s.description}\n`;
if (s.service !== "design") {
m += `\nMATERIAL & FARBE\n`;
m += `Material : ${s.material}\n`;
m += isSign() ? SIGN_SLOTS.map((n, i) => `Farbe ${n} : ${s.sign[i] || "-"}\n`).join("") : `Farbe(n) : ${s.colors.length ? s.colors.join(", ") : "-"}\n`;
if (extraColors() > 0) m += `Mehrfarbig : Ja (${s.colors.length} Farben)\n`;
if (isSeries()) {
const stockNames = new Set((effectiveMaterials()[s.material].colors || []).map((c) => c.n.toLowerCase()));
const toOrder = s.colors.filter((c) => !stockNames.has(c.toLowerCase()));
if (toOrder.length) m += `Auf Bestellung: ${toOrder.join(", ")} (nicht am Lager, +3–7 Arbeitstage)\n`;
}
}
const bk = priceBreakdown();
if (bk) {
m += `\nPREIS – AUFSCHLÜSSELUNG\n`;
bk.rows.forEach((r) => { m += `${r.k.padEnd(32)} ${r.v < 0 ? "−" : ""}${chf(Math.abs(r.v))}\n`; });
m += `${"Berechnet".padEnd(32)} ${chf(bk.total)}\n`;
}
m += `\nGESCHÄTZTE PREISRANGE: ${priceText}\n(Erste Einschätzung – finaler Preis folgt persönlich mit dem Angebot.)\n`;
m += `\nZAHLUNG\n`;
m += `Methode : ${s.payment ? payLabel(s.payment) : "-"}\n`;
if (s.payment === "invoice") {
m += `Rechnung akzeptiert : Ja – verbindliche Zahlungszusage, Zahlungsziel 14 Tage nach Rechnungsstellung.\n`;
}
if (s.notes) m += `\nANMERKUNGEN:\n${s.notes}\n`;
if (s.files.length) {
m += `\nANHANG (${s.files.length})\n`;
if (s.attachLink) m += `Link: ${s.attachLink}\n`;
s.files.forEach((f) => { m += `- ${f.name} (${fmtSize(f.size)})\n`; });
if (!s.attachLink) m += `(Upload hat nicht geklappt – Dateien folgen separat)\n`;
}
m += deliveryMessage();
m += `\nKONTAKT\n`;
m += `Name : ${s.firstName} ${s.lastName}\n`;
m += `E-Mail: ${s.email}\n`;
if (s.phone) m += `Tel/WA: ${s.phone}\n`;
m += `\nAGB & Datenschutz akzeptiert: ${s.agb ? "Ja" : "Nein"}\n`;
return m;
}

// ===== Lieferung (Abholen / Zusenden) =====
// Nur bei "Nur 3D-Druck" und "Komplett-Paket" – bei "Nur Design" gibt es nichts zu liefern.
// Die genaue Abholadresse steht bewusst nicht auf der Website, sie kommt mit dem Angebot.
const PICKUP_TEXT = "Abholung in 5608 Stetten, nach Absprache";
const COUNTRIES = [
{ n: "Schweiz", zip: 4 }, { n: "Liechtenstein", zip: 4 }, { n: "Deutschland", zip: 5 },
{ n: "Österreich", zip: 4 }, { n: "Frankreich", zip: 5 }, { n: "Italien", zip: 5 },
];
function needsDelivery() { return needsPrint(); }
function zipLen() { const c = COUNTRIES.find((x) => x.n === s.shipCountry); return c ? c.zip : 4; }

function deliveryHtml() {
if (!needsDelivery()) return "";
const opt = (key, title, sub) => `<div class="pay-option${s.delivery === key ? " selected" : ""}" data-delivery="${key}">
<span class="dot"></span><span><strong>${esc(title)}</strong><br><small>${esc(sub)}</small></span>
</div>`;
const ship = s.delivery === "ship" ? `
<div class="rf-field tight">${label("Firma / c/o (optional)")}<input class="rf-input" id="f-shipCompany" value="${esc(s.shipCompany)}" placeholder="Muster AG" autocomplete="organization"></div>
<div class="rf-field tight">${label("Strasse und Nr.", true)}<input class="rf-input" id="f-shipStreet" value="${esc(s.shipStreet)}" placeholder="Musterstrasse 12" autocomplete="street-address"></div>
<div class="rf-field tight" style="display:grid;grid-template-columns:minmax(90px, 1fr) minmax(150px, 2fr);gap:16px">
<div>${label("PLZ", true)}<input class="rf-input" id="f-shipZip" value="${esc(s.shipZip)}" placeholder="${zipLen() === 5 ? "12345" : "5400"}" inputmode="numeric" autocomplete="postal-code"></div>
<div>${label("Ort", true)}<input class="rf-input" id="f-shipCity" value="${esc(s.shipCity)}" placeholder="Baden" autocomplete="address-level2"></div>
</div>
<div class="rf-field tight">${label("Land", true)}<select class="rf-input" id="f-shipCountry">${COUNTRIES.map((c) => `<option${c.n === s.shipCountry ? " selected" : ""}>${c.n}</option>`).join("")}</select></div>` : "";
return `<div class="rf-field">${label("Lieferung", true)}
<div class="pay-select">
${opt("pickup", "Abholen", PICKUP_TEXT + " (gratis)")}
${opt("ship", "Zusenden", "Per Post, Versandkosten nach Post-Tarif")}
</div>
${s.delivery === "pickup" ? `<div class="mat-desc">Die genaue Adresse und einen Termin erhältst du mit dem Angebot.</div>` : ""}
</div>${ship}`;
}

function validateDelivery() {
if (!needsDelivery()) return true;
if (!s.delivery) { alert("Bitte wähle, ob du die Bestellung abholst oder zugesendet haben möchtest."); return false; }
if (s.delivery === "ship") {
if (!s.shipStreet.trim() || !s.shipCity.trim()) { alert("Bitte die Lieferadresse vollständig ausfüllen (Strasse, PLZ, Ort)."); return false; }
if (!new RegExp(`^\\d{${zipLen()}}$`).test(s.shipZip.trim())) { alert(`Bitte eine gültige ${zipLen()}-stellige PLZ angeben.`); return false; }
}
return true;
}

function deliveryMessage() {
if (!needsDelivery()) return "";
let m = `\nLIEFERUNG\n`;
if (s.delivery === "pickup") return m + `Art     : ${PICKUP_TEXT}\n`;
m += `Art     : Versand per Post\n`;
m += `Adresse :\n`;
if (s.shipCompany.trim()) m += `${s.shipCompany.trim()}\n`;
m += `${s.shipStreet.trim()}\n${s.shipZip.trim()} ${s.shipCity.trim()}\n`;
if (s.shipCountry !== "Schweiz") m += `${s.shipCountry}\n`;
return m;
}

// Ob die Anfrage abgeschickt werden darf (steuert den disabled-State der Buttons).
function canSend() {
if (!s.agb) return false;
if (!s.payment) return false;
if (s.payment === "invoice" && !s.invoiceConfirmed) return false; // Pflicht-Checkbox Kleinserie/Rechnung
return true;
}

function validateContact() {
if (!s.firstName.trim() || !s.lastName.trim()) { alert("Bitte Vor- und Nachname angeben."); return false; }
if (!s.email.trim() || !s.email.includes("@")) { alert("Bitte eine gültige E-Mail-Adresse angeben."); return false; }
if (!s.payment) { alert("Bitte wähle eine Zahlungsmethode."); return false; }
if (s.payment === "invoice" && !s.invoiceConfirmed) { alert("Bitte bestätige die verbindliche Zahlungszusage für die Rechnung."); return false; }
if (!validateDelivery()) return false;
if (!s.agb) { alert("Bitte akzeptiere die AGB und die Datenschutzerklärung, um deine Anfrage zu senden."); return false; }
return true;
}

async function sendEmail() {
if (!validateContact() || s.busy) return;
await reserveOrderNumber();
await uploadAttachments();
const subject = encodeURIComponent(`Neue Bestellung – ${s.orderNo} – ${s.name}`);
const message = buildMessage(priceRangeText());
saveInquiry(message);
const body = encodeURIComponent(message);
window.location.href = `mailto:simon.kull@skuvert.ch?subject=${subject}&body=${body}`;
setTimeout(() => { s.sent = true; render(); }, 700);
}

async function sendWhatsApp() {
if (!validateContact() || s.busy) return;
// Fenster sofort im Klick öffnen – nach dem Upload würden Popup-Blocker es sperren.
const win = window.open("", "_blank");
await reserveOrderNumber();
await uploadAttachments();
const message = buildMessage(priceRangeText());
saveInquiry(message);
const url = `https://wa.me/41774646298?text=${encodeURIComponent(message)}`;
if (win && !win.closed) win.location.href = url; else window.location.href = url;
setTimeout(() => { s.sent = true; render(); }, 700);
}

// Kopie der Nachricht ans Dashboard, damit sie dort per Auftragsnummer geladen werden kann.
// Läuft nebenbei: klappt es nicht, kommt die Anfrage trotzdem per Mail/WhatsApp an.
function saveInquiry(text) {
fetch(`${DASHBOARD_URL}/api/anfrage`, {
method: "POST",
headers: { "Content-Type": "application/json" },
body: JSON.stringify({ orderNumber: s.orderNo, text }),
keepalive: true, // läuft weiter, auch wenn die Seite zu WhatsApp wechselt
}).catch((err) => console.warn("Anfrage nicht ans Dashboard übermittelt", err));
}

// ===== Anhänge =====
// mailto:/wa.me können keine Dateien mitgeben. Deshalb lädt die Website die
// Dateien beim Absenden direkt in den Blob-Speicher des Dashboards (Vercel Blob,
// Client-Upload) und schreibt den Link zur Anhang-Seite in die Nachricht.
// Die Seite ist login-geschützt; die Dateien (privater Store) werden nach 60 Tagen gelöscht.
const DASHBOARD_URL = "https://skuvert-dashboard.vercel.app";
const BLOB_CLIENT = "https://esm.sh/@vercel/blob@2.9.0/client"; // Version = dashboard/package.json
const FILE_ACCEPT = ".jpg,.jpeg,.png,.webp,.heic,.pdf,.mp4,.mov,.stl,.obj,.step,.stp,.3mf,.dxf,.dwg,.f3d"; // = EXT in dashboard/app/api/anhang/route.ts
const FILE_MAX_MB = 25;
function fmtSize(b) { return b < 1024 * 1024 ? Math.max(1, Math.round(b / 1024)) + " KB" : (b / 1048576).toFixed(1).replace(".0", "") + " MB"; }
function addFiles(list) {
const next = [...s.files];
for (const f of list) {
if (next.some((x) => x.name === f.name && x.size === f.size)) continue;
if (f.size > FILE_MAX_MB * 1048576) { alert(`"${f.name}" ist grösser als ${FILE_MAX_MB} MB – bitte komprimieren oder per Link schicken.`); continue; }
next.push(f);
}
s.files = next;
}
function safeFileName(name) {
const dot = name.lastIndexOf(".");
const base = (dot > 0 ? name.slice(0, dot) : name).normalize("NFKD").replace(/[^\w-]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80) || "datei";
return `${base}${dot > 0 ? name.slice(dot).toLowerCase() : ""}`;
}
// Lädt alle Dateien hoch (einmal pro Dateiliste) und setzt s.attachLink.
// Bei Fehler bleibt attachLink leer; die Nachricht nennt dann nur die Dateinamen.
async function uploadAttachments() {
const sig = s.files.map((f) => f.name + f.size).join("|");
if (!s.files.length || (s.attachLink && s.attachFor === sig)) return;
s.attachLink = null;
const id = Array.from(crypto.getRandomValues(new Uint8Array(20)), (b) => "abcdefghijklmnopqrstuvwxyz0123456789"[b % 36]).join("");
try {
setBusy("Dateien werden hochgeladen …");
const { upload } = await import(BLOB_CLIENT);
const total = s.files.reduce((a, f) => a + f.size, 0);
let done = 0;
for (const f of s.files) {
const before = done;
await upload(`anhang/${id}/${safeFileName(f.name)}`, f, {
access: "private",
handleUploadUrl: `${DASHBOARD_URL}/api/anhang`,
multipart: f.size > 8 * 1048576,
onUploadProgress: (e) => { setBusy(`Dateien werden hochgeladen … ${Math.min(99, Math.round(((before + e.loaded) / total) * 100))} %`); },
});
done = before + f.size;
}
s.attachLink = `${DASHBOARD_URL}/anhang/${id}`;
s.attachFor = sig;
} catch (err) {
console.warn("Anhang-Upload fehlgeschlagen", err);
alert("Die Dateien konnten leider nicht hochgeladen werden. Die Anfrage geht trotzdem raus – bitte schick die Dateien danach direkt per Mail oder WhatsApp nach.");
} finally {
setBusy("");
}
}
// Upload-Fortschritt direkt auf die Senden-Buttons schreiben (ohne Re-Render).
function setBusy(text) {
s.busy = text;
mount.querySelectorAll(".send-btn").forEach((b) => {
if (!b.dataset.label) b.dataset.label = b.innerHTML;
b.disabled = !!text;
b.innerHTML = text || b.dataset.label;
});
}
function filesHtml() {
return `<label class="file-drop" data-drop>
<input type="file" id="f-files" multiple accept="${FILE_ACCEPT}">
<span class="fd-ic">${svg("icon-paperclip")}</span>
<span><span class="fd-t">Dateien auswählen oder hierher ziehen</span><span class="fd-s">Bilder · PDF · STL · OBJ · STEP · 3MF · DXF – bis ${FILE_MAX_MB} MB pro Datei. Optional, hilft uns aber sehr.</span></span>
</label>
${s.files.length ? `<div class="file-list">${s.files.map((f, i) => `<span class="file-pill">${esc(f.name)} <small>${fmtSize(f.size)}</small><button type="button" data-remove-file="${i}" aria-label="Datei entfernen">×</button></span>`).join("")}</div>` : ""}`;
}
function attachNoteHtml() {
if (!s.files.length) return "";
const n = s.files.length;
return `<div class="notice-box compact"><span class="n-ic">${svg("icon-paperclip")}</span><p><strong>${n} ${n === 1 ? "Datei" : "Dateien"} ausgewählt.</strong> Sie werden beim Absenden automatisch hochgeladen – in deiner Nachricht steht dann ein Link dazu. Du musst nichts mehr anhängen.</p></div>`;
}

function label(text, required) {
return `<label class="rf-label">${esc(text)} ${required ? '<span class="req">*</span>' : ""}</label>`;
}

function progressHtml() {
const list = steps();
const cur = list.indexOf(s.stepId);
const pct = list.length > 1 ? cur / (list.length - 1) : 0;
return `<div class="rf-steps">
<span class="rf-line" style="width:calc((100% - 64px) * ${pct})"></span>
${list.map((id, idx) => `<div class="rf-step ${idx < cur ? "done" : idx === cur ? "cur" : ""}"><i>${idx < cur ? svg("icon-check") : idx + 1}</i><span>${STEP_LABEL[id]}</span></div>`).join("")}
</div>`;
}

// Aufschlüsselung, damit der Preis nachvollziehbar ist (kein Blackbox-Betrag).
function breakdownHtml() {
const b = priceBreakdown();
if (!b) return "";
return `<div class="side-break">
${b.rows.map((r) => `<div class="bk-row${r.v < 0 ? " neg" : ""}"><span>${esc(r.k)}</span><span>${r.v < 0 ? "−" : ""}${chf(Math.abs(r.v))}</span></div>`).join("")}
</div>`;
}

// Preiszeile: mit Mengenrabatt steht der Preis ohne Rabatt durchgestrichen davor,
// damit der Kunde sieht, was die grössere Stückzahl bringt.
function priceValueHtml() {
if (!priceKnown()) return "CHF –";
if (isCustomSize()) return esc(ON_REQUEST);
const b = priceBreakdown();
const now = rangeOf(b.total);
return b.saved > 0 ? `<s class="pv-was">${rangeOf(b.total + b.saved)}</s><span class="pv-now">${now}</span>` : now;
}

// Darunter: entweder die erzielte Ersparnis oder der Hinweis auf die nächste Stufe.
function savingsHtml() {
if (!priceKnown() || isCustomSize()) return "";
const b = priceBreakdown();
if (b.saved > 0) {
return `<div class="save-badge">${svg("icon-info")}<span>Mengenrabatt ${b.discPct} % – du sparst rund <strong>${chf(b.saved)}</strong></span></div>`;
}
const hint = nextTierHint();
return hint ? `<div class="save-next">${esc(hint)}</div>` : "";
}

// Mitlaufende Zusammenfassung + Richtpreis (rechte Spalte, immer sichtbar).
function sideSummaryHtml() {
const known = priceKnown();
const val = (v) => (v ? `<span class="v">${esc(v)}</span>` : `<span class="v dim">noch offen</span>`);
const colorSummary = isSign() && s.colors.length ? SIGN_SLOTS.map((n, i) => `${n}: ${s.sign[i] || "offen"}`).join(", ") : s.colors.join(", ");
const matValue = s.material + (colorSummary ? " · " + colorSummary : "");
return `<div class="side-head">Deine Anfrage</div>
<div class="side-body">
<div class="side-row"><span class="k">Service</span>${val(s.service ? SVC_LABEL[s.service] : "")}</div>
<div class="side-row"><span class="k">Objekt</span>${val(s.name)}</div>
<div class="side-row"><span class="k">Menge</span>${val(qtyNum() + " Stück" + (isSeries() ? " · Kleinserie" : ""))}</div>
${s.service && s.service !== "design" ? `<div class="side-row"><span class="k">Material</span>${val(matValue)}</div>` : ""}
</div>
<div class="side-price">
${breakdownHtml()}
<div class="pl">Geschätzter Preis</div>
<div class="pv${known ? "" : " dim"}">${priceValueHtml()}</div>
${savingsHtml()}
<div class="ph">${isCustomSize() ? "Wir prüfen dein Objekt und melden uns mit einem Preis." : "Erste Einschätzung – finaler Preis folgt persönlich mit dem Angebot." + (needsPrint() ? " Preise exkl. Versand." : "")}</div>
</div>
<div class="side-assure">${svg("icon-info")} Antwort meist innert 24 Stunden.</div>`;
}

// ===== SCHRITT 1: Projekt (Service) =====
function stepProjectHtml() {
return `<div>
<div class="rf-title">Was brauchst du?</div>
<div class="rf-subtitle">Wähle den Service – den Rest klären wir Schritt für Schritt.</div>
<div class="service-list">
${SERVICES.map(
(svc) => `<div class="service-option${s.service === svc.key ? " selected" : ""}" data-service="${svc.key}">
<span class="opt-ic">${svg(svc.icon)}</span>
<div><div class="title">${esc(svc.title)}</div><div class="desc">${esc(svc.desc)}</div></div>
</div>`
).join("")}
</div>
<div class="notice-box compact" style="margin-top:18px"><span class="n-ic">${svg("icon-info")}</span><p>Du kannst jederzeit einen Schritt zurück – deine Angaben bleiben erhalten.</p></div>
<div class="nav-row end-only"><button class="glass-btn glass-btn--accent" data-action="next">Weiter →</button></div>
</div>`;
}

// Stufen-Raster (Grösse oder Komplexität) – "attr" ist das data-Attribut für den Klick-Handler.
function tierGrid(options, selected, attr) {
const steps = Math.max(...options.map((o) => o.level)); // Grössen: 5 Balken, Komplexität: 4
return `<div class="tier-grid">
${options.map(
(opt, i) => `<div class="tier-option${selected === i ? " selected" : ""}${opt.custom ? " tier-option--custom" : ""}" data-${attr}="${i}">
<div class="tier-bars">${Array.from({ length: steps }, (_, n) => n + 1).map((b) => `<i class="${b <= opt.level ? "on" : ""}"></i>`).join("")}</div>
<div class="t-label">${esc(opt.label)}</div>
<div class="t-sub">${esc(opt.sub)}</div>
</div>`
).join("")}
</div>`;
}

function stepModelHtml() {
return `<div>
<div class="rf-title">Modell-Details</div>
<div class="rf-subtitle">Je mehr Details, desto präziser unser Angebot.</div>
<div class="rf-field">${label("Bezeichnung / Name des Objekts", true)}
<input class="rf-input" id="f-name" value="${esc(s.name)}" placeholder="z. B. Werkzeughalter, Schlüsselanhänger …">
</div>
<div class="rf-field">${label("Grösse des Objekts", true)}
${s.gen ? `<div class="notice-box compact"><span class="n-ic">${svg("icon-info")}</span><p><strong>Aus dem Generator übernommen:</strong> ca. ${Math.round(s.gen.g / 5) * 5} g Material und ${s.gen.h < 1.5 ? "1 Stunde" : Math.round(s.gen.h) + " Stunden"} Druckzeit. Daraus ergibt sich der Richtpreis.</p></div>` : tierGrid(SIZES, s.sizeIdx, "size")}
${isCustomSize() ? `<div class="notice-box compact" style="margin-top:12px"><span class="n-ic">${svg("icon-info")}</span><p><strong>${ON_REQUEST}</strong> – wir melden uns nach Prüfung bei dir. Bitte die ungefähren Masse in der Beschreibung angeben.</p></div>` : ""}
</div>
${needsComplexity() ? `<div class="rf-field">${label("Konstruktionsaufwand", true)}
${tierGrid(COMPLEXITY, s.complexIdx, "complex")}
<div class="mat-desc" style="margin-top:8px">Der Konstruktionspreis richtet sich nach Aufwand <strong>und</strong> Grösse: dasselbe Teil klein zu konstruieren ist günstiger als gross.</div>
</div>` : ""}
<div class="rf-field">${label("Menge", true)}
<input class="rf-input" id="f-qty" type="number" min="1" step="1" style="max-width:160px" value="${esc(s.qty)}">
<div class="mat-desc" style="margin-top:8px">Ab ${SERIES_MIN} Stück gilt dein Auftrag als Kleinserie – dann ist auch Zahlung per Rechnung möglich.</div>
</div>
<div class="rf-field">${label("Beschreibung & Anforderungen", true)}
<textarea class="rf-input" id="f-description" placeholder="Grösse, Funktion, Toleranzen, Masse, besondere Anforderungen …">${esc(s.description)}</textarea>
</div>
<div class="rf-field">${label("Skizzen, Fotos oder 3D-Dateien")}
${filesHtml()}
</div>
<div class="nav-row"><button class="glass-btn glass-btn--ghost" data-action="back">← Zurück</button><button class="glass-btn glass-btn--accent" data-action="next">Weiter →</button></div>
</div>`;
}

function stepMaterialHtml() {
const mats = effectiveMaterials();
const keys = materialList();
if (!keys.includes(s.material)) { s.material = keys[0]; s.colors = []; s.sign = []; } // gewähltes Material nicht (mehr) verfügbar
const series = isSeries();
const desc = mats[s.material].desc;
const stock = mats[s.material].colors;                 // vorrätig (aus Dashboard-Bestand)
const order = series ? orderableColors(s.material, stock) : []; // nur Kleinserie: Rest bestellbar
// QR-Schild: Schwarz auf Weiss ist vorgewählt, wenn beides da ist
if (isSign() && !s.sign.length) [/^weiss/i, /^schwarz/i].forEach((re, i) => setSign(i, ([...stock, ...order].find((c) => re.test(c.n)) || {}).n));
const swatchFor = (slot) => (c) => `<div class="color-swatch-wrap${(slot === null ? s.colors.includes(c.n) : s.sign[slot] === c.n) ? " selected" : ""}" data-color="${esc(c.n)}"${slot === null ? "" : ` data-slot="${slot}"`}${STOCK_LEVELS[c.l] ? ` title="${esc(c.n)}: ${STOCK_LEVELS[c.l]}"` : ""}>
<div class="color-swatch" style="background:${c.h}"></div>
<span>${esc(c.n)}</span>
${STOCK_LEVELS[c.l] ? `${stockBars(c.l)}<span class="sr-stock">${STOCK_LEVELS[c.l]}</span>` : ""}
</div>`;
const legend = stock.some((c) => STOCK_LEVELS[c.l])
? `<div class="stock-legend">${[3, 2, 1].map((l) => `<span>${stockBars(l)}${STOCK_LEVELS[l]}</span>`).join("")}</div>`
: "";
const low = stock.filter((c) => c.l === 1 && s.colors.includes(c.n)).map((c) => c.n);
const lowNote = low.length
? `<div class="stock-note"><strong>${esc(low.join(", "))}:</strong> davon haben wir nur noch wenig. Für kleine Teile reicht es meistens. Bei mehreren oder grossen Teilen müssen wir eventuell nachbestellen (+3–7 Arbeitstage). Wenn es schnell gehen soll, nimm am besten eine Farbe mit mehr Vorrat.</div>`
: "";
const surchargeNote = extraColors() > 0
? `<div class="mat-desc" style="margin-top:10px">Mehrfarbig gewählt (+${COLOR_FACTOR * 100} % auf den Druckanteil je Zusatzfarbe): Bitte in der Beschreibung genau angeben, welche Farbe wohin kommt, oder ein Referenzbild mitschicken.</div>`
: "";
const colorBlock = (swatch) => series
? `<div class="cg-label">Ab Lager – sofort verfügbar</div>
${stock.length ? `<div class="color-row">${stock.map(swatch).join("")}</div>${legend}` : `<div class="mat-desc">Aktuell nichts an ${esc(s.material)} am Lager.</div>`}
<div class="cg-label" style="margin-top:16px">Weitere Farben – auf Bestellung <span class="cg-note">(+3–7 Arbeitstage)</span></div>
<div class="color-row">${order.map(swatch).join("")}</div>`
: `<div class="color-row">${stock.length ? stock.map(swatch).join("") : `<div class="mat-desc">Aktuell keine ${esc(s.material)}-Farbe am Lager.</div>`}</div>${legend}`;
return `<div>
<div class="rf-title">Material &amp; Farbe</div>
<div class="rf-subtitle">Alle Materialien werden auf unseren Bambu Lab-Druckern verarbeitet.</div>
<div class="rf-field">${label("Material", true)}
<div class="chip-row">${keys.map((m) => `<div class="mat-chip${s.material === m ? " selected" : ""}" data-material="${m}">${m}</div>`).join("")}</div>
<div class="mat-desc">${esc(desc)}</div>
</div>
${isSign()
? `<div class="rf-field">${label("Farbe des Schilds (hell)", true)}
${colorBlock(swatchFor(0))}
</div>
<div class="rf-field">${label("Farbe für Code und Schrift, beim Aufsteller auch für den Fuss (dunkel)", true)}
${colorBlock(swatchFor(1))}
${s.sign[0] && s.sign[1] && signProblem() ? `<div class="stock-note">${signProblem()}</div>` : ""}`
: `<div class="rf-field">${label("Farbe (Mehrfachauswahl möglich, jede weitere Farbe +15 % auf den Druckanteil)", true)}
${colorBlock(swatchFor(null))}`}
${lowNote}
${surchargeNote}
</div>
<div class="nav-row"><button class="glass-btn glass-btn--ghost" data-action="back">← Zurück</button><button class="glass-btn glass-btn--accent" data-action="next">Weiter →</button></div>
</div>`;
}

// Zahlungsmethode – abhängig vom Auftragstyp (Kleinserie => zusätzlich "Rechnung").
function paySelectHtml() {
const opts = paymentOptions();
// Menge nachträglich unter die Kleinserien-Grenze gesenkt -> "Rechnung" fällt weg.
if (s.payment === "invoice" && !isSeries()) { s.payment = "link"; s.invoiceConfirmed = false; }
return `<div class="rf-field">${label("Zahlungsmethode", true)}
<div class="pay-select">
${opts.map(
(o) => `<div class="pay-option${s.payment === o.key ? " selected" : ""}" data-payment="${o.key}">
<span class="dot"></span><span><strong>${esc(o.title)}</strong><br><small>${esc(o.sub)}</small></span>
</div>`
).join("")}
</div>
${s.payment === "invoice" ? `<label class="invoice-confirm" data-action="toggle-invoice">
<input type="checkbox" ${s.invoiceConfirmed ? "checked" : ""} tabindex="-1" style="pointer-events:none" aria-label="Zahlungsverpflichtung bestätigen">
<span>${esc(INVOICE_TEXT)} <span class="req">*</span></span>
</label>` : ""}
</div>`;
}

function stepContactHtml() {
const ready = canSend();
return `<div>
<div class="rf-title">Fast geschafft</div>
<div class="rf-subtitle">Kontaktdaten ausfüllen, Zahlungsmethode wählen und Anfrage absenden. Deine Angaben &amp; der Richtpreis stehen rechts.</div>
<div class="rf-field tight" style="display:grid;grid-template-columns:repeat(auto-fit, minmax(150px, 1fr));gap:16px">
<div>${label("Vorname", true)}<input class="rf-input" id="f-firstName" value="${esc(s.firstName)}" placeholder="Max"></div>
<div>${label("Nachname", true)}<input class="rf-input" id="f-lastName" value="${esc(s.lastName)}" placeholder="Muster"></div>
</div>
<div class="rf-field tight">${label("E-Mail", true)}<input class="rf-input" id="f-email" type="email" value="${esc(s.email)}" placeholder="max@example.com"></div>
<div class="rf-field tight">${label("Telefon / WhatsApp")}<input class="rf-input" id="f-phone" value="${esc(s.phone)}" placeholder="+41 79 000 00 00"></div>
<div class="rf-field">${label("Weitere Anmerkungen")}<textarea class="rf-input" id="f-notes" placeholder="Preislimit, Wunschdatum, Sonderwünsche …">${esc(s.notes)}</textarea></div>
${deliveryHtml()}
${paySelectHtml()}
${attachNoteHtml()}
<label class="agb-check${s.agb ? " on" : ""}" data-action="toggle-agb">
<input type="checkbox" ${s.agb ? "checked" : ""} tabindex="-1" aria-label="AGB und Datenschutzerklärung akzeptieren" style="pointer-events:none">
<span>Ich habe die <a href="agb.html" target="_blank" rel="noopener" data-legal="agb">AGB</a> und die <a href="datenschutz.html" target="_blank" rel="noopener" data-legal="datenschutz">Datenschutzerklärung</a> gelesen und akzeptiere sie. <span class="req">*</span></span>
</label>
<div class="send-grid">
<button class="glass-btn glass-btn--dark send-btn" data-action="send-email" ${ready ? "" : "disabled"}>${svg("icon-mail")} Per E-Mail</button>
<button class="glass-btn glass-btn--whatsapp send-btn" data-action="send-whatsapp" ${ready ? "" : "disabled"}>${svg("icon-whatsapp")} WhatsApp</button>
</div>
<div class="send-hint">Wir melden uns so schnell wie möglich mit einem Angebot.</div>
<div class="nav-row center-only"><button class="glass-btn glass-btn--ghost" data-action="back">← Zurück</button></div>
</div>`;
}

function successHtml() {
return `<div class="success-screen">
<div class="success-check">✓</div>
<h3>Bestellung gesendet!</h3>
${s.orderNo ? `<div class="order-no-badge">Deine Auftragsnummer<strong>${esc(s.orderNo)}</strong></div>` : ""}
<p>Danke für deine Bestellung!<br>Wir melden uns so schnell wie möglich mit einem Angebot bei dir. Bitte gib bei Rückfragen deine Auftragsnummer an.</p>
<button class="glass-btn glass-btn--accent" data-action="restart">Neue Anfrage starten</button>
</div>`;
}

function render() {
// Anker: Scrollposition merken -> kein Springen beim Schritt-Wechsel.
const prevAnchor = mount.querySelector(".rf-shell");
const prevTop = prevAnchor ? prevAnchor.getBoundingClientRect().top : null;

let html;
if (s.sent) {
html = `<div class="rf-shell"><div class="rf-main rf-main--full">${successHtml()}</div></div>`;
} else {
let step;
if (s.stepId === "project") step = stepProjectHtml();
else if (s.stepId === "model") step = stepModelHtml();
else if (s.stepId === "material") step = stepMaterialHtml();
else step = stepContactHtml();
html = `<div class="rf-shell">
${progressHtml()}
<div class="rf-layout">
<div class="rf-main">${step}</div>
<aside class="rf-side">${sideSummaryHtml()}</aside>
</div>
</div>`;
}
mount.innerHTML = html;
attachListeners();

if (prevTop !== null) {
const newAnchor = mount.querySelector(".rf-shell");
if (newAnchor) {
const delta = newAnchor.getBoundingClientRect().top - prevTop;
if (Math.abs(delta) > 1) window.scrollBy({ top: delta, behavior: "instant" }); // sofort, sonst animiert scroll-behavior: smooth die Korrektur
}
}
}

function bindText(id, field) {
const el = mount.querySelector("#" + id);
if (el) el.addEventListener("input", (e) => { s[field] = e.target.value; });
}

// Validierung des aktuellen Schritts vor "Weiter".
function validateStep(id) {
if (id === "project" && !s.service) { alert("Bitte wähle einen Service."); return false; }
if (id === "model") {
if (!s.name.trim() || !s.description.trim()) { alert("Bitte Bezeichnung und Beschreibung ausfüllen."); return false; }
if (!selSize()) { alert("Bitte eine Grösse wählen."); return false; }
if (needsComplexity() && s.complexIdx === null) { alert("Bitte eine Komplexitätsstufe wählen."); return false; }
if (!(parseInt(s.qty, 10) >= 1)) { alert("Bitte eine Menge ab 1 Stück angeben."); return false; }
}
if (id === "material") {
if (isSign()) { const p = signProblem(); if (p) alert(p); return !p; }
if (!s.material || s.colors.length === 0) { alert("Bitte Material und mindestens eine Farbe wählen."); return false; }
}
return true;
}

function nav(dir) {
if (dir > 0 && !validateStep(s.stepId)) return;
const list = steps();
const i = list.indexOf(s.stepId);
const ni = i + dir;
if (ni < 0 || ni >= list.length) return;
s.stepId = list[ni];
render();
}

function attachListeners() {
mount.querySelectorAll("[data-service]").forEach((el) => {
el.addEventListener("click", () => { s.service = el.dataset.service; s.gen = null; s.sizeIdx = null; s.complexIdx = null; s.colors = []; s.sign = []; render(); });
});
mount.querySelectorAll("[data-size]").forEach((el) => {
el.addEventListener("click", () => { s.sizeIdx = Number(el.dataset.size); render(); });
});
mount.querySelectorAll("[data-complex]").forEach((el) => {
el.addEventListener("click", () => { s.complexIdx = Number(el.dataset.complex); render(); });
});
mount.querySelectorAll("[data-material]").forEach((el) => {
el.addEventListener("click", () => { s.material = el.dataset.material; s.colors = []; s.sign = []; render(); });
});
mount.querySelectorAll("[data-color]").forEach((el) => {
el.addEventListener("click", () => {
const c = el.dataset.color;
if (el.dataset.slot) { setSign(Number(el.dataset.slot), c); render(); return; }
s.colors = s.colors.includes(c) ? s.colors.filter((x) => x !== c) : [...s.colors, c];
render();
});
});
mount.querySelectorAll("[data-payment]").forEach((el) => {
el.addEventListener("click", () => {
s.payment = el.dataset.payment;
if (s.payment !== "invoice") s.invoiceConfirmed = false;
render();
});
});
mount.querySelectorAll("[data-delivery]").forEach((el) => {
el.addEventListener("click", () => { s.delivery = el.dataset.delivery; render(); });
});
const country = mount.querySelector("#f-shipCountry");
if (country) country.addEventListener("change", (e) => { s.shipCountry = e.target.value; render(); });

const inv = mount.querySelector('[data-action="toggle-invoice"]');
if (inv) inv.addEventListener("click", (e) => { e.preventDefault(); s.invoiceConfirmed = !s.invoiceConfirmed; render(); });

const agb = mount.querySelector('[data-action="toggle-agb"]');
if (agb) agb.addEventListener("click", (e) => {
const link = e.target.closest("a[data-legal]");
if (link) { e.preventDefault(); openLegalModal(link.getAttribute("data-legal")); return; }
e.preventDefault();
s.agb = !s.agb;
render();
});

const act = (name, fn) => { const el = mount.querySelector(`[data-action="${name}"]`); if (el) el.addEventListener("click", fn); };
act("next", () => nav(1));
act("back", () => nav(-1));
act("send-email", sendEmail);
act("send-whatsapp", sendWhatsApp);

const fileInput = mount.querySelector("#f-files");
if (fileInput) {
fileInput.addEventListener("change", () => { addFiles(fileInput.files); render(); });
const drop = mount.querySelector("[data-drop]");
["dragenter", "dragover"].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.add("is-over"); }));
["dragleave", "drop"].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.remove("is-over"); }));
drop.addEventListener("drop", (e) => { if (e.dataTransfer && e.dataTransfer.files.length) { addFiles(e.dataTransfer.files); render(); } });
}
mount.querySelectorAll("[data-remove-file]").forEach((el) => {
el.addEventListener("click", (e) => { e.preventDefault(); const i = Number(el.dataset.removeFile); s.files = s.files.filter((_, k) => k !== i); render(); });
});
act("restart", () => { s = { ...initialState }; render(); });

bindText("f-name", "name");
bindText("f-description", "description");
bindText("f-qty", "qty");
// Menge wirkt auf den Richtpreis -> Sidebar-Preis live nachziehen (ohne
// Re-Render, damit der Cursor im Feld bleibt).
const qtyEl = mount.querySelector("#f-qty");
if (qtyEl) qtyEl.addEventListener("input", () => {
const side = mount.querySelector(".rf-side");
if (side) side.innerHTML = sideSummaryHtml(); // nur die Sidebar, Cursor bleibt im Feld
});
bindText("f-firstName", "firstName");
bindText("f-lastName", "lastName");
bindText("f-email", "email");
bindText("f-phone", "phone");
bindText("f-notes", "notes");
bindText("f-shipCompany", "shipCompany");
bindText("f-shipStreet", "shipStreet");
bindText("f-shipZip", "shipZip");
bindText("f-shipCity", "shipCity");

// Auftragsnummer schon beim Betreten des Kontakt-Schritts im Hintergrund reservieren.
if (s.stepId === "contact" && !s.orderNo && !s.sent) { reserveOrderNumber(); }
}

// Idee aus dem Hero-Hintergrund übernehmen: Bezeichnung setzen und direkt in
// den Modell-Schritt springen (Service-Default: Komplett-Paket).
document.addEventListener("skv:idea", (ev) => {
const term = String(ev.detail || "").trim();
if (!term) return;
if (s.sent) s = { ...initialState };
s.name = term;
if (!s.service) s.service = "both";
s.stepId = "model";
render();
const sec = document.getElementById("anfrage");
if (sec) sec.scrollIntoView({ behavior: "smooth", block: "start" });
});

// "Serienanfrage starten": Menge direkt auf Kleinserie setzen (Rechnung wird waehlbar).
document.querySelectorAll("[data-series]").forEach((a) => a.addEventListener("click", () => {
if (s.sent) s = { ...initialState };
if (qtyNum() < SERIES_MIN) s.qty = String(SERIES_MIN);
render();
}));

// Grosse 3MF (lithofanie/) liegen in der IndexedDB statt im sessionStorage. Einmal abholen, dann löschen.
function parkedFile() {
return new Promise((ok, no) => {
const r = indexedDB.open("skv-generator", 1);
r.onupgradeneeded = () => r.result.createObjectStore("datei");
r.onerror = () => no(r.error);
r.onsuccess = () => {
const x = r.result.transaction("datei", "readwrite"), st = x.objectStore("datei"), q = st.get("3mf");
q.onsuccess = () => st.delete("3mf");
x.oncomplete = () => { r.result.close(); q.result ? ok(q.result) : no(new Error("keine Datei")); };
x.onerror = x.onabort = () => no(x.error);
};
});
}
// Aus einem Generator (z. B. schubladen/?anfrage): Angaben und 3MF liegen im sessionStorage dieses Tabs.
(async () => {
let g = null;
try { g = JSON.parse(sessionStorage.getItem("skv-generator")); sessionStorage.removeItem("skv-generator"); } catch { /* gesperrt oder ungültig */ }
if (!g || !g.name) return;
const known = window.skvPreis && g.g > 0 && g.h > 0; // sonst wie Übergrösse: Preis auf Anfrage
Object.assign(s, { service: "print", stepId: "model", gen: known ? { g: +g.g, h: +g.h, art: g.art, licht: g.licht === "mit" ? "mit" : g.licht ? "ohne" : "" } : null, sizeIdx: known ? null : SIZES.findIndex((z) => z.custom), name: String(g.name), description: String(g.description || "") });
try { addFiles([new File([g.idb ? await parkedFile() : await (await fetch(g.data)).blob()], g.file)]); }
catch (err) { console.warn("Datei aus dem Generator nicht übernommen", err); alert("Die 3MF-Datei konnte nicht übernommen werden. Bitte lade sie im Generator herunter und füge sie hier an."); }
render();
document.getElementById("anfrage").scrollIntoView({ block: "start" });
})();

loadInventory(); // Bestand vom Dashboard laden (Fallback: Defaults)
render();
})();

/* Beispielprojekte: Umschalter Firma / Privat */
(() => {
  const tabs = document.querySelectorAll(".proj-tab");
  tabs.forEach((tab) => tab.addEventListener("click", () => {
    tabs.forEach((t) => {
      const on = t === tab;
      t.classList.toggle("is-active", on);
      t.setAttribute("aria-selected", on ? "true" : "false");
      const panel = document.getElementById(t.getAttribute("aria-controls"));
      if (panel) {
        panel.hidden = !on;
        if (on) panel.querySelectorAll(".reveal").forEach((el) => el.classList.add("in-view"));
      }
    });
  }));
})();

/* Firmenkarten: oeffnen im Ablauf direkt das passende Beispiel */
document.querySelectorAll("[data-proj]").forEach((a) => a.addEventListener("click", () => {
  const tab = document.getElementById("tab-" + a.dataset.proj);
  if (tab) tab.click();
}));
