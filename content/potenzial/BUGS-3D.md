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
| 6 | Kameraflug | Ein älterer Flug konnte nach einem neueren landen. Neu zählt `flugNr` in `map3d.js` mit, nur der letzte Flug zählt. | behoben |
| 7 | Gebäude ausblenden | Ausgeblendet wurde nur ein Rechteck um das Zentrum. Neu dient der ganze Parzellenring als Polygon. Offen bleibt: Parzellen mit Loch oder mehreren Teilen werden nur mit dem Aussenring erfasst. | behoben |
| 8 | Axo (Touch) | Bei `pointercancel` blieb das Ziehen hängen. | behoben |
| 9 | Suche (Live 2) | Kommas brachen die Suche, Hausnummern trafen falsche Strassen. Neu: Kommas weg, Treffer mit passender Strasse zuerst, sonst zweite Abfrage «Strasse Nr». Gibt es Strasse oder Nummer nicht, steht ein Hinweis über den ähnlichen Treffern. | behoben |
| 10 | Hängende Abfragen | `json()` hatte keine Zeitgrenze. Neu bricht es nach 20 s mit «Zeitüberschreitung» ab. | behoben |
| 11 | 3D lädt nicht | Scheiterte `map3d.js` oder Cesium, wartete die Seite endlos. Neu erscheint nach höchstens 60 s ein Hinweis, und die Rechnung läuft weiter (geprüft mit blockiertem Skript: keine Seitenfehler). | behoben |
| 12 | Bodenhöhe | `sampleTerrain` konnte ohne Antwort hängen. Neu gilt nach 6 s die Globushöhe als Ersatz. `bodenH` wird beim Adresswechsel zurückgesetzt, damit kein Volumen auf der Höhe der alten Parzelle steht. Auch der Bestand wird nach dem Eintreffen der Höhe nachgezeichnet. | behoben |
| 13 | Schliessen/Öffnen | Ein Timer von `close()` konnte einen neuen Viewer treffen. | behoben |
| 14 | Handy: WebGL-Kontext verloren | Neu erscheint ein Hinweis mit der Schaltfläche «3D neu laden». Die letzte Parzelle wird wiederhergestellt. | behoben |
| 15 | Bahnareal / grosse Parzellen (Live 3) | Bahnhofstrasse 1 Wetzikon (Parzelle 9902, 45 000 m²) liegt in der Zentrumszone A, nicht in einer Bahnzone. Neu erkennt das Tool Bahngrund am ÖREB-Eintrag «Kataster belastete Standorte öV»; dazu gibt es einen Hinweis zu Art. 18/18m EBG. Bei Bahngrund oder Parzellen über 10 000 m² erscheint ein Hinweis statt Varianten; die Kennwerte bleiben als Grössenordnung. Die Kamera geht höchstens 320 m weg (bisher 520 m). Geprüft: 9902 ohne Varianten, Nachbarparzellen am Bahnhof Schwerzenbach/Uster unverändert. | behoben |
| 16 | Hang (Live 4, Review 8) | Bisher stand alles auf der Höhe im Parzellenzentrum. Neu legt das Tool eine Ausgleichsebene durch die Geländehöhen der Grenzpunkte (gleiche Höhenquelle wie das 3D-Gelände). Neubau und Bestand stehen auf der Ebenenhöhe in ihrer Mitte, mit Sockel bis zum tiefsten Punkt unter der Grundfläche. Talseitig schwebt nichts mehr, bergseitig steckt der Körper im Hang. Geprüft: Lediweg 1, Wermatswil. Die Geschosszählung am Hang bleibt eine Annahme (eben gerechnet, Hinweis im Gelände-Abschnitt). | behoben |
| 17 | Suche | Fehlt eine Strasse am gesuchten Ort, kamen Adressen aus anderen Kantonen zuerst. Neu zeigt die Suche nur Adressen im Kanton Zürich, mit dem Hinweis «An diesem Ort nicht gefunden». Fehlt die Hausnummer, kommen die nächstliegenden Nummern zuerst. Eine ältere Antwort überschreibt keine neuere Eingabe mehr. | behoben |
| 18 | Fehlermeldung | Technischer Text (z. B. «Unexpected end of JSON input») stand in der Meldung. Neu gibt es drei klare Fälle: Dienst antwortet nicht, keine Parzelle, ausserhalb des Kantons Zürich. Programmfehler bleiben in der Konsole sichtbar. | behoben |
| 19 | 3D-Bild (`api.bild`, Review 11) | Ohne Render-Ereignis wartete das Bild endlos. Neu kommt nach 5 s «kein Bild». Das Potenzial-PDF nutzt die Axo und ist nicht betroffen. | behoben |
| 20 | Handy 375 px (Zonen B1) | Die Hebel-Liste machte die Seite bis zu 194 px zu breit, weil die erste Spalte `1fr` war und der Wirkungstext nicht umbrach. Neu: `minmax(0,1fr)`, Umbruch erlaubt, unter 600 px einspaltig. Geprüft: Gossau Bergstrasse 20 und Uster Bahnhofstrasse 1 mit scrollWidth 375. | behoben |
| 21 | Seeparzelle Stäfa (Zonen B2) | Seestrasse 20.1 Stäfa liegt auf der Seeparzelle 1580001 (11,6 km², 1423 Stützpunkte). Die Seite fror ein, und das Tool nahm einen 74-m²-Splitter Kernzone als Hauptzone. Neu: Ringe werden vor der Vereinfachung auf 400 Punkte ausgedünnt. Eine Zone mit über 50 % Fläche gilt als Hauptzone (hier «Gewässer»). Ein Bauzonen-Splitter ersetzt eine Nichtbauzone nur ab 300 m² bzw. 10 % Anteil. Geprüft: Ergebnis nach rund 40 s inkl. Laden, «Gewässer», kein Volumen. | behoben |
| 22 | Geländeprofil (Zonen B3) | Bei vielen Stützpunkten war die Anfrage zu lang, geo.admin antwortete ohne CORS. Neu werden höchstens 150 Punkte geschickt. | behoben |
| 23 | Meldung ausserhalb ZH (Zonen B4) | Schon in ed720cb behoben: Der Technik-Text ist weg, und die Suche zeigt nur noch Adressen im Kanton Zürich. | behoben |
| 24 | Bahngrund sicherer (Haupt 5) | Der Kataster belasteter Standorte öV trifft auch Busdepots. Neu gilt nur als Bahngrund, wo Gleise (swissTLM3D, Verkehrsmittel Bahn) auf der Parzelle liegen. Dann gibt es keine Varianten. Der Eintrag im öV-Kataster allein ergibt den Hinweis «möglicherweise Bahngrund», Varianten werden gerechnet. Eigentum (SBB) ist nicht öffentlich abfragbar. | behoben |
| 25 | Grosse Parzellen (Haupt 4) | Ab 10 000 m² rechnet das Tool Varianten und zeigt oben eine Warnung zu Gestaltungsplan und Arealüberbauung. Erst ab 100 000 m² gibt es keine Volumenstudie (Rechenzeit). Geprüft: Werdwies, Bändlistrasse 10, 52 000 m², 6 Varianten. | behoben |
| 26 | Hinweis-Ort (Haupt 3) | Bahn- und Grössenhinweise stehen jetzt direkt unter dem Kopf der Auswertung. | behoben |
| 27 | Suche ausserhalb ZH (Haupt 1) | Gab es keinen Treffer im Kanton Zürich, blieb die Liste leer. Neu steht dort: «Keine Adresse im Kanton Zürich gefunden. Das Werkzeug deckt nur den Kanton Zürich ab.» | behoben |
| 28 | Geländeprofil Stäfa (Zonen B3, Nachtest) | Auch 150 Punkte ergaben noch eine zu lange URL (CORS-Fehler). Neu sind es höchstens 60 Punkte, die URL ist rund 2300 Zeichen lang. Geprüft: Stäfa ohne Konsolenfehler. | behoben |
| 29 | Autobahnparzelle Oberglatt (Zonen B5) | Die Zone «Strassen (HLS)» fehlte in der Tabelle, darum erschienen «noch nicht in unserer Tabelle» und «Grosses Areal». Neu gelten Nichtbauzonen ohne Tabelleneintrag als «keine Bauzone für Wohnen». Erkannt werden sie am Namen: Strasse, Verkehr, HLS, Gewässer, Wald, Landwirtschaft, Freihalte, Reserve, Bahn. Geprüft: Oberglatt 1959. | behoben |
| 30 | Wetzikon 10749 (Zonen Q1) | Geprüft: Alle 616 Eckpunkte der Volumen liegen innerhalb des Parzellenrings. Das graue Gebäude rechts steht ausserhalb der weissen Parzellenlinie (Nachbar), die rote Kante ist eine Baulinie. In der Axo ragt das Punkthaus durch die Projektion seiner Höhe über die Bodenlinie hinaus. | kein Fehler |
| 31 | Grosses Wohnareal zu klein (Zonen B6) | Greifensee 192 (W3, 19 701 m², anrechenbar 10 836 m²) zeigte zuerst einen einzelnen Riegel mit 1 960 m², also 18 % Ausnützung. Ursache: Die Rangfolge gewichtete die Ausnützung nur mit 25 %, und «Ersatzneubau bis» nahm die erstgereihte statt der grössten Variante. Neu wird die Bewertung mit dem Verhältnis zur besten Ausnützung gewichtet. «Ersatzneubau bis» nimmt die grösste Variante. Die Zeilenbebauung hat bis 8 statt 5 Baukörper. Ergebnis Greifensee: zuerst «Zeilen», 7 Baukörper, anrechenbar 9 048 m² (84 %). Bei Kronwiesenstrasse 80 Zürich steht neu die Siedlung (62 %) vorne. Bei Uster und Schwerzenbach bleibt die Reihenfolge, Florastrasse hat weiterhin 4 Varianten. | behoben |

Breitentest der Zonen-Session (B1–B6, Bilder): `BUGS-3D-ZONEN.md`.
| 32 | Parzelle mit Loch / mehrteilig (Schlussdurchgang) | Bisher nahm das Tool bei mehrteiligen Parzellen den ersten Teil und übersah Löcher. Neu: Bei mehreren Teilen rechnet es den grössten, dazu ein Hinweis (Ausnützung bezieht sich auf die ganze Fläche, mit dem Bauamt klären). Löcher, etwa eine andere Parzelle oder ein Baurecht, fallen samt Grenzabstand aus dem Baufeld, ebenfalls mit Hinweis. Geprüft mit manipulierter ÖREB-Geometrie bei Gschwader: Das Baufeld schrumpft von 1 053 auf 893 m², die Lochmitte ist frei. | behoben |
| 33 | PDF: Text läuft in Nachbarspalte | Im Rechenweg liefen lange Werte und Labels über die Spalte, z. B. «festgesetzt 13.4.2026» und «Abstand zwischen eigenen Bauten». Auf der Folgeseite ragte die Hebel-Liste über den rechten Rand. Ursache: Der Text wurde mit der zuletzt gesetzten, kleineren Schriftgrösse umbrochen. Neu wird mit der Zeichengrösse umbrochen, Labels und Hebel-Titel brechen um. Geprüft: PDF Gschwader, Seiten 3, 5, 6. | behoben |
| 34 | Handy: Hebel-Status klebt am Titel | Unter 600 px stand z. B. «GemeinschaftsraumANWENDBAR». Neu steht der Status auf eigener Zeile. In den Variantenkarten bricht «61 %» bzw. «1'014 m²» nicht mehr zwischen Zahl und Einheit. | behoben |
| 35 | Viele Baukörper im 3D | Bei Arealen mit 4 und mehr Baukörpern zeichnet das 3D keine Fenster und Balkone mehr (Greifensee: 291 statt 907 Objekte), zur Entlastung von Handys. Hinweis: Im Testbrowser mit Software-WebGL braucht «Dieses Volumen entwerfen» bei Greifensee rund 45 s, bei Gschwader 12 s. Der Hauptteil ist Software-Rendering, nicht JavaScript (Profil). Auf echten Geräten bitte beobachten. | behoben / beobachten |
| 36 | Texte | Schlussprüfung der Texte: Tausender-Apostroph einheitlich ’, «mit dem Bauamt klären», «Wohnungsvolumen», «1 Linie / 2 Linien» statt «Linie(n)». Sonst keine Funde bei ß, Anführungszeichen, Gedankenstrichen, m² und %. | behoben |
