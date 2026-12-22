# Offene Punkte (Stand 20.11.2026)

## Für Thomas / Geschäftsleitung
- **Social Media:** apb hat aktuell keine Profile (LinkedIn, Instagram …). Empfehlung: mindestens ein LinkedIn-Firmenprofil –
  wird dann im Footer verlinkt und in den strukturierten Daten für Google hinterlegt (sameAs).
- **Betrieb/Hosting:** noch nicht entschieden (Optionen A/B/C im PDF «Sicherheit und Umstieg», Empfehlung B: Schweizer Hoster, Konto auf apb).
- **Heutiger Website-Verwalter:** Name/Vertrag unbekannt (Website von team:orange gebaut, Server bei Hetzner, DNS über «namesrv»/RegistryGate,
  E-Mail separat über Hosted Exchange/AppRiver) – Verträge und Kündigungsfristen klären.
- **Nicht realisierte Projekte – Umgang klären:** Kirchgemeindehaus Pfäffikon (320, Planerwahl 1. Rang, Auftrag ging nicht an apb)
  und Gemeindehaus Küsnacht (312, Planerwahl 1. Rang, nicht ausgeführt). Vorerst als «Nicht realisiert» online und in der Zeitachse
  bei 2022 bzw. 2020 eingeordnet (ohne Jahr auf der Projektseite). Frage: so zeigen, unter «Wettbewerbe» verschieben oder entfernen?
- Arealentwicklung Zürcherstrasse: 281 (MFH Zürcherstrasse) und 347 (Gewerbebau Tolackerstrasse) bleiben getrennt und sind gegenseitig verlinkt.
  Weitere Etappe (kleineres MFH, Zürcherstrasse 16) ist in der Baueingabe – später als eigenes Projekt mit 'areal' ergänzen; 281 hat noch ältere Angaben.
- Thomas’ Liste mit Verbesserungen und Fragen: ausstehend.
- **Kundenstimmen (Wunsch Thomas, 14.12.2026):** bisherige Bauherrschaften rückwärts-chronologisch anfragen – kurzes Zitat
  mit Name und Funktion, schriftliche Einwilligung. Vorgeschlagene Darstellung: Zitat auf der jeweiligen Projektseite (mit Projektbezug)
  plus Auswahl auf Startseite/Themenseiten; im CMS als Feld pro Projekt. Achtung öffentliche Bauherrschaften: Behördenmitglieder/Verwaltung
  dürfen sich wegen Neutralität im Beschaffungswesen oft nicht öffentlich für Anbieter aussprechen → vorher fragen, ggf. nur Sachaussage
  oder Referenzauskunft. Ergänzend: Google-Bewertungen (Unternehmensprofil).
- **Farbvarianten (später umsetzen, als umschaltbare Varianten):** OG dunkel (heute) · A Hell/Papier (#f4f2ed / Text #1a1917 / Akzent #d94a1f)
  · B Beton/Sand (#d9d4ca / #1f1d1a / #c2451c) · C Anthrazit/Salbei (#1b1f1e / #e8ebe7 / Akzent #9fb8a0 oder apb-Orange). Kontraste geprüft (siehe Chat 14.12.2026).
- **UI-Feinschliff, 10 Details (Video von Dominik, 14.12.2026, berkan.ki) – bei Gelegenheit auf der ganzen Seite prüfen:**
  1. verschachtelte Rundungen: innerer Radius = äusserer Radius − Abstand · 2. halbtransparente Rahmen (z. B. rgba statt fixer Grauton)
  3. Farben in OKLCH (gleichmässige Helligkeit) · 4. Verläufe in OKLCH (kein graues «Loch» in der Mitte) · 5. Strichstärke der Icons = Schriftgewicht
  6. feiner, halbtransparenter Rand um Bilder (Bildkante gegen Hintergrund) · 7. Übergänge mit leichter Unschärfe · 8. Dark Mode: Ebenen über hellere Flächen statt Schatten
  9. 100vh auf dem Handy vermeiden (dvh/svh) · 10. Karussell-Ränder ausblenden (Maske) und Freisteller-Bilder mit weissem Hintergrund ins Layout einbetten.
  → Stand 18.12.2026: 4, 5, 6, 7 umgesetzt (weichere Abdunklungen, Icons 1,5px, Bildkante, Unschärfe nur bei Text). 2, 8, 9 waren schon erledigt; 1, 3, 10 bewusst weggelassen (Seite eckig, OKLCH ohne sichtbaren Gewinn, angeschnittenes Karussellbild ist gewollt).
- **Ideen aus fremdem Vorschau-Entwurf (Re-Athlete Media, 14.12.2026):** FAQ-Block «Gut zu wissen» (gut für Suche und KI), mobile Fixleiste
  Anrufen/E-Mail, Budgetrahmen im Text. Deren Kundenstimmen waren nur Platzhalter.

## Material
- Referenzblatt Schulhaus Pünt (341): Platzhalter (GV/GF, Kosten, Termine) ausfüllen und «Vogelperspektive» ersetzen – das Luftbild ist ein Fremdfoto ohne Nutzungsrecht
- Luftbild Pünt: stammt aus einem 360°-Panorama auf Google Maps (Urheber: Janik Wartmann, Privatperson, keine öffentliche Kontaktangabe gefunden).
  Entweder über sein Google-Maps-Profil/LinkedIn/Instagram um Erlaubnis bitten (inkl. Originalpanorama) oder eigene Drohnenaufnahme machen lassen.
- Aktuelles Referenzblatt Kinderhospiz (altes Blatt: 16 Mio./Dez. 2026 → gültig: 18 Mio., fertig Okt. 2025)
- Referenzblätter ohne Platzhalter: 289, 318, 321, 324, 326, 334, 341, 344, 347
- Porträtfotos Team (aktuell keine vorhanden)
- Texte/Fotos Entwürfe 339 Pfungen, Rooswis, Doppel-EFH Fuchsgasse (falls online)
- Pläne als PDF mit schwarzen Linien, 3D-Modell (glTF/IFC) eines Projekts, Raum-Foto-Zuordnung für interaktive Pläne
- Gegenlesen der englischen Version durch eine englischsprachige Person

## Werkzeuge für später (gemerkt 18.12.2026)
- HyperFrames (HeyGen, Open Source): Webseite/HTML als MP4 rendern – für Rundgang-Video einer Variante oder Insta-Reels. Nur bei Bedarf.
- OmniBridge: Claude arbeitet direkt in Archicad (JSON-API + Tapir-Add-on, getestet mit Archicad 29). Braucht lokale Claude-Code-Session auf dem Archicad-PC, nicht Cloud. Community-Projekt: nur an Kopien testen.
- Photoshop-Steuerung analog nur lokal; einfache Bildbearbeitung geht auch über Adobe-Konnektor.
- Projektbeschriebe fehlen (nur Kurztext, Datenblatt nur Platzhalter): 016, 245, 275, 299, 312, 318, 320, 321, 326, 334, 344 – Texte von apb nötig

## Potenzial-Tool (19.12.2026, Branch claude/sharp-mayer-esgtdu)
- 2–3 apb-Machbarkeitsstudien (PDF) zur Kalibrierung liefern (Dominik)
- Kantonale Genehmigung offen: BZO Uster (Teilrevision 13.4.2026), Wetzikon (10.11.2025), Teile Pfäffikon – bei Genehmigung `bzo_daten.py` nachführen
- Kernzonen Volketswil, Greifensee, Egg, Wetzikon noch ohne Werte; Kernzonenpläne parzellenscharf nicht abbildbar
- Arealüberbauung als eigene Variante rechnen (heute nur Hebel mit Zahlen)
- Grosse Areale: ab 10 000 m² Varianten mit Warnung, ab 100 000 m² keine Volumenstudie – von Dominik bestätigt (21.12.2026)
- Details und Rechtsgrundlagen: `content/potenzial/BAURECHT-RECHENKERN.md`
- Potenzial (Nachtrag 19.12.): Gebäudeabstand eigener Bauten jetzt nach § 271 PBG (gross + klein, ab 12 m Höhe § 270 Abs. 2 als Auslegung) – Frage 9 in `content/potenzial/UEBERGABE.md` an Thomas/Pia. Hanglage wird aus swissALTI3D angezeigt, gerechnet wird weiterhin eben. Gemischte Höhen (hoch vorne, niedrig hinten) noch nicht gerechnet. apb-Machbarkeitsstudien (2–3 PDF) für die Kalibrierung weiterhin offen.

## Geklärt 22.12. (Punkte aus Pläne-Notiz / CMS-Übergabe)
- 261-swn und 261-10-swn sind zwei Projekte (Trakt B 2007, ca. 850'000 Fr. / Erweiterung 2016, ca. 3,7 Mio. Fr., eigene Bilder und Datenblattseiten) – kein Duplikat, beide bleiben.
- Doppelte Planlegenden: 333-kff «Schnitt 1/2», 325-kjw «Querschnitt 1/2» (A/B aus den Plänen nicht ablesbar; Originale QS02/QS04 bzw. QS01/QS02).
- «Galeriebilder mit Rand» (251-asch 04/06, 275-bsaf 03, 258-bpa 09, 309-mpg 09, 218-mfl 02): kein klarer Rand – Nebelhimmel, dunkles Dach bzw. weisser Kartengrund mit Inhalt bis zum Bildrand. Nicht beschnitten.
- CMS-Login-Text nennt jetzt Projekte, Aktuell, Stellen, Büro und Startseite. «Testversion» bleibt, bis Dominik anders entscheidet.

## Fakten-Widersprüche (Thomas/Pia klären)
Aus dem Korrektorat vom 22.12.2026, nicht geändert:
- 258 Bahnhof Zürich-Altstetten: «Baujahr 1966» / «Bau-Ikone von 1966» gegen «Der Bahnhof Altstetten von 1968».
- 270 Bonstetten: «Januar–Oktober 2008, 6 Monate» (Zeitraum: 10 Monate).
- 200 Kindergarten Hegger: «März–August 2002, 4 Monate» (Zeitraum: rund 6 Monate).
- 326 Hasenbühl: Fertigstellung «ca. 2024», Bauzeit bis Oktober 2020.
- 321 Pfarreizentrum Volketswil: Fertigstellung «ca. 2019», Bauzeit bis Juni 2020.
- 306 Gemeindehaus Maur: Fertigstellung 2015, Bauzeit bis Dezember 2014.
- 309 Pfisterhölzli: Fertigstellung 2015, Bauzeit bis Juni 2014.
- 258 Altstetten und 251 Schmerikon: Fertigstellung 2008, Bauzeit bis November 2007.
- Schreibweisen prüfen: «Biasca Engeneering AG» (292), «Suisseplan Plan AG» (261), «Bahnhofsstrasse 6, Wald» (313).

- Entscheide Dominik 22.12.2026: Silbentrennung im Fliesstext bleibt; «Testversion» im CMS-Login bleibt; Intro 3,5 s.
