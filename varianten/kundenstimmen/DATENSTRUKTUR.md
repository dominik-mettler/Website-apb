# Datenstruktur Kundenstimme (Vorschlag)

Eine Stimme gehört zu einem Projekt. Gespeichert in `assets/data/cms.json` unter `projekte.<id>.stimme`
(bzw. `neu.<id>.stimme`), übernommen von `tools/projekte_einbauen.py` in `window.APB.projects[].stimme`.
Pro Projekt **eine** Stimme (bewusst: eine starke statt vieler schwacher). Liste `stimmen` erst, wenn wirklich nötig.

## Felder

```json
"stimme": {
  "typ": "zitat",
  "text": "Freigegebener Wortlaut, Deutsch, ohne Anführungszeichen.",
  "text_en": "",
  "en_status": "keine",
  "name": "Vorname Name",
  "name_zeigen": true,
  "funktion": "Präsidentin Baukommission",
  "organisation": "Gemeinde Musterwil",
  "foto": "assets/img/stimmen/333-kff.webp",
  "freigabe": "2027-01-15",
  "einwilligung": true,
  "sichtbar": true,
  "auswahl": ["start", "schulbau"]
}
```

| Feld | Typ | Pflicht | Bedeutung |
|---|---|---|---|
| `typ` | `zitat` \| `sach` \| `auskunft` | ja | Zitat (privat/Investor/Stiftung) · sachliche Projektaussage (öffentlich, ohne Empfehlung) · nur «Referenzauskunft auf Anfrage» |
| `text` | Text, max. ca. 300 Zeichen | bei `zitat`, `sach` | genau der freigegebene Wortlaut. Bei `sach` auch als Liste von Fakten möglich (`text` mit Zeilenumbrüchen → Aufzählung) |
| `text_en` | Text | nein | nur wenn `en_status` = `freigegeben` |
| `en_status` | `freigegeben` \| `keine` \| `ausblenden` | ja | siehe `ENGLISCH.md` |
| `name` | Text | bei `zitat` | |
| `name_zeigen` | bool | ja | `false` = nur Funktion + Organisation (Behörden oft so gewünscht) |
| `funktion` | Text | bei `zitat`, `sach` | |
| `organisation` | Text | ja | wie im Datenblatt/«Bauherr», oder wie freigegeben |
| `foto` | Pfad oder leer | nein | Porträt 1:1, nur wenn in der Einwilligung angekreuzt |
| `freigabe` | Datum (JJJJ-MM-TT) | ja | Datum der schriftlichen Freigabe des Wortlauts |
| `einwilligung` | bool | ja | Haken «Einwilligung liegt schriftlich vor». Ohne `true` wird nichts ausgegeben |
| `sichtbar` | bool | ja | Ausblenden ohne Löschen (z. B. vorübergehend) |
| `auswahl` | Liste | nein | wo zusätzlich gezeigt: `start`, `schulbau`, `wohnungsbau`, `oeffentliche-bauten`, `umbau-sanierung` |

**Nicht in den Daten** (Repo ist öffentlich): Kontaktadresse, Telefon, E-Mail, Scan der Einwilligung, Anfragestatus,
abgelehnte Anfragen, Entwürfe. Diese bleiben intern bei apb (Ablage der unterschriebenen Einwilligung).

## Ausgabe-Regel (Build)

Ausgeben nur, wenn `einwilligung == true` **und** `sichtbar == true` **und** `freigabe` gesetzt.
- Projektseite: unter der Projektbeschreibung, vor den Fakten (Darstellung Variante A/A′/A″/A‴ in `index.html`).
- Start-/Themenseiten: Projekte mit passendem `auswahl`, höchstens 3, neueste Freigabe zuerst (Variante B).
- `typ: auskunft` erscheint nur auf der Projektseite (eine Zeile), nie in der Auswahl.

## SEO (ehrlich)

- **Kein** `AggregateRating`, **keine** Sterne, kein `ratingValue` – eigene Stimmen zählen für Google nicht als Bewertungen,
  Sterne daraus wären irreführend (UWG) und verstossen gegen Googles Richtlinien.
- Zitat als normaler sichtbarer Text in `<figure><blockquote>…</blockquote><figcaption>…</figcaption></figure>`.
- Optional im JSON-LD der Projektseite: `"subjectOf": {"@type": "Quotation", "text": "…", "creator": {"@type": "Person", "name": "…"}}`
  – nur bei `typ: zitat` und `name_zeigen: true`; sonst `creator` als `Organization`. Kein `Review`-Typ (der lädt zu Sternen ein).
- Für echte Bewertungen auf das Google-Unternehmensprofil verlinken (Footer/Kontaktseite), sobald es gepflegt wird.
