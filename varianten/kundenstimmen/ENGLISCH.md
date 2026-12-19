# Zitate auf der englischen Website

Ein Zitat ist der Wortlaut einer Person. Eine Übersetzung legt ihr neue Worte in den Mund – deshalb:

1. **Übersetzung nur mit Freigabe.** apb schlägt eine englische Fassung vor (DeepL als Entwurf ist in Ordnung, dann von Hand prüfen)
   und schickt sie zusammen mit dem deutschen Wortlaut zur Freigabe (Feld im Einwilligungsformular).
   → `en_status: freigegeben`, Text in `text_en`.
2. **Ohne Freigabe:** auf der englischen Seite das **deutsche Original** zeigen, mit dem Zusatz *«Original in German»*
   (`lang="de"` am Zitat, damit Screenreader richtig vorlesen). → `en_status: keine`.
3. **Auf Wunsch gar nicht** auf der englischen Seite. → `en_status: ausblenden`.

Technisch:
- `stimme` **nicht** in die automatische DeepL-Übersetzung (`tools/cms_uebersetzen.py`, `FELDER`) aufnehmen –
  sonst würde ungefragt übersetzt und veröffentlicht.
- Funktion und Organisation dürfen übersetzt werden (Sachangaben, z. B. «Head of Property, Municipality of Wald»),
  Glossar `content/en/GLOSSAR.md` ergänzen. Der Name bleibt unverändert.
- Sachaussagen (`typ: sach`) sind Fakten statt Meinung, gelten aber trotzdem als freigegebener Wortlaut → gleiche Regel.
