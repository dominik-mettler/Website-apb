# Übergabe Kundenstimmen (Nebensession, Stand 19.12.2026, 06:00)

Branch `claude/great-bell-ukqfdm`. Geändert wird **nur** `varianten/kundenstimmen/`. Hauptseite, `tools/`, `content/`, `assets/`, CMS und Build sind unverändert.

## Fertig
| Datei | Inhalt |
|---|---|
| `index.html` | Vorschau: **A** Stimme auf der Projektseite (A1 Zitat mit Foto, A2 ohne Foto/ohne Namen, A3 öffentliche Bauherrschaft: Sachaussage ohne Empfehlung, A4 nur «Referenzauskunft auf Anfrage») · **B** Auswahl auf Start-/Themenseiten (max. 3, Seite per Knopf simuliert) · **C** wiederkehrende Bauherrschaften (echte Zahlen, keine Zitate nötig). Stil `assets/css/style.css`, Handy + Desktop, Tastatur (Knöpfe mit `aria-pressed`, sichtbarer Fokus, Bild-Links beschriftet). Alle Stimmen als «Beispiel – noch keine echte Stimme» markiert. A2 zeigt zusätzlich die englische Seite ohne freigegebene Übersetzung (deutsches Original, `lang="de"`, «Original in German»). |
| `ANFRAGELISTE.md`, `anfrageliste.csv` | 45 realisierte Projekte aus `assets/js/data.js`, neueste zuerst; Teil A je Bauherrschaft (27 Anfragen), Teil B je Projekt. Typ, Kontakt bei apb (Projektleitung laut Daten), Status «offen». Kontaktpersonen leer. CSV = interne Arbeitsliste für Excel. |
| `anfrageliste_erzeugen.js` | erzeugt beide Listen neu: `node varianten/kundenstimmen/anfrageliste_erzeugen.js` |
| `stimmen_pruefen.py` | Prüfskript (ändert nichts): Stimmen in `cms.json` gegen die Regeln (Einwilligung, Freigabedatum, Pflichtfelder je Typ, Englisch, Foto vorhanden, Länge) und alle HTML-Seiten auf Sterne-Markup. Vorschlag: nach Einbau in den Build-Ablauf aufnehmen. |
| `vorlagen/1-anfrage-privat.md` | Anfrage private Bauherrschaften/Investoren |
| `vorlagen/2-anfrage-oeffentlich.md` | Anfrage öffentliche Bauherrschaften inkl. SBB: Neutralität, Wahl Sachaussage / Referenzauskunft / keine Nennung, Ablehnen ausdrücklich angeboten |
| `vorlagen/3-leitfragen.md` | 4 Leitfragen für konkrete Aussagen + Regeln für apb (nicht umformulieren, Kürzung erneut freigeben) |
| `vorlagen/4-einwilligung.md` | Einwilligung: Name, Funktion, Organisation, Art, Foto, Wortlaut DE/EN, Verwendung, Widerruf (5 Arbeitstage), DSG, Hinweis öffentlicher Versionsverlauf, Ort/Datum/Unterschrift |
| `vorlagen/5-dank.md` | Dankesmail mit Link |
| `DATENSTRUKTUR.md` | Feld `stimme` pro Projekt in `cms.json` → `APB.projects[].stimme`; Ausgaberegel; SEO ohne Sterne/`AggregateRating`, höchstens `Quotation` |
| `ENGLISCH.md` | Übersetzung nur freigegeben, sonst deutsches Original mit «Original in German» oder ausblenden; nicht in DeepL-Automatik |
| `CMS-SPEC.md` | für die CMS-Session: Felder, Pflichtangaben, Speichern nur mit Haken «Einwilligung liegt schriftlich vor», Widerruf = löschen statt ausblenden |

## Wichtige Erkenntnis
Das Repo ist **öffentlich** (GitHub Pages). Daraus folgt: keine Kontaktpersonen, kein Anfragestatus, keine Entwürfe und keine ausgeblendeten Stimmen im Repo oder in `cms.json`. Das ist in Liste, Datenstruktur und CMS-Spezifikation berücksichtigt.

## Entscheide für Thomas und Pia
1. **Darstellung:** Empfehlung C sofort (geht ohne Zitate, nur Institutionen), A sobald die ersten Stimmen freigegeben sind, B erst ab ca. 5 Stimmen. Mit oder ohne Porträtfotos?
2. **Wer fragt an:** Vorschlag: wer das Projekt geleitet hat (Spalte «Kontakt bei apb»); Projekte von Peter Brader → Thomas oder Pia?
3. **Ab welchem Projektjahr:** Vorschlag ab 2014 (18 Bauherrschaften, Ansprechpersonen meist noch im Amt), ältere nur bei wiederkehrenden Bauherrschaften (SBB, Stadt Uster, RAK AG).
4. **SBB** wie öffentlich behandeln (Bundesbetrieb, Beschaffungsrecht)? Kirchgemeinden ebenso? (So in der Liste.)
5. Variante C: Zuordnung RAK AG ↔ Baugesellschaften Seegarten/Lediweg bestätigen (in C als eine Gruppe gezählt, in der Anfrageliste getrennt).
6. Google-Unternehmensprofil pflegen und verlinken (echte Bewertungen statt eigener Sterne).

## Hinweise fürs Zusammenführen
- Konfliktfrei: nur neue Dateien in `varianten/kundenstimmen/`. Mein Branch enthält den Stand von `claude/apb-website-redesign-jmiwyv` (zusammengeführt), ist also direkt übernehmbar.
- Auf dem Website-Branch liegt eine Kopie desselben Ordners zum Live-Prüfen (Stand vor Englisch-Beispiel und Prüfskript; seither nicht mehr gepusht). Beim Zusammenführen gewinnt der Stand von hier.
- In `content/OFFENE-PUNKTE.md` beim Punkt «Kundenstimmen» ergänzen (bewusst nicht selbst geändert, wegen paralleler Sessions):
  `→ Vorschau, Anfrageliste, Vorlagen, Datenstruktur und CMS-Spec: varianten/kundenstimmen/ (siehe UEBERGABE.md). Entscheide offen: Darstellung, wer fragt an, ab welchem Jahr.`
- Nicht in den Build einbauen, bevor echte Stimmen mit Einwilligung vorliegen. CMS-Umbau gemäss `CMS-SPEC.md` macht die CMS-Session.
- `varianten/` ist `noindex` (Meta-Tag in `index.html`); die .md/.csv-Dateien sind trotzdem öffentlich abrufbar – enthalten aber nur Daten, die ohnehin auf der Website stehen.
