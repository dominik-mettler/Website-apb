# Bugliste 3D – Potenzial-Werkzeug

**Testskript:** Scratchpad `t3d.js`, aufgerufen als `node t3d.js [m|s|ms]` (m = iPhone 13, s = langsames Netz mit 300 ms Latenz und 200 kB/s).

**Ablauf des Tests:**
1. Adresse laden.
2. Drei Adressen schnell hintereinander eingeben (400 ms bzw. 300 ms Abstand).
3. Alle Varianten schnell durchklicken.
4. «Entwerfen», dann Wohnungsmix, dann Axo (Pixelprüfung), dann vier Blickrichtungen.
5. PDF erstellen.
6. Präsentation verlassen.
7. Neue Adresse eingeben.

**Was protokolliert wird:**
- Konsolenfehler und -warnungen, Seitenfehler, fehlgeschlagene Requests und HTTP ≥ 400.
- Ob Kopfzeile, interner Zustand und 3D-Volumen zur zuletzt gewählten Parzelle gehören (Abstand des Volumens zum Parzellenzentrum).

| # | Bereich | Befund | Status |
|---|---|---|---|
| 1 | Konsole | 404 auf `assets/data/bzo-zh-neu.json` bei jedem Laden. Die Datei gibt es nicht mehr, alle 160 Gemeinden stehen in `bzo.json`. Der Abruf ist entfernt. | behoben |
| 2 | Schneller Adresswechsel / langsames Netz | Kein Schutz gegen veraltete Antworten: Kam die ÖREB- oder Umgebungsantwort einer früheren Adresse nach der neueren, überschrieb sie Ergebnis und 3D. Neu verwirft ein Lauf-Token (`lauf`) veraltete Antworten in `waehle`, `zeichneParzelle` (inkl. Bodenhöhe) und `renderVolumen`. | behoben |
| 3 | 3D beim Adresswechsel | Volumen und Baufeld der vorherigen Parzelle wurden kurz neu gezeichnet: `letzte` und `aktuellR` blieben stehen, und `boden().then` zeichnete das alte Volumen nach. Neu setzt `waehle` beides sowie `aktuellUmg` zurück. | behoben |
| 4 | Konsole | Gelegentlich CORS-Fehler bei einer Kachel von `ch.kantone.cadastralwebmap-farbe` (z. B. 3/4/2). Die Kachel liefert bei erneuter Abfrage 200, der Fehler ist also vorübergehend beim Server. | extern, beobachten |
| 5 | Konsole | «GPU stall due to ReadPixels» kommt nur vom Software-WebGL im Testbrowser. Auf echten Geräten nicht relevant. | kein Fehler |
