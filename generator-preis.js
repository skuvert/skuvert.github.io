// Richtpreis für alle Generatoren (schubladen/, vasen/, lithofanie/, qr-schild/) und das Anfrageformular. Nur hier ändern.
// Eckwerte von Simon: Schubladen-Set 455 g, 19 h = CHF 45–65; Vase für Wasser 18 cm (160 g, 6.4 h) = CHF 18–26; Blumentopf rund 5 Franken mehr als diese Vase;
// kleine Vasen deutlich günstiger als grosse. Darum gilt hier kein Mindestauftragswert, wie im Formular bei Mini und Klein.
window.skvPreis = (() => {
  const GRAMM = 0.05;   // Material mit Verschnitt, CHF pro Gramm
  const STUNDE = 1.43;  // Strom, Abnutzung, Fehldrucke, Betreuung, CHF pro Druckstunde
  const ART = { topf: 1.4, deko: 2.2, schild: 1.8 };   // Faktor: Topf mit Untersetzer; Deko-Vasen und zweifarbige QR-Schilder brauchen kaum Material, machen aber gleich viel Arbeit
  const PAUSCHALE = 5;  // Bearbeitung und Verpacken pro Auftrag, gleich wie SETUP_FEE in script.js
  const LICHT = { ohne: 5, mit: 9 };   // Bambu Lab Puck Light zum Lichtbild, pro Stück, ohne oder mit Fernbedienung, immer ohne Batterien
  const druck = ({ g, h, art }) => Math.max(2, Math.round((g * GRAMM + h * STUNDE) * (ART[art] || 1) * 2) / 2);
  const gesamt = (e) => druck(e) + PAUSCHALE + (LICHT[e.licht] || 0);
  // ±20 %, unter 30 Franken auf 1, darüber auf 5 gerundet
  const spanne = (v) => { const s = v < 30 ? 1 : 5, r = (x) => Math.round(x / s) * s, a = r(v * 0.8); return `${a}–${Math.max(a + s, r(v * 1.2))}`; };
  return { druck, gesamt, spanne, PAUSCHALE, LICHT };
})();
