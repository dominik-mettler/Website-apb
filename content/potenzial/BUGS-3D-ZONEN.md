# Bugs 3D / Potenzial – Breitentest (Zonen-Session)

Breitentest 20.12.2026: 64 Adressen quer durch ZH, lokal (`potenzial.html`, Stand 203e856), Playwright/Chromium (SwiftShader-WebGL), 1280×800 und 375×780. Ablauf je Parzelle: laden → 3D → Variante 2 → «Dieses Volumen entwerfen» → Mix/Axo → PDF; danach 375 px.
Screenshots: `content/potenzial/bugs-3d/`.

## B1 – Handy 375 px: Seite zu breit, Texte rechts abgeschnitten (Hebel-Liste)
- **Wo:** praktisch jede Parzelle mit Ergebnis, z. B. Bergstrasse 20, 8625 Gossau (Parz. 8155, W1.7): Überlauf 194 px; Bahnhofstrasse 1, Uster: 51 px. 31 von 55 gemessenen Seiten betroffen (die übrigen: Nichtbauzonen, Altstadt-Kleinstparzellen ohne Hebel-Liste).
- **Schritte:** 375×780 öffnen, Parzelle wählen, nach unten zu «Hebel» (Dach/Attika anrechnungsfrei, Verglaste Balkone, Arealüberbauung …).
- **Soll:** `document.documentElement.scrollWidth` = 375, Text bricht um.
- **Ist:** `li.h-drin/.h-bed/.h-nein` reichen bis x = 426–569 px; Texte und Zahlen rechts abgeschnitten, die ganze Seite lässt sich seitlich schieben.
- **Ursache (vermutet):** `.pz-hebel-l li { grid-template-columns: 1fr auto }` – `1fr` hat min-content-Breite; lange Titel/Badges («HIER NICHT», «MIT VORAUSSETZUNG») und Zahlen («+ 639 m³ (BMZ +0.7) · +1 VG …») erzwingen die Breite. Vorschlag: `minmax(0,1fr) auto`, Badge umbrechen lassen, `overflow-wrap:anywhere` für Kleintext.
- **Bild:** `bugs-3d/bug1-gossau-375.png`
- **Status:** behoben (4844ab8). Nachtest live 20.12.2026: 36 von 36 Parzellen scrollWidth 375, alle `details` offen, keine Konsolenfehler.

## B2 – Seite friert ein bei sehr grosser/komplexer Parzelle (Strassenparzelle)
- **Wo:** Seestrasse 20.1, 8712 Stäfa (Adresspunkt liegt auf der Strassenparzelle 1580001, EGRID CH570877117688, Polygon mit 1423 Stützpunkten). Gleiches passiert bei jedem Klick auf eine Strasse.
- **Schritte:** Adresse suchen oder auf die Seestrasse klicken.
- **Soll:** Ergebnis oder Hinweis «Strassen-/Verkehrsfläche, keine Bauzone» innert Sekunden.
- **Ist:** Hauptthread blockiert: nach 60 s reagiert die Seite nicht mehr (kein `evaluate`, kein Screenshot möglich), auch nach 180 s nicht. Kein Ergebnis.
- **Vermutung:** Raster/Variantenrechnung bzw. Umgebung (geodienste, BBox der ganzen Strasse) über die ganze Strassenparzelle. Vorschlag: Parzellen ausserhalb Bauzone oder mit > n Stützpunkten / > x m² vor der Volumenrechnung abfangen.
- **Bild:** keins möglich (Seite eingefroren).
- **Status:** behoben – live 8594be8: Stäfa zeigt «Gewässer», kein Volumen, Seite reagiert.

## B3 – Gelände-Profil: URL zu lang → CORS-Fehler, kein Gefälle
- **Wo:** Stäfa (oben): `profile.json`-Anfrage mit 12 556 Zeichen; geo.admin antwortet ohne CORS-Header → `Access to fetch … blocked`, Konsolenfehler.
- **Soll:** Gefälle auch bei Parzellen mit vielen Stützpunkten.
- **Ist:** Abfrage scheitert; Konsolenfehler; kein Geländehinweis.
- **Vorschlag:** Ring vor `gelaende()` auf ≤ ~150 Punkte vereinfachen (jeden k-ten Punkt) oder POST.
- **Status:** behoben (beda086) – Nachtest live 8594be8: Stäfa ohne CORS-Fehler.

## B4 – Ausserhalb ZH: technische Fehlermeldung im Text
- **Wo:** Sonnenbergstrasse 10, 8512 Wetzikon TG.
- **Ist:** «Für diesen Ort konnte kein ÖREB-Auszug geladen werden (nur Kanton Zürich). (Failed to execute 'json' on 'Response': Unexpected end of JSON input)».
- **Soll:** nur der erste Satz; technischer Teil in die Konsole.
- **Status:** behoben – live: «… Das Tool deckt nur den Kanton Zürich ab.»

## B5 – Autobahnparzelle: falscher Hinweistext
- **Wo:** Glattstrasse 1.5, 8154 Oberglatt (Parz. 1959, EGRID CH887789267722, 1'893'382 m²). Neu Hauptzone «Strassen (HLS)» (vorher Lk).
- **Ist:** «Diese Zone ist noch nicht in unserer Tabelle (nur Wohnzonen erfasst)» und «Grosses Areal (1'893'382 m²): … Gestaltungsplan oder Arealüberbauung».
- **Soll:** wie bei Gewässer/Landwirtschaft: «Strassen (HLS): keine Wohnzone», kein Arealhinweis.
- **Status:** behoben – live (7560cd7/5883d09): «Strassen: keine Bauzone für Wohnen.»

## Frage Q1 – Wetzikon Parz. 10749: Bestand und Axo
- Guyer-Zeller-Strasse 5 (WG2.9). Tool: Bestand MFH 716 m², 20 Whg. Im 3D steht rechts innerhalb der weissen Parzellenlinie ein graues Gebäude mit roter Kante (eigener Bestand nicht ausgeblendet oder Nachbar?). In der Axo ragt das Punkthaus links über die rote Strichlinie. Nicht eindeutig als Bug – bitte mit den Daten prüfen.
- **Antwort Potenzial 20.12.2026: kein Fehler.** Alle 616 Volumen-Ecken liegen im Parzellenring; das graue Gebäude ist ein Nachbar ausserhalb, die rote Kante eine Baulinie; in der Axo verdeckt das Punkthaus die Strichlinie (Projektion).
- **Bilder:** `bugs-3d/q1-wetzikon-10749-3d.png`, `bugs-3d/q1-wetzikon-10749-axo.png`

## Nachtest live 8594be8 (20.12.2026)
- Gemischte Zonen: Uitikon 582 (W2a + Wald) → W2a, Dielsdorf 1960 (W2/3 + WG3/4) → W2/3 (grösster Anteil), Hinwil 2444 / Greifensee 919 → Lk, Fischenthal 3348 → neu «Gewässer» (vorher Lk; Flächenanteile nicht geprüft).
- Uster B6799 Variante 2: Volumen jetzt klar sichtbar. Dielsdorf 1960: Gelände im Baufeld wirkt grob (Geländekachel unter oranger Fläche) – kein Fehler erkennbar, wahrscheinlich Software-WebGL.

## B6 – Grosses Wohnareal: Volumen viel zu klein (nur ~18 % der zulässigen GF)
- **Wo:** Im Langacher 5, 8606 Greifensee (Parz. 192, W3, 19'701 m², 4 MFH Baujahr 1967/68, 87 Whg.).
- **Ist:** «Ersatzneubau bis ca. 1'960 m² (× 0.2)»; 6 Varianten, im 3D steht ein einzelner Riegel am oberen Parzellenrand, der Rest des Baufelds bleibt leer.
- **Soll:** W3 Greifensee AZ 0.55 → ca. 10'800 m² anrechenbare GF (vor Abständen/Längen); mehrere Baukörper über das Areal, oder klarer Hinweis, dass nur ein Teil gerechnet wird.
- **Schritte:** Adresse suchen, warten (Varianten nach ~11 s), Variante 1.
- **Bild:** `bugs-3d/b6-greifensee-192.jpg`
- **Status:** behoben (1c8402b, live 0f77723). Nachtest: Greifensee 192 «Ersatzneubau bis ca. 11'370 m²», erste Variante Zeilenbebauung, 7 Baukörper im Areal auf dem Gelände (`bugs-3d/b6-greifensee-192-nach.jpg`). Vorher/nachher 18 Parzellen: grosse Areale grösser (Dielsdorf 1960: 1'352 → 2'028 m², Zürich AR6474: 3'229 → 5'023 m², Wallisellen 10360: 858 → 1'248 m²), 14 kleinere Parzellen unverändert (GF, erste Variante, Anzahl). 11'370 m² liegt über AZ 0.55 × 19'701 = 10'836 m²: laut Potenzial inkl. anrechnungsfreiem Dach-/Attikageschoss (§ 255 Abs. 3 PBG), anrechenbar 9'048 m²; vergleichbar mit «Heute ca. 11'439 m²» (GWR). Kein Fehler.

## Nachtest live 5883d09/7560cd7 (20.12.2026, Abend)
- B3: Stäfa ohne CORS-Fehler (Profil mit ≤ 60 Punkten). B5 behoben.
- Gleiserkennung: Winterthur HB (ST10149), Dübendorf (15922), Thalwil (10175) → Hinweis «Auf der Parzelle liegen Gleise … Bahngrund», keine Varianten. Ok.
- Suche ausserhalb ZH: «An diesem Ort nicht gefunden – Treffer an anderen Orten im Kanton Zürich: …». Ok.
- Grosses Areal Greifensee: Seite bleibt bedienbar (eine Blockade ~5 s beim Rechnen), aber B6.

## Nebenbefund
- Jeder Seitenaufruf: 404 auf `assets/data/bzo-zh-neu.json` – behoben (Abruf entfernt), live kein 404 mehr.

## Geprüft ohne Befund
- 62 Parzellen geladen (Hang, Ecke, Wald/Gewässer, < 300 m², > 10 000 m², Kernzone, Zone ohne Ziffer, Uster/Wetzikon mit festgesetzter Revision, MFH-Umgebung, Altstadt-Grenzbau, ausserhalb ZH). Keine `pageerror`-Ausnahmen, 3D lädt überall (ausser B2).
- 18 Parzellen mit Varianten durch den ganzen Ablauf (3D → Variante 2 → Axo → PDF): Variantenwechsel wirkt, eigene Bauten ausgeblendet, Nachbarn sichtbar, Volumen auf Gelände/im Baufeld, Axo im PDF = Axo im Tool (Stichprobe 3 PDFs).
- Unklar, nicht als Bug gemeldet: Wetzikon Guyer-Zeller-Strasse 5 (Parz. 10749): Punkthaus in der Axo teilweise ausserhalb der gestrichelten Linie – Parzelle ist ein langer Streifen, Ausschnitt nicht eindeutig. Uster Z5 (B6799) und Dielsdorf (1960): Gelände in Variante 2 grob/holprig (Kachel-Nachladen?).
- Viele Kleinparzellen/Kernzonen: «Baufeld zu klein» → keine Varianten (fachlich plausibel, nicht geprüft).

## Breitentest 2 (live, 21./22.12.2026)
32 neue Adressen in 32 bisher nicht getesteten Gemeinden (Hang, Kern, Industrie, Misch, Ecke, Spitz, MFH, EFH; durch Geokodierung teils anderer Fall als geplant). Mobil 375 px ohne Überlauf, keine Konsolenfehler, Axo lesbar, Neubauten am Hang auf dem Gelände, Industrie zeigt korrekt «keine Wohnungen», Kernzonen ohne Dichte zeigen korrekt «keine Geschossfläche».

### B7 – Zollikon, Höhestrasse 10, Parzelle 6802 (W 2.10, 830 m²)
- **Ist:** beiger Block ca. 8–10 Geschosse hoch auf/neben dem schmalen Parzellenstreifen; Baufeld 254 m², 0 Varianten (`bugs-3d/b7-zollikon-6802.jpg`).
- **Soll:** kein überhohes Volumen in W2 bzw. Erklärung.
- **Status:** kein Fehler – amtlicher Bestand (GWR: MFH 1992, 6 Geschosse ≈ 18 m), Gelände fällt ca. 2 m.

### Q2 – Hombrechtikon, Drusbergstrasse 10, Parzelle 7271 (W 2/30, 1'176 m²)
- Baufeld nur 166 m², 0 Varianten; Wald und Bachtobel angrenzend – plausibel, falls Wald-/Gewässerabstand eingerechnet (`bugs-3d/q2-hombrechtikon-7271.jpg`). Bestätigt: Gewässer-/Waldabstandslinie und Gewässerraum eingerechnet. Texte «zu klein …» (nennt ÖREB-Linien) und «nicht betroffen (z. B. Gewässerraum, Wald)» korrigiert (Potenzial e08bcb5); Nachtest live (165b6b3) ok: «… Abstandslinien bzw. Gewässerraum aus dem ÖREB»; «33 weitere Themen nicht betroffen.» ohne Beispiele.
