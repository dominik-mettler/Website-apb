# CMS-Tests (Playwright)

Vorher bauen (Befehl aus CLAUDE.md) und `python3 -m http.server 8765` im Repository starten.

- `node content/cms/tests/test.js` – Entwurf, Bilder überleben Neuladen, Prüfung, Nachführen
- `node content/cms/tests/test2.js` – Aktuell, Stellen, Lehrstelle
- `node content/cms/tests/bildtest.js` – Alt-Text (Pflicht bei neuen Fotos), Planart, neues Projekt löschen
- `node content/cms/tests/projtest.js` – Beteiligte, Standort per Karte, Suchmaschinen mit Google-Vorschau
- `node content/cms/tests/vorschautest.js` – Vorschau Desktop/Handy mit dem Entwurf
- `node content/cms/tests/buerotest.js` – Büro (Team, Porträt, Kontakt mit Prüfung), Kennzahlen
- `node content/cms/tests/bedientest.js` – Tastatur (Tabs, Fokus im Dialog), Pflichtfelder, kein Datenverlust beim Neuladen
- `node content/cms/tests/xss2.js [seite]` – Schadcode in allen neuen Feldern (CMS, Vorschau; mit «seite» auch die gebauten Seiten)
- `node content/cms/tests/entest.js` – Englisch Feld für Feld (Vorschlag / von Hand / Deutsch geändert), Zusammenführen, Mitwandern beim Umsortieren/Löschen
- `node content/cms/tests/pubtest.js <klon>` – Veröffentlichen gegen eine Nachbildung der GitHub-API (`ghmock.js`)
  auf einem lokalen Klon mit Branch `claude/cms-test`; prüft u. a., dass fremde Änderungen erhalten bleiben.
  Klon anlegen: `git clone --shared --no-checkout . /tmp/klon && git -C /tmp/klon branch claude/cms-test origin/claude/apb-website-redesign-jmiwyv`

Es wird nie auf den Live-Branch geschrieben.

Vor jedem Lauf der Veröffentlichen-Tests den Test-Branch im Klon zurücksetzen: `git -C /tmp/klon branch -f claude/cms-test origin/claude/apb-website-redesign-jmiwyv`.
