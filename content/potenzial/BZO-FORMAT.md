# BZO-Datenformat des Potenzial-Werkzeugs (Stand 19.12.2026)

Für alle, die Gemeinden erfassen (z. B. `assets/data/bzo-zh-neu.json`). Gleiches Format wie `assets/data/bzo.json`, das aus `content/potenzial/bzo_daten.py` erzeugt wird.

## Grundregeln
- **Nichts schätzen.** Ein Feld, das die BZO nicht belegt, weglassen. Das Werkzeug zeigt dann «nicht erfasst» bzw. rechnet mit kantonalem Recht.
- Jede Zone braucht `artikel`. Jede Gemeinde braucht `quelle` (URL des BZO-PDF), `stand` und `rechtsstand`.
- Einheiten: Längen und Höhen in **m**, Flächen in **m²**, Ziffern als **Anteil** (AZ 40 % = `0.4`), BMZ in **m³/m²**.
- Zonen-Schlüssel genau wie im ÖREB-Kürzel (Text in Klammern im ÖREB, z. B. «Wohnzone 2-geschossig (W2/40)» → `"W2/40"`). Das Werkzeug vergleicht ohne Leerzeichen und Gross/Klein, ein «G» am Ende darf fehlen. `"W1 Ost"` passt auch auf ÖREB-«W1».
- Gemeinde-Schlüssel: Name klein, Umlaute ausgeschrieben, ohne «ZH» (`"wetzikon"`, `"faellanden"`). `name` ist der Anzeigename.
- Felder auf Gemeinde-Ebene gelten für alle Zonen und können in einer Zone mit demselben Namen überschrieben werden (z. B. `dachaufbauten`).

## Gemeinde-Ebene

| Feld | Pflicht | Typ / Einheit | Bedeutung |
|---|---|---|---|
| `name` | ja | Text | Anzeigename |
| `stand` | ja | Text | Fassung, Datum der Festsetzung/Genehmigung, IVHB oder alt |
| `rechtsstand` | ja | `in_kraft` · `festgesetzt` · `teilweise` · `pruefen` | `festgesetzt` = nicht genehmigt, wirkt nur einschränkend (§§ 234 f. PBG); `pruefen` = Inkraftsetzung nicht belegt |
| `quelle` | ja | URL | BZO-PDF (am besten oerebdocs.zh.ch) |
| `artikel` | ja | Text | Artikel der Grundmasstabelle |
| `ivhb` | ja | bool | `true` = harmonisierte Begriffe (Fassadenhöhe, Attika fassadenbündig, § 255 Abs. 3 neu), `false` = altes Recht |
| `zonen` | ja | Objekt | Zonen, siehe unten |
| `grosser_abstand` | nein | Text | Regel, wo der grosse Grundabstand gilt (Anzeige) |
| `grosser_abstand_frei` | nein | `true` · `"strasse"` | Seite frei wählbar; `"strasse"`: liegt sie an der Strasse, gilt nur der Strassenabstand |
| `abstand_red_vg` | nein | m | Grundabstand kleiner je weggelassenes Vollgeschoss |
| `abstand_red_3m` | nein | m | Grundabstand kleiner je 3 m weniger Fassadenhöhe |
| `areal` | nein | Text | Regeln Arealüberbauung (Anzeige) |
| `areal_zonen` | nein | Liste | Zonen mit Arealüberbauung; `[]` = nach BZO nicht vorgesehen |
| `areal_min` | nein | m² | Mindestfläche |
| `areal_bonus_rel` / `areal_bonus_abs` | nein | Anteil / m³/m² | Ziffer-Bonus relativ (0.1 = +10 %) / BMZ absolut |
| `areal_vg_plus`, `areal_fh_plus` | nein | Anzahl / m | Zuschlag Vollgeschosse / Fassadenhöhe |
| `areal_vg`, `areal_fh` | nein | Anzahl / m | absolute Werte statt Zuschlag |
| `areal_vg_frei` | nein | bool | Geschosszahl frei innerhalb der Höhe |
| `areal_laenge` | nein | `"frei"` · Zahl · `"+10"` · `"x2"` | Gebäudelänge: frei, Maximum, Zuschlag m, Faktor |
| `gewerbe_bonus` | nein | Text | Anzeige |
| `gewerbe_bonus_rel` | nein | Anteil | Mehrausnützung für dauernd gewerbliche Nutzung (0.2 = +⅕) |
| `kleinbauten_bmz` | nein | m³/m² | BMZ-Zuschlag für Klein-/Anbauten |
| `dachaufbauten` | nein | Anteil | max. Anteil der Fassadenlänge (sonst § 292 PBG: ½ neu, ⅓ alt) |
| `mindest_az_anteil` | nein | Anteil | Mindestausnützung |
| `pp_regel` | nein | Text | Pflichtparkplätze mit Artikel |
| `naeherbau_ausgeschlossen` | nein | bool | BZO schliesst Näherbaurecht aus |
| `*_artikel` | nein | Text | Artikel zu `areal_`, `gewerbe_`, `abstand_red_`, `mindest_` |

## Zonen-Ebene

| Feld | Typ / Einheit | Bedeutung |
|---|---|---|
| `artikel` | Text | **Pflicht** |
| `az` · `bmz` · `uez` | Anteil · m³/m² · Anteil | genau eine Dichteziffer, sonst `gf_modus: "baufeld"` |
| `az_plz` | Objekt PLZ → Anteil | optional: abweichende AZ je Ortsteil, gewählt nach der PLZ der gesuchten Adresse (z. B. Volketswil KII `{"8604": 0.60}`); `az` ist dann der vorsichtige Wert ohne PLZ |
| `gfz_gruen` | Anteil | Grünflächenziffer min. |
| `vg`, `dg`, `attika`, `ug` | Anzahl | max. Voll-, Dach-, Attika-, anrechenbare Untergeschosse |
| `fh`, `fh_giebel`, `fh_attika`, `fh_flach` | m | Fassadenhöhe trauf-/giebelseitig, mit Attika, bei Flachdach |
| `gh`, `firsthoehe`, `gesamthoehe` | m | altes Recht: Gebäude-/Firsthöhe; Gesamthöhe |
| `laenge`, `laenge_min` | m | Gebäudelänge max./min. |
| `tiefe_min`, `tiefe_max` | m | Gebäudebreite (Kern-/Dorfzonen) |
| `ga_k`, `ga_g`, `ga_max` | m | kleiner/grosser Grundabstand, Höchstmass mit Zuschlag; nur `ga_k` = einheitlicher Grundabstand |
| `mlz`, `mlz_g` | [Anteil, m] | Mehrlängenzuschlag [Faktor, zuschlagsfreie Länge]; `mlz_g` für die grosse Seite |
| `mlz_max` | m | Maximum Zuschlag |
| `vorzone` | m | Strassenabstand abweichend von § 265 PBG (0 = an die Strassengrenze) |
| `gf_modus` | `"baufeld"` | ohne Dichteziffer: Baufeld × Geschosse |
| `dachform` | `"sattel"` | Steildachpflicht |
| `wohnen` | bool | `false` = keine Wohnzone |
| `wohnanteil_min`, `wohnanteil_max` | Anteil | Wohnanteil |
| `gewerbe` + `az_bonus` | bool + Anteil | Zone mit Gewerbeerleichterung |
| `eg_bonus_bmz`, `gewerbe_bmz_anrechnung` | m³/m² · Faktor | BMZ-Sonderregeln |
| `ug_wohnen` | Text | Wohnen im UG |
| `hinweis` | Text | alles, was nicht in Felder passt |

## Beispiel
```json
"uster": {
  "name": "Uster", "stand": "Teilrevision 13.4.2026 (IVHB)", "rechtsstand": "festgesetzt", "ivhb": true,
  "quelle": "https://oerebdocs.zh.ch/getDoc?docid=17301", "artikel": "Art. 29 + 33",
  "abstand_red_vg": 1.0, "dachaufbauten": 0.3333,
  "zonen": {
    "W3/50": {"az": 0.5, "vg": 3, "dg": 2, "attika": 1, "ug": 1, "fh": 11.4, "laenge": 40,
              "ga_k": 5, "ga_max": 10, "mlz": [0.3333, 12], "artikel": "Art. 29, 45"}
  }
}
```

## Prüfen vor Abgabe
- JSON gültig (`python3 -m json.tool datei.json`).
- Für jede Gemeinde eine Test-Adresse im Werkzeug öffnen: Zone erkannt, Werte stimmen mit der BZO-Tabelle überein.


## Nachtrag 19.12.2026 (Abstimmung mit der Zonen-Session)
- `ivhb` auch auf **Zonenebene** möglich, für Gemeinden, die altes Recht und IVHB mischen. Reihenfolge im Werkzeug: Zone, dann Gemeinde. Fehlt beides: `fh` gesetzt → IVHB; nur `gh` → altes Recht; sonst Text in `stand`.
- `laufend` (Gemeinde, Text): laufende oder festgesetzte Revision. Das Werkzeug rechnet mit der geltenden BZO und zeigt einen Warnhinweis (§§ 234 f. PBG: beantragte oder festgesetzte Planung kann entgegengehalten werden, längstens 3 Jahre).
- Wo die BZO keinen Grenzabstand festlegt, bitte `ga_k: 3.5` (kantonales Minimum, § 270 Abs. 1 PBG) explizit setzen. Fehlt `ga_k`, warnt das Werkzeug «nicht erfasst, mit 3.5 m gerechnet».
- Uster und Wetzikon (geltende BZO) sowie Schwerzenbach kommen aus `content/zonen/bzo/198.json`, `121.json` und `197.json`. Die Revisionswerte von Uster und Wetzikon liegen in `content/potenzial/bzo-laufend.json`.
- **Felder, die das Werkzeug zusätzlich auswertet** (bitte aus dem geltenden Text erfassen, soweit geregelt):
  - Gemeinde: `abstand_red_vg` oder `abstand_red_3m` mit `abstand_red_artikel`; `grosser_abstand_frei` bzw. `grosser_abstand_seiten`; `areal_min`, `areal_zonen`, `areal_bonus_rel`/`_abs`, `areal_vg_plus`/`areal_vg`/`areal_vg_frei`, `areal_fh_plus`/`areal_fh`, `areal_laenge`; `dachaufbauten`; `gewerbe_bonus_rel`; `pp_regel`; `rechtsstand`.
  - Zone: `gf_modus: "baufeld"` (Kernzonen ohne Ziffer, mit VG und Abstand), `vorzone`, `mlz`/`mlz_g`/`mlz_max`, `tiefe_max`.
