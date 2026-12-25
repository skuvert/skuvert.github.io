# QR-Schild-Generator

Schilder mit QR-Code für Gäste-WLAN, Google-Bewertung, Speisekarte, Webseite, Kontakt und Fundsachen: https://www.skuvert.ch/qr-schild/

Eine einzige Datei (`index.html`), keine Abhängigkeiten, kein Server. Alles rechnet im Browser, auch das WLAN-Passwort bleibt dort.
Der Richtpreis kommt aus `../generator-preis.js` (Art `schild`). Druckerliste und 3MF-Aufbau stammen aus dem Schubladenorganizer.
Selbsttest: `node test.mjs`

Eingebaut sind earcut (Mapbox, ISC-Lizenz) sowie Umrisse der Schriften Plus Jakarta Sans und JetBrains Mono (beide SIL Open Font License 1.1).
