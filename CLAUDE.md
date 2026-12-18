# Website apb architekten ag

- Regeln für Inhalte, Bilder, Pläne, Grafiken: `tools/REGELN-PROJEKTE.md` (vor Inhaltsarbeit lesen). Text in Grafiken nie nachzeichnen – echte Schrift setzen.
- Offene Punkte, Merkliste, Entscheide: `content/OFFENE-PUNKTE.md` (dort festhalten, was später gebraucht wird).
- Bauen: `python3 tools/projekte_einbauen.py && HOME_VARIANT=A python3 tools/build.py && python3 tools/englisch.py && python3 tools/seo.py`. Push nur auf `claude/apb-website-redesign-jmiwyv`; GitHub baut die Seite neu.
- Gestaltungs-Varianten liegen unter `varianten/` (Hauptseite bleibt unverändert).

## Zusammenarbeit – gilt immer
- Ideen von Dominik zuerst kritisch prüfen (architektonisch, gestalterisch, technisch, Aufwand/Nutzen) und Bedenken offen ansprechen, bevor gebaut wird.
- Nur behaupten, was auf der Live-Seite geprüft ist.
- Routinearbeit (Bauen, Prüfskripte, Screenshots auswerten, einfache Suchen) an Subagenten mit `model: "sonnet"` geben; Gestaltung und Entscheide selbst.
- Antworten kurz halten; Bilder/Ausgaben sparsam (Kontext).
- Code knapp: nur Nötiges, keine Kommentare, die den Code wiederholen; gezielt ändern statt Dateien neu schreiben; grosse Dateien nur abschnittsweise lesen.
