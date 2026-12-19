# CMS-Tests (Playwright)

Vorher bauen (Befehl aus CLAUDE.md) und `python3 -m http.server 8765` im Repository starten.

- `node content/cms/tests/test.js` – Entwurf, Bilder überleben Neuladen, Prüfung, Nachführen
- `node content/cms/tests/test2.js` – Aktuell, Stellen, Lehrstelle
- `node content/cms/tests/pubtest.js <klon>` – Veröffentlichen gegen eine Nachbildung der GitHub-API (`ghmock.js`)
  auf einem lokalen Klon mit Branch `claude/cms-test`; prüft u. a., dass fremde Änderungen erhalten bleiben.
  Klon anlegen: `git clone --shared --no-checkout . /tmp/klon && git -C /tmp/klon branch claude/cms-test origin/claude/apb-website-redesign-jmiwyv`

Es wird nie auf den Live-Branch geschrieben.
