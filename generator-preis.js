// Richtpreis für alle Generatoren (schubladen/, vasen/) und das Anfrageformular. Nur hier ändern.
// Eckwerte von Simon: Schubladen-Set 455 g, 19 h = CHF 45–65; Vase für Wasser 160 g, 6.4 h = CHF 18–26; Blumentopf rund 5 Franken mehr als diese Vase.
window.skvPreis = (() => {
  const GRAMM = 0.03;   // Material mit Verschnitt, CHF pro Gramm
  const STUNDE = 1.9;   // Strom, Abnutzung, Fehldrucke, Betreuung, CHF pro Druckstunde
  const TOPF = 7.5;     // Zuschlag pro Blumentopf, CHF
  const PAUSCHALE = 5;  // Bearbeitung und Verpacken pro Auftrag, gleich wie SETUP_FEE in script.js
  const MINDEST = 15;   // Mindestauftragswert, gleich wie MIN_PRICE in script.js
  const druck = ({ g, h, topf }) => Math.max(2, Math.round((g * GRAMM + h * STUNDE + (topf ? TOPF : 0)) * 2) / 2);
  const gesamt = (e) => Math.max(MINDEST, druck(e) + PAUSCHALE);
  // ±20 %, unter 30 Franken auf 1, darüber auf 5 gerundet
  const spanne = (v) => { const s = v < 30 ? 1 : 5, r = (x) => Math.round(x / s) * s, a = Math.max(MINDEST, r(v * 0.8)); return `${a}–${Math.max(a + s, r(v * 1.2))}`; };
  return { druck, gesamt, spanne, PAUSCHALE, MINDEST };
})();
